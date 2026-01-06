# Data Integration Pipeline Plan

## 1. Overview

This document outlines the architecture and strategy for ingesting parking data from external sources (APIs, public datasets) into the GetMap database. The goal is to identify parking regulations and valid "no restriction" zones.

## 2. Architecture

```mermaid
graph LR
    A[External Sources] --> B[Ingestion Layer]
    B --> C[Raw Data Storage]
    C --> D[Normalization Engine]
    D --> E[GetMap Database]

    subgraph "External Sources"
    A1[City Open Data APIs]
    A2[OpenStreetMap Overpass API]
    A3[Web Scrapers]
    end

    subgraph "Ingestion Layer"
    B1[API Client / Poller]
    B2[Scraper Bots]
    end

    subgraph "GetMap Database"
    E1[street_segments]
    E2[sign_data_raw]
    end
```

### Components

1.  **Ingestion Layer**: Scripts or services that fetch data from verified sources.
2.  **Raw Data Storage**: Temporary storage (could be a DB table `raw_imports` or S3 bucket) to keep the original data format for auditing.
3.  **Normalization Engine**: Core logic that maps diverse external formats (GeoJSON, CSV, custom JSON) into our standardized `street_segments` schema.
4.  **Inference Logic**: The process that determines "Free Parking" by analyzing the absence of restrictive signs on known street segments.

## 3. Data Sources Strategy

### Phase 1: High-Confidence Open Data (MVP)

Target cities with robust open data portals.

- **New York City (NYC Open Data)**: Published parking regulation shapefiles.
- **San Francisco (DataSF)**: Street cleaning and parking regulation APIs.
- **Los Angeles**: Parking meter and curb zone data.

### Phase 2: OpenStreetMap (OSM)

- Query for tags like `parking:lane:both`, `parking:condition`, `access`.
- _Note_: OSM data often lacks specific time signage, good for "implied" restrictions or validating physical street existence.

### Phase 3: Web Scraping

- Target specific municipal websites that publish street sweeping schedules or permit zones but don't offer an API.

## 4. "No Sign" Inference Logic

To confidently label a street as "Free All-Day", the pipeline must:

1.  **Identify Segment**: Confirm the street segment exists (using MapLibre/OSM base map data).
2.  **Check Restrictions**: Query our database for any _associated_ restrictions (Red/Yellow zones) for that segment ID.
3.  **Check Completeness**: Ensure we have "full coverage" data for that neighborhood. (We cannot infer "free" where we simply have "missing" data).
    - _Strategy_: Mark neighborhoods as "Mapped" only after processing complete city datasets. Outside "Mapped" zones, status is "Unknown" rather than "Free".

## 5. Technology Stack

- **Runtime**: Node.js / TypeScript (sharing types with main app).
- **Scheduling**: GitHub Actions (for daily/weekly updates) or simple Cron jobs.
- **Geo Processing**: `Turf.js` for point-in-polygon and line segment matching.
- **Validation**: `Zod` schemas for incoming data validation.

## 6. Implementation Steps

1.  **Schema Prep**: Create `raw_imports` table in DB.
2.  **Connector v1**: Build a connector for **one** major city (e.g., SF or NYC) to validate the flow.
3.  **Normalizer**: Write the logic to convert City-Specific-GeoJSON -> GetMap `street_segments`.
4.  **CLI Tool**: Create an admin script `npm run ingest:sf` to trigger the pipeline manually.
