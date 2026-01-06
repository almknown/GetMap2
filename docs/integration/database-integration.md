# Database Integration

This document covers the database schema and scripts involved in persisting integrated data.

## Schema

We use Drizzle ORM to define our database schema in `src/db/schema.ts`. The primary tables for the integration layer are:

### `street_segments`

This is the core table storing normalized parking data used by the applications frontend.

| Column            | Type        | Description                                                |
| :---------------- | :---------- | :--------------------------------------------------------- |
| `id`              | `uuid`      | Primary Key.                                               |
| `segmentId`       | `text`      | Unique hash or ID from the source (e.g., `van_meter_123`). |
| `coordinates`     | `json`      | GeoJSON `LineString` representing the segment geometry.    |
| `parkingStatus`   | `text`      | `free`, `restricted`, or `no_parking`.                     |
| `signData`        | `json`      | Array of restriction objects (time limits, rates).         |
| `confidenceScore` | `real`      | 0.0 to 1.0 score indicating data reliability.              |
| `dataUpdatedAt`   | `timestamp` | Time when the source data was last updated.                |

### `raw_imports`

This table serves as an audit log for all data ingestion runs.

| Column       | Type        | Description                                                 |
| :----------- | :---------- | :---------------------------------------------------------- |
| `id`         | `uuid`      | Primary Key.                                                |
| `source`     | `text`      | Source identifier (e.g., `vancouver_opendata`).             |
| `rawData`    | `json`      | Summary or full payload of the import (e.g., batch counts). |
| `status`     | `text`      | `pending`, `processed`, or `error`.                         |
| `importedAt` | `timestamp` | Time of ingestion.                                          |

## Ingestion Scripts

Scripts are located in the `scripts/` directory and are used to invoke the pipeline manually or via cron jobs.

### Vancouver Parking Ingestion

**Path**: `scripts/ingest-vancouver.ts`
**Command**: `npm run ingest:vancouver`

This script instantiates the `VancouverConnector` and runs the pipeline.

**Options**:

- `--dry`: Run in dry-mode (fetches and normalizes but does NOT write to the database).
- `--limit <number>`: Limit the number of records to process (useful for testing).

**Example**:

```bash
# Run a dry run processing only 100 records
npm run ingest:vancouver -- --dry --limit 100
```

## Verification

To verify that data has been correctly inserted:

1.  **Check Logs**: The ingestion script outputs counts for Fetched, Normalized, and Inserted records.
2.  **Database Inspection**: Use `drizzle-kit studio` or a SQL client to inspect `street_segments`.
3.  **Verification Script**: Run `npx tsx scripts/verify-db-write.ts` to perform a health check on the latest data.
