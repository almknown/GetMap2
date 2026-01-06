# Data Pipelines

this document details the core components of the data ingestion pipeline, including schemas, types, and connectors.

## Schemas

All data entering the system is validated using Zod schemas defined in `src/pipeline/schemas.ts`.

### External Data Schemas

These schemas validate raw responses from external APIs.

- `VancouverMeterSchema`: Validates individual parking meter records from the Vancouver Open Data API.
  - Fields: `meterid`, `r_mf_9a_6p` (Rate Mon-Fri), `t_mf_9a_6p` (Time limit Mon-Fri), etc.
- `VancouverAPIResponseSchema`: Validates the overall structure of the API response (pagination, results array).

### Internal Data Schemas

These schemas define the internal data structures used by the application.

- `NormalizedSegmentSchema`: The target format for all street segments before database insertion.
  - `segmentId`: Unique identifier (e.g., `van_meter_B42339`).
  - `parkingStatus`: `free`, `restricted`, or `no_parking`.
  - `signData`: Array of `ParkingRestrictionSchema` objects.
- `ParkingRestrictionSchema`: Detailed rules for a segment (time limits, rates, days active).

## Types

TypeScript interfaces are derived from Zod schemas and exported in `src/pipeline/types.ts` for type safety across the application.

- `RawParkingRecord`: Intermediate format representing raw data before normalization.
- `NormalizedSegment`: Corresponds to `NormalizedSegmentSchema`.
- `PipelineResult`: Summary of a pipeline run (fetched count, inserted count, errors).

## Connectors

Connectors are classes responsible for interacting with specific external data sources.

### VancouverConnector

**Path**: `src/pipeline/connectors/vancouver-connector.ts`

- **Source**: `vancouver_opendata`
- **API URL**: `https://opendata.vancouver.ca/api/explore/v2.1/catalog/datasets/parking-meters/records`
- **Logic**:
  1.  Fetches data in pages of 100 records.
  2.  Validates response against `VancouverAPIResponseSchema`.
  3.  Parses complex rate/time strings (e.g., "$4.00", "3 Hr") into structured `ParkingRestriction` objects.
  4.  Normalizes point data into short `LineString` geometries for map visualization.
  5.  Assigns a high confidence score (0.9) as this is official city data.

## pipeline Execution flow

The generic pipeline execution flow (handled by `BaseConnector` and specific implementations) is:

1.  `run({ dryRun, limit })` called.
2.  `fetchData(limit)` retrieves raw records.
3.  Records are iterated and passed to `normalize()`.
4.  Valid `NormalizedSegment` objects are collected.
5.  `insertSegments()` batch upserts data to the database (skipped if `dryRun` is true).
6.  `PipelineResult` is returned.
