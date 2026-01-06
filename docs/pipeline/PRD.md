# Data Ingestion Pipeline - Product Requirement Document (PRD)

## 1. Executive Summary

**Product Name:** GetMap Data Ingestion Pipeline  
**Version:** 1.0 (MVP)  
**Last Updated:** January 6, 2026  
**Scope:** Vancouver Metro Area (30km radius from Downtown)

### Vision

Automate the ingestion and normalization of parking regulation data from the City of Vancouver Open Data Portal, enabling GetMap to display accurate parking availability information.

### Problem Statement

GetMap needs reliable data on where parking is restricted (meters, time limits) vs. where it's unrestricted. This data is publicly available but requires processing to be usable.

---

## 2. Goals & Success Metrics

| Goal                 | Metric                        | Target   |
| -------------------- | ----------------------------- | -------- |
| Data Coverage        | % of Vancouver streets mapped | 80%+     |
| Data Freshness       | Time since last sync          | < 7 days |
| Accuracy             | User-reported errors          | < 5%     |
| Pipeline Reliability | Successful sync rate          | 99%+     |

---

## 3. Functional Requirements

### 3.1 Data Ingestion

| ID     | Requirement                                           | Priority |
| ------ | ----------------------------------------------------- | -------- |
| FR-1.1 | Fetch parking meter data from Vancouver Open Data API | P0       |
| FR-1.2 | Store raw API responses for audit trail               | P1       |
| FR-1.3 | Handle API rate limits and failures gracefully        | P0       |
| FR-1.4 | Support incremental updates (delta sync)              | P2       |

### 3.2 Data Normalization

| ID     | Requirement                                            | Priority |
| ------ | ------------------------------------------------------ | -------- |
| FR-2.1 | Map meter locations to street segments                 | P0       |
| FR-2.2 | Parse rate and time limit strings into structured data | P0       |
| FR-2.3 | Geocode addresses to lat/lng coordinates               | P1       |
| FR-2.4 | Validate data integrity before database insert         | P0       |

### 3.3 Inference Engine

| ID     | Requirement                                               | Priority |
| ------ | --------------------------------------------------------- | -------- |
| FR-3.1 | Identify street segments without any parking restrictions | P0       |
| FR-3.2 | Mark segments as "Free", "Restricted", or "Unverified"    | P0       |
| FR-3.3 | Calculate confidence score based on data completeness     | P1       |

### 3.4 Scheduling & Monitoring

| ID     | Requirement                                            | Priority |
| ------ | ------------------------------------------------------ | -------- |
| FR-4.1 | Run pipeline on a configurable schedule (e.g., weekly) | P0       |
| FR-4.2 | Log pipeline execution status and errors               | P0       |
| FR-4.3 | Send alerts on pipeline failures                       | P2       |

---

## 4. Non-Functional Requirements

- **Performance:** Full sync completes in < 10 minutes
- **Scalability:** Architecture supports adding new cities
- **Reliability:** Idempotent operations (re-running is safe)
- **Security:** No sensitive data stored; API keys in env vars

---

## 5. Data Sources

### Primary: City of Vancouver Open Data

| Dataset        | URL                                            | Update Frequency |
| -------------- | ---------------------------------------------- | ---------------- |
| Parking Meters | `opendata.vancouver.ca/api/.../parking-meters` | Weekly           |
| Street Network | OpenStreetMap Overpass API                     | On-demand        |

---

## 6. Out of Scope (v1.0)

- [ ] Real-time occupancy data
- [ ] Adjacent municipalities (Burnaby, Richmond)
- [ ] User-submitted corrections workflow
- [ ] Mobile push notifications for data changes
