# Product Requirements Document (PRD) - Scaling Phase

## 1. Introduction

The Scaling Phase expands GetMap from "parking meter viewer" to a **comprehensive street parking intelligence platform**. This involves inferring parking rules for _all_ street segments (not just meters), utilizing OpenStreetMap (OSM) data, and scaling to support multiple cities and millions of data points.

## 2. Problem Statement

Most parking is free or time-limited without meters (e.g., suburban streets, side streets). Drivers currently have _no digital map_ for this. They don't know if a side street is "Permit Only 24h" or "Free 2h" until they arrive and read the sign.

## 3. Goals & Objectives

- **Total Coverage**: Map every drivable street segment in the target city.
- **Inference Engine**: Use heuristics and "Sign Mapper" (User Reports + AI) to determine rules where official data is missing.
- **Community Data**: Allow users to "Report a Sign" to improve accuracy (Waze for parking).
- **Scalability**: Architecture must support adding a new city (e.g., San Francisco) in < 24 hours.

## 4. User Stories

| User             | Action                                          | Impact/Value                                   |
| :--------------- | :---------------------------------------------- | :--------------------------------------------- |
| **Driver**       | I want to find _free_ parking near a stadium    | To avoid paying $30 for event parking.         |
| **Driver**       | I see a "No Parking" sign that isn't on the map | I want to report it so others don't get towed. |
| **City Planner** | I want to see parking utilization heatmaps      | To optimize city planning (B2B potential).     |

## 5. Functional Requirements

- **Universal Street Layer**: Import OSM road network for the entire region.
- **Rule Inference**:
  - Default to "Unsure" or "Likely Free" for residential streets.
  - Overlay "Residential Permit Areas" (KML/Shapefiles).
- **Crowdsourcing**:
  - "Snap a Sign": User takes photo of a complex parking sign.
  - AI Pipeline extracts rules -> Updates DB.
- **Routing**: Navigation that suggests a route _ending_ at the best parking spot (Parking-aware routing).

## 6. Non-Functional Requirements

- **Geospatial Indexing**: PostGIS with H3 or S2 indexing for fast bounding-box queries on millions of rows.
- **Concurrency**: Handle 10,000 concurrent users during events.
- **Storage**: Cost-effective storage for millions of street segments (e.g., compressing geometry).

## 7. Success Metrics

- **Coverage**: % of street segments with high-confidence parking data.
- **Community Contributions**: # of sign reports per day.
- **Expansion Speed**: Time to onboard a new city.
