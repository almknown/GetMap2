# Backend Documentation - Scaling Phase

## 1. Tech Stack (Evolution)

- **Database**:
  - **Primary**: Postgres (Neon) is still good, but enables **PostGIS** extension.
  - **Caching**: Redis (Upstash) for viewport queries and rate-limiting.
- **Compute**:
  - **API**: Next.js Serverless (Edge preferred for map tiles).
  - **Workers**: Separate service (e.g., `graph-worker`) for processing OSM imports (Node.js/Python).
- **AI**: Gemini 1.5 Pro (via Google AI Studio) for processing sign photos.
- **Maps Source**: Protomaps or self-hosted PMTiles for base map cost savings at scale.

## 2. Architecture for Scale

### OSM Ingestion Pipeline

Unlike the simple specific-city connector, this is a generic pipeline.

1. **Source**: Planet OSM extracts (PBF files) or Overpass API.
2. **Filter**: `highway=*` (exclude footways, cycleways).
3. **Geometry**: Split long roads into "blocks" (segments between intersections). This is complex but vital for parking accuracy.
4. **Storage**: Store as `GEOMETRY(LineString, 4326)` in PostGIS.

### Spatial Indexing

We move from simple bounding box queries to PostGIS tile generation.

- **Function**: `ST_AsMVT()` generates Vector Tiles directly from SQL.
- **Endpoint**: `GET /api/tiles/{z}/{x}/{y}.pbf`
- **Client**: Front-end consumes PBF tiles, not JSON. This allows rendering tens of thousands of lines at 60fps.

### Database Schema Expansion

#### `street_segments` (Updated)

Needs spatial column types.

```sql
ALTER TABLE street_segments ADD COLUMN geom geometry(LineString, 4326);
CREATE INDEX segments_geom_idx ON street_segments USING GIST (geom);
```

#### `crowd_reports`

- `id`: uuid
- `photo_url`: text
- `ai_analysis_json`: jsonb
- `verified_rules`: jsonb
- `user_reputation`: int

## 3. Scaling Strategy

1. **Sharding**: Not needed until >50M rows. PostGIS handles single-city scale easily.
2. **Read Replicas**: If read traffic spikes, add read-only Postgres replicas.
3. **Tile Caching**: Cache generated MVTs in Cloudflare/Vercel Edge Cache.
