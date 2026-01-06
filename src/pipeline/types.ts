import type { LineString, Point, Polygon } from 'geojson'

/**
 * Raw parking record fetched from external API
 */
export interface RawParkingRecord {
  sourceId: string
  source: string
  geometry: LineString | Point
  rawSignText?: string
  restrictions?: ParkingRestriction[]
  fetchedAt: Date
}

/**
 * Parking restriction details
 */
export interface ParkingRestriction {
  type: 'time_limit' | 'no_parking' | 'street_cleaning' | 'permit' | 'meter'
  startTime?: string // HH:MM
  endTime?: string   // HH:MM
  days?: string[]    // ['Mon', 'Tue', ...]
  description?: string
  rate?: number      // Hourly rate in CAD (for meters)
}

/**
 * Normalized segment ready for database insertion
 */
export interface NormalizedSegment {
  segmentId: string
  coordinates: LineString
  streetName: string
  city: string
  state: string
  parkingStatus: 'free' | 'restricted' | 'no_parking'
  signData: ParkingRestriction[]
  confidenceScore: number
}

/**
 * Bounding box for region queries
 */
export interface BoundingBox {
  north: number
  south: number
  east: number
  west: number
}

/**
 * Result of a pipeline run
 */
export interface PipelineResult {
  fetched: number
  normalized: number
  inserted: number
  errors: string[]
  dryRun: boolean
}

/**
 * Vancouver Open Data parking meter record
 */
export interface VancouverMeterRecord {
  meterid: string
  meterhead: string
  geo_local_area: string
  geom?: {
    type: 'Point'
    coordinates: [number, number]
  }
  r_mf_9a_6p?: string  // Rate Mon-Fri 9AM-6PM
  r_mf_6p_10?: string  // Rate Mon-Fri 6PM-10PM
  r_sa_9a_6p?: string  // Rate Sat 9AM-6PM
  r_sa_6p_10?: string  // Rate Sat 6PM-10PM
  r_su_9a_6p?: string  // Rate Sun 9AM-6PM
  r_su_6p_10?: string  // Rate Sun 6PM-10PM
  t_mf_9a_6p?: string  // Time limit Mon-Fri 9AM-6PM
  t_mf_6p_10?: string  // Time limit Mon-Fri 6PM-10PM
  t_sa_9a_6p?: string  // Time limit Sat 9AM-6PM
  t_sa_6p_10?: string  // Time limit Sat 6PM-10PM
  t_su_9a_6p?: string  // Time limit Sun 9AM-6PM
  t_su_6p_10?: string  // Time limit Sun 6PM-10PM
}
