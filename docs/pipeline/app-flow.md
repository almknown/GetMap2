# Data Ingestion Pipeline - App Flow Document

## 1. High-Level Flow

```mermaid
flowchart TD
    A[Scheduler Trigger] --> B[Fetch Raw Data]
    B --> C{API Success?}
    C -->|No| D[Log Error & Retry]
    D --> B
    C -->|Yes| E[Store Raw Import]
    E --> F[Normalize Data]
    F --> G[Map to Street Segments]
    G --> H[Run Inference Engine]
    H --> I[Update street_segments Table]
    I --> J[Log Completion]
```

---

## 2. Detailed Process Flow

### 2.1 Trigger Phase

```
┌─────────────────────────────────────────┐
│           SCHEDULER TRIGGER             │
├─────────────────────────────────────────┤
│ Source: GitHub Actions / Cron Job       │
│ Frequency: Weekly (Sunday 3:00 AM UTC)  │
│ Fallback: Manual CLI trigger            │
│                                         │
│ Command: npm run pipeline:sync          │
└─────────────────────────────────────────┘
                    │
                    ▼
```

### 2.2 Data Fetch Phase

```
┌─────────────────────────────────────────┐
│           FETCH RAW DATA                │
├─────────────────────────────────────────┤
│ 1. Call Vancouver Open Data API         │
│    GET /parking-meters?limit=10000      │
│                                         │
│ 2. Paginate if total_count > limit      │
│                                         │
│ 3. On success: proceed                  │
│    On failure: retry 3x with backoff    │
└─────────────────────────────────────────┘
                    │
                    ▼
```

### 2.3 Storage Phase

```
┌─────────────────────────────────────────┐
│          STORE RAW IMPORT               │
├─────────────────────────────────────────┤
│ Table: raw_imports                      │
│                                         │
│ Fields:                                 │
│ - id (UUID)                             │
│ - source ("vancouver_parking_meters")   │
│ - raw_data (JSONB)                      │
│ - fetched_at (timestamp)                │
│ - record_count (int)                    │
└─────────────────────────────────────────┘
                    │
                    ▼
```

### 2.4 Normalization Phase

```
┌─────────────────────────────────────────┐
│          NORMALIZE DATA                 │
├─────────────────────────────────────────┤
│ For each raw record:                    │
│                                         │
│ 1. Extract coordinates from geom        │
│ 2. Parse rate strings ("$4.00" → 4.00)  │
│ 3. Parse time limits ("3 Hr" → 180 min) │
│ 4. Map to local area / neighborhood     │
│ 5. Generate segment_id hash             │
└─────────────────────────────────────────┘
                    │
                    ▼
```

### 2.5 Inference Phase

```
┌─────────────────────────────────────────┐
│         INFERENCE ENGINE                │
├─────────────────────────────────────────┤
│ Logic:                                  │
│                                         │
│ IF segment has meter data               │
│   → parkingStatus = "restricted"        │
│   → signData = { rates, timeLimits }    │
│                                         │
│ IF segment has NO data AND              │
│    neighborhood is "mapped"             │
│   → parkingStatus = "free"              │
│   → confidenceScore = 0.8               │
│                                         │
│ ELSE                                    │
│   → parkingStatus = "unverified"        │
│   → confidenceScore = 0.5               │
└─────────────────────────────────────────┘
                    │
                    ▼
```

### 2.6 Database Update Phase

```
┌─────────────────────────────────────────┐
│       UPDATE STREET SEGMENTS            │
├─────────────────────────────────────────┤
│ Action: UPSERT into street_segments     │
│                                         │
│ ON CONFLICT (segment_id):               │
│   Update signData, parkingStatus,       │
│   confidenceScore, dataUpdatedAt        │
│                                         │
│ New records: INSERT with created_at     │
└─────────────────────────────────────────┘
```

---

## 3. Error Handling Flow

```mermaid
flowchart TD
    A[Error Detected] --> B{Error Type?}
    B -->|Network| C[Retry with Backoff]
    B -->|Parse Error| D[Log & Skip Record]
    B -->|DB Error| E[Rollback Transaction]
    C --> F{Retries Exhausted?}
    F -->|No| G[Wait & Retry]
    F -->|Yes| H[Alert Admin]
    D --> I[Continue Processing]
    E --> H
```

---

## 4. CLI Commands

| Command                      | Description                 |
| ---------------------------- | --------------------------- |
| `npm run pipeline:sync`      | Run full sync pipeline      |
| `npm run pipeline:fetch`     | Fetch raw data only         |
| `npm run pipeline:normalize` | Normalize existing raw data |
| `npm run pipeline:status`    | Check last sync status      |

---

## 5. State Diagram

```mermaid
stateDiagram-v2
    [*] --> Idle
    Idle --> Fetching: trigger
    Fetching --> Storing: success
    Fetching --> Failed: error (after retries)
    Storing --> Normalizing: stored
    Normalizing --> Inferring: normalized
    Inferring --> Updating: inferred
    Updating --> Complete: updated
    Complete --> Idle: done
    Failed --> Idle: acknowledged
```
