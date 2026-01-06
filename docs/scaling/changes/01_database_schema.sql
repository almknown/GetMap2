-- Phase 1: Database & Infrastructure Changes

-- 1. Enable PostGIS Extension
-- This requires the Neon project to be configured to support extensions.
CREATE EXTENSION IF NOT EXISTS postgis;

-- 2. Update street_segments table
-- Moving from simple JSON storage to proper PostGIS Geometry for spatial queries.
ALTER TABLE street_segments 
ADD COLUMN geom GEOMETRY(LineString, 4326);

-- Create a spatial index for fast bounding-box queries (vital for tile generation)
CREATE INDEX street_segments_geom_idx ON street_segments USING GIST (geom);

-- Optional: If we want to strictly enforce geometry presence later, we can add NOT NULL
-- ALTER TABLE street_segments ALTER COLUMN geom SET NOT NULL;

-- 3. Create crowd_reports table
-- Stores user-submitted photos and data for parking signs.
CREATE TABLE crowd_reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id TEXT NOT NULL, -- Reference to Clerk User ID
    latitude DOUBLE PRECISION NOT NULL,
    longitude DOUBLE PRECISION NOT NULL,
    photo_url TEXT NOT NULL,
    
    -- Structure extracting from AI analysis
    ai_analysis_json JSONB, 
    
    -- Status tracking
    status TEXT NOT NULL DEFAULT 'pending', -- pending, verified, rejected
    verified_rules JSONB, -- The final ruleset applied to the map
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Index for finding reports in a viewport
CREATE INDEX crowd_reports_geo_idx ON crowd_reports USING GIST (
    ST_SetSRID(ST_MakePoint(longitude, latitude), 4326)
);

-- 4. Create verified_rules table (Optional, or part of street_segments)
-- It is often better to link rules directly to segments.
-- Adding a column to street_segments to hold the current "Scaling Phase" detailed rules.
ALTER TABLE street_segments 
ADD COLUMN parking_rules JSONB;
-- This JSONB will hold the complex timeline: [{start: "09:00", end: "18:00", type: "paid", ...}]
