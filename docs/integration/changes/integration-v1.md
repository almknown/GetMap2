# Integration Phase Changes (v1)

## Goal

Align the codebase with the architecture defined in `docs/pipeline/backend-docs.md`. This involves moving from a CLI-based script to a robust, API-triggerable pipeline with state tracking.

## Proposed Changes

### 1. Database Schema

**File:** `src/db/schema.ts`

- [NEW] Add `pipeline_runs` table to track execution status, duration, and record counts.

### 2. Pipeline Manager (Library)

**File:** `src/lib/pipeline/runner.ts` (New)

- Create a reusable function `runPipeline(source: string)` that:
  - Creates a `pipeline_runs` record (`started`).
  - Instantiates the correct connector.
  - Runs the ingestion.
  - Updates `pipeline_runs` record (`completed` or `failed`).

### 3. API Endpoints

**File:** `src/app/api/pipeline/sync/route.ts` (New)

- [NEW] `POST /api/pipeline/sync`: Endpoint to trigger the pipeline securely (e.g., via Cron/GitHub Actions).

### 4. Refactor Script

**File:** `scripts/ingest-vancouver.ts`

- Update the script to use the new `runPipeline` function from `src/lib/pipeline/runner.ts` instead of calling the connector directly. This ensures CLI runs are also tracked in the database.

## Verification

- **Schema**: Run `npx drizzle-kit push` to update DB.
- **Script**: Run `npm run ingest:vancouver` and check if a new row appears in `pipeline_runs`.
- **API**: Send a curl request to `POST /api/pipeline/sync` and verify it triggers the run.
