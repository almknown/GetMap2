# Integration Overview

## Introduction

This directory documents the integration layer of the GetMap application. The integration layer is responsible for fetching data from external sources (such as the Vancouver Open Data Portal), standardizing it, and persisting it to our PostgreSQL database.

## Architecture

The integration architecture follows a conventional ETL (Extract, Transform, Load) pattern:

```mermaid
flowchart LR
    External[External APIs] -->|Fetch| Connector[Connectors]
    Connector -->|Raw Data| Normalizer[Normalizer]
    Normalizer -->|Standardized Data| DB[(Database)]
```

1.  **Extract**: `Connectors` (e.g., `VancouverConnector`) fetch data from external APIs.
2.  **Transform**: Data is validated against Zod schemas and normalized into a common format.
3.  **Load**: Processed data is inserted into the `street_segments` and `raw_imports` tables.

## Key Components

| Component      | Path                       | Description                                                |
| :------------- | :------------------------- | :--------------------------------------------------------- |
| **Connectors** | `src/pipeline/connectors/` | Logic for specific data sources (fetching, rate limiting). |
| **Schemas**    | `src/pipeline/schemas.ts`  | Zod schemas for validating input and output data.          |
| **Types**      | `src/pipeline/types.ts`    | TypeScript definitions for pipeline entities.              |
| **Scripts**    | `scripts/`                 | CLI tools for manual ingestion and verification.           |

## Data Flow

1.  **Ingestion Trigger**: A script (e.g., `npm run ingest:vancouver`) or a scheduled cron job initiates the pipeline.
2.  **Fetching**: The connector requests data from the source API.
3.  **Validation**: Raw data is validated using source-specific Zod schemas to ensure it matches expected formats.
4.  **Normalization**: specific fields (like parking restrictions, geo-coordinates) are mapped to the unified `StreetSegment` schema.
5.  **Persistence**:
    - Raw data is saved to `raw_imports` for auditing.
    - Normalized data is upserted into `street_segments`.

# Next Steps

For detailed information on specific components, refer to:

- [Pipelines](./pipelines.md): In-depth look at connectors and schemas.
- [Database Integration](./database-integration.md): Database schema and ingestion scripts.
