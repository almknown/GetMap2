# Data Ingestion Pipeline - Backend Documentation

## 1. Tech Stack

### Core Technologies

| Layer          | Technology              | Purpose                          |
| -------------- | ----------------------- | -------------------------------- |
| Runtime        | Node.js 20+             | Native fetch, TypeScript support |
| Language       | TypeScript              | Type safety, better DX           |
| Framework      | Next.js 14 (API Routes) | Serverless functions             |
| Database       | PostgreSQL (Neon)       | Primary data store               |
| ORM            | Drizzle                 | Type-safe queries                |
| Validation     | Zod                     | Schema validation                |
| Geo Processing | Turf.js                 | Spatial operations               |
| Scheduling     | GitHub Actions          | Cron-based triggers              |

### External APIs

| API                    | Purpose            | Auth          |
| ---------------------- | ------------------ | ------------- |
| Vancouver Open Data    | Parking meter data | None (public) |
| OpenStreetMap Overpass | Street geometry    | None (public) |

---

## 2. Project Structure

```
get-map/
├── src/
│   ├── app/
│   │   └── api/
│   │       └── pipeline/
│   │           ├── sync/route.ts      # Trigger full sync
│   │           ├── status/route.ts    # Get sync status
│   │           └── fetch/route.ts     # Fetch raw data only
│   ├── lib/
│   │   └── pipeline/
│   │       ├── fetcher.ts             # API client
│   │       ├── normalizer.ts          # Data transformation
│   │       ├── inference.ts           # Free/Restricted logic
│   │       └── scheduler.ts           # Cron job handler
│   └── db/
│       └── schema.ts                  # Drizzle schema
├── scripts/
│   ├── test-connection.js             # API connectivity test
│   └── run-pipeline.ts                # CLI entry point
└── .github/
    └── workflows/
        └── pipeline-sync.yml          # Scheduled sync
```

---

## 3. Database Schema

### 3.1 Tables

#### `raw_imports`

Stores raw API responses for auditing.

```sql
CREATE TABLE raw_imports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  source TEXT NOT NULL,           -- e.g., "vancouver_parking_meters"
  raw_data JSONB NOT NULL,        -- Full API response
  record_count INTEGER,
  fetched_at TIMESTAMP DEFAULT NOW(),
  processed_at TIMESTAMP
);
```

#### `street_segments` (existing, extended)

```sql
CREATE TABLE street_segments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  segment_id TEXT UNIQUE NOT NULL,   -- Hash of location
  coordinates JSONB,                  -- GeoJSON LineString
  street_name TEXT,
  city TEXT,
  state TEXT,
  parking_status TEXT,               -- 'free', 'restricted', 'unverified'
  sign_data JSONB,                   -- { rates, timeLimits, etc. }
  confidence_score REAL,
  source TEXT,                       -- 'vancouver_api', 'osm', 'user_report'
  data_updated_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW()
);
```

#### `pipeline_runs`

Tracks execution history.

```sql
CREATE TABLE pipeline_runs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  started_at TIMESTAMP NOT NULL,
  completed_at TIMESTAMP,
  status TEXT DEFAULT 'running',     -- 'running', 'completed', 'failed'
  records_fetched INTEGER,
  records_processed INTEGER,
  error_message TEXT,
  duration_ms INTEGER
);
```

### 3.2 Entity Relationship Diagram

```mermaid
erDiagram
    raw_imports ||--o{ street_segments : "normalizes to"
    pipeline_runs ||--o{ raw_imports : "creates"
    users ||--o{ favorites : "saves"
    users ||--o{ reports : "submits"
    street_segments ||--o{ favorites : "referenced by"
    street_segments ||--o{ reports : "referenced by"
```

---

## 4. API Endpoints

### 4.1 Internal Pipeline APIs

#### `POST /api/pipeline/sync`

Triggers a full sync pipeline run.

**Request:**

```json
{
  "source": "vancouver_parking_meters",
  "force": false
}
```

**Response:**

```json
{
  "run_id": "uuid",
  "status": "started",
  "message": "Pipeline sync initiated"
}
```

---

#### `GET /api/pipeline/status`

Returns the current pipeline status.

**Response:**

```json
{
  "last_run": {
    "id": "uuid",
    "started_at": "2026-01-05T03:00:00Z",
    "status": "completed",
    "records_processed": 3869,
    "duration_ms": 272000
  },
  "next_scheduled": "2026-01-12T03:00:00Z",
  "health": "healthy"
}
```

---

#### `GET /api/pipeline/runs`

Returns recent pipeline run history.

**Query Params:**

- `limit` (default: 10)
- `status` (optional: "completed", "failed")

**Response:**

```json
{
  "runs": [
    {
      "id": "uuid",
      "started_at": "2026-01-05T03:00:00Z",
      "status": "completed",
      "records_fetched": 3869,
      "records_processed": 3869,
      "duration_ms": 272000
    }
  ]
}
```

---

## 5. External API Integration

### 5.1 Vancouver Open Data API

**Base URL:** `https://opendata.vancouver.ca/api/explore/v2.1`

**Parking Meters Endpoint:**

```
GET /catalog/datasets/parking-meters/records
  ?limit=100
  &offset=0
```

**Response Shape:**

```json
{
  "total_count": 3869,
  "results": [
    {
      "meterid": "B42339",
      "geo_local_area": "Kitsilano",
      "meterhead": "Pay Station",
      "r_mf_9a_6p": "$4.00",
      "t_mf_9a_6p": "3 Hr",
      "geom": {
        "type": "Feature",
        "geometry": {
          "type": "Point",
          "coordinates": [-123.159, 49.268]
        }
      }
    }
  ]
}
```

---

## 6. Data Flow

```
Vancouver API → Fetcher → raw_imports → Normalizer → street_segments
                                              ↓
                                      Inference Engine
                                              ↓
                                    parkingStatus assigned
```

---

## 7. Environment Variables

```env
# Database
DATABASE_URL=postgresql://...

# Pipeline Config
PIPELINE_BATCH_SIZE=100
PIPELINE_MAX_RETRIES=3
PIPELINE_RETRY_DELAY_MS=5000

# Vancouver API
VANCOUVER_API_BASE=https://opendata.vancouver.ca/api/explore/v2.1
```

---

## 8. Error Codes

| Code           | Description           | Action             |
| -------------- | --------------------- | ------------------ |
| `FETCH_FAILED` | API request failed    | Retry with backoff |
| `PARSE_ERROR`  | Invalid data format   | Skip record, log   |
| `DB_ERROR`     | Database write failed | Rollback, alert    |
| `RATE_LIMITED` | API rate limit hit    | Wait and retry     |
