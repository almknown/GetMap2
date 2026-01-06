# Implementation Plan - Scaling Phase

This document outlines the technical steps required to transition GetMap from a single-city MVP to said "Scaling Phase", enabling multi-city support, universal street coverage, and high-performance rendering.

## Phase 1: Database & Infrastructure

**Goal**: Prepare the database for geospatial scale and high-concurrency reads.

- [ ] **Enable PostGIS**: Activate the PostGIS extension on the Neon PostgreSQL instance.
- [ ] **Schema Migration**:
  - Update `street_segments` table to use `GEOMETRY(LineString, 4326)` instead of plain JSON/text coordinates.
  - Create spatial indices (`GIST`) on geometry columns.
  - Create `crowd_reports` table for user contributions (photo URL, rules, verification status).
- [ ] **Caching Layer**:
  - Set up Upstash Redis for caching frequently accessed map tiles and geocoding results.

## Phase 2: Data Pipeline (OSM Ingestion)

**Goal**: Automate the import of street networks from OpenStreetMap for any given region.

- [ ] **Ingestion Script**:
  - Create a Node.js/Python script to consume OSM PBF files (or Overpass API).
  - Filter for `highway` tags (excluding footways, etc.).
- [ ] **Geometry Processing**:
  - Implement logic to split long roads into "blocks" (segments between intersections) to allow for granular parking rules.
  - Populate the `street_segments` table with these base geometries.

## Phase 3: Vector Tiles API

**Goal**: Serve map data efficiently to the client, replacing heavy GeoJSON payloads.

- [ ] **Tile Endpoint**:
  - Implement `GET /api/tiles/{z}/{x}/{y}.pbf`.
- [ ] **SQL Generation**:
  - Use PostGIS `ST_AsMVT` and `ST_AsMVTGeom` to generate vector tiles directly from the database.
  - Implement zoom-level detail control (simplifying geometries at lower zoom levels).

## Phase 4: Frontend Evolution

**Goal**: Update the map component to render vector tiles and handle scaling UI patterns.

- [ ] **MapLibre Source Update**:
  - Switch the main `street-segments` source type from `geojson` to `vector`.
- [ ] **Universal Styling**:
  - Implement the "Living Map" color scheme (Green/Orange/Red/Grey) using MapExpress style expressions based on vector tile properties.
- [ ] **Interaction**:
  - Update click handlers to query rendered features from the vector source.

## Phase 5: Crowdsourcing & AI (The "Waze" Factor)

**Goal**: Enable users to fill in the data gaps.

- [ ] **Contribution UI**:
  - Add a specialized "Contribution Mode" or FAB to the mobile UI.
  - Implement "Take Photo" flow.
- [ ] **AI Processing Pipeline**:
  - Create a server action/endpoint to receive images.
  - Integrate Gemini 1.5 Pro Vision to analyze parking signs and extract structured rules.
  - Store results in `crowd_reports` for verification.
