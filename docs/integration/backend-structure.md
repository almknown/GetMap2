# Backend Documentation - Integration Phase

## 1. Tech Stack

- **Framework**: Next.js 15 (App Router).
- **Database**: Postgres (Neon.tech).
- **ORM**: Drizzle ORM.
- **Validation**: Zod.
- **Maps**: MapLibre GL JS + PMTiles (optional for static data) or GeoJSON API.

## 2. API Architecture

### Endpoints

#### `GET /api/parking/bounds`

_Fetches parking segments within a map viewport._

**Query Parameters:**

- `north`, `south`, `east`, `west`: Bounding box coordinates.
- `zoom`: Current zoom level (to determine clustering).

**Response:**

```json
{
  "type": "FeatureCollection",
  "features": [
    {
      "type": "Feature",
      "geometry": { "type": "LineString", "coordinates": [...] },
      "properties": {
        "id": "van_meter_123",
        "status": "paid",
        "rate": 2.00
      }
    }
  ]
}
```

#### `GET /api/parking/segment/:id`

_Fetches detailed info for a specific segment._

**Response:**

```json
{
  "segmentId": "van_meter_123",
  "restrictions": [
    { "type": "meter", "rate": 2.0, "days": ["Mon", "Tue"...] }
  ],
  "lastUpdated": "2024-01-01T12:00:00Z"
}
```

## 3. Database Schema (Integration Subset)

_Refers to `src/db/schema.ts`_

### `street_segments`

Stores the normalized map data.

- `id` (uuid): Primary Key
- `segmentId` (text): Unique Source ID (e.g., `van_meter_AH123`)
- `coordinates` (json): GeoJSON LineString
- `parkingStatus` (enum): `free`, `restricted` (meter/time), `no_parking`
- `signData` (json): Array of parsed rules
- `confidenceScore` (real): 0-1

### `raw_imports`

Audit log for ingestion pipeline.

- `source`: 'vancouver_opendata'
- `status`: 'processed'

## 4. Data Refresh Strategy

- **Script**: `scripts/ingest-vancouver.ts`
- **Schedule**: User triggered (Cron job planned for Scaling phase).
- **Validation**: Pipelines run via `vitest` before ingestion to ensure schema compliance.
