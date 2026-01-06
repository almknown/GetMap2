
/**
 * Phase 3: Vector Tiles API
 * 
 * Implements the endpoint GET /api/tiles/[z]/[x]/[y]
 * Uses PostGIS ST_AsMVT to generate Protocol Buffer vector tiles on the fly.
 */

import { NextRequest, NextResponse } from 'next/server';
import { Pool } from 'pg';

const pool = new Pool({
  connectionString: process.env.DATABASE_URL
});

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ z: string; x: string; y: string }> }
) {
  const { z: zStr, x: xStr, y: yStr } = await params
  const z = parseInt(zStr);
  const x = parseInt(xStr);
  const y = parseInt(yStr);

  try {
    // 1. Calculate Bounding Box for Tile
    // In a real implementation, we'd use a localized library or SQL function 'ST_TileEnvelope'
    
    // 2. Query PostGIS
    // ST_AsMVTGeom transforms geometries from world coords to tile coords (0-4096)
    // ST_AsMVT aggregates them into a binary buffer
    
    // Note: ST_TileEnvelope might need to be created or we calculate bounds manually relative to Web Mercator.
    // Assuming ST_TileEnvelope exists (PostGIS 3.0+) or we use a custom function.
    
    const query = `
      WITH bounds AS (
        SELECT ST_TileEnvelope($1, $2, $3) AS geom
      ),
      mvtgeom AS (
        SELECT ST_AsMVTGeom(ST_Transform(s.geom, 3857), bounds.geom) AS geom,
               s.parking_rules,
               s.id,
               s.parking_status, 
               CASE 
                 WHEN s.parking_status = 'free' THEN '#10B981'
                 WHEN s.parking_status = 'restricted' THEN '#F59E0B'
                 WHEN s.parking_status = 'no_parking' THEN '#EF4444'
                 ELSE '#9CA3AF'
               END as status_color
        FROM street_segments s, bounds
        WHERE ST_Intersects(s.geom, ST_Transform(bounds.geom, 4326))
      )
      SELECT ST_AsMVT(mvtgeom.*) AS mvt FROM mvtgeom;
    `;

    const result = await pool.query(query, [z, x, y]);
    const mvt = result.rows[0].mvt;

    if (!mvt) {
        return new NextResponse(null, { status: 204 });
    }

    // 3. Return Binary Response
    return new NextResponse(mvt, {
      headers: {
        'Content-Type': 'application/vnd.mapbox-vector-tile',
        'Cache-Control': 'public, max-age=3600'
      }
    });

  } catch (error) {
    console.error('Tile generation error:', error);
    return new NextResponse('Internal Error', { status: 500 });
  }
}
