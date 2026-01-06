import { BaseConnector } from './base'
import { VancouverAPIResponseSchema } from '../schemas'
import type { RawParkingRecord, NormalizedSegment, ParkingRestriction } from '../types'

const VANCOUVER_API_URL = 'https://opendata.vancouver.ca/api/explore/v2.1/catalog/datasets/parking-meters/records'

/**
 * Vancouver Open Data Portal connector
 * Fetches parking meter data from the City of Vancouver
 */
export class VancouverConnector extends BaseConnector {
  readonly source = 'vancouver_opendata'
  readonly apiUrl = VANCOUVER_API_URL

  async fetchData(limit?: number): Promise<RawParkingRecord[]> {
    const records: RawParkingRecord[] = []
    const pageSize = 100
    let offset = 0
    const maxRecords = limit ?? 10000

    while (records.length < maxRecords) {
      const url = new URL(this.apiUrl)
      url.searchParams.set('limit', String(Math.min(pageSize, maxRecords - records.length)))
      url.searchParams.set('offset', String(offset))

      console.log(`[${this.source}] Fetching offset ${offset}...`)
      
      const response = await fetch(url.toString())
      if (!response.ok) {
        throw new Error(`API error: ${response.status} ${response.statusText}`)
      }

      const json = await response.json()
      const parsed = VancouverAPIResponseSchema.safeParse(json)
      
      if (!parsed.success) {
        console.warn(`[${this.source}] Schema validation failed:`, parsed.error.message)
        // Try to continue with raw data
      }

      const results = json.results ?? []
      if (results.length === 0) break

      for (const meter of results) {
        // Use geo_point_2d which has direct lon/lat, or extract from geom.geometry
        const point = meter.geo_point_2d ?? meter.geom
        if (!point) continue

        records.push({
          sourceId: meter.meterid,
          source: this.source,
          geometry: {
            type: 'Point' as const,
            coordinates: [point.lon ?? point.coordinates?.[0], point.lat ?? point.coordinates?.[1]] as [number, number],
          },
          rawSignText: this.buildSignText(meter),
          restrictions: this.parseRestrictions(meter),
          fetchedAt: new Date(),
        })
      }

      offset += pageSize
      if (results.length < pageSize) break
    }

    return records
  }

  /**
   * Build human-readable sign text from meter data
   */
  private buildSignText(meter: Record<string, unknown>): string {
    const parts: string[] = []
    
    if (meter.r_mf_9a_6p) {
      parts.push(`M-F 9AM-6PM: $${meter.r_mf_9a_6p}/hr`)
    }
    if (meter.t_mf_9a_6p) {
      parts.push(`Limit: ${meter.t_mf_9a_6p}`)
    }
    
    return parts.join(', ') || 'Metered parking'
  }

  /**
   * Parse meter rates/times into restriction objects
   */
  private parseRestrictions(meter: Record<string, unknown>): ParkingRestriction[] {
    const restrictions: ParkingRestriction[] = []

    // Mon-Fri 9AM-6PM
    if (meter.r_mf_9a_6p || meter.t_mf_9a_6p) {
      restrictions.push({
        type: 'meter',
        startTime: '09:00',
        endTime: '18:00',
        days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
        rate: meter.r_mf_9a_6p ? parseFloat(String(meter.r_mf_9a_6p)) : undefined,
        description: meter.t_mf_9a_6p ? `${meter.t_mf_9a_6p} limit` : undefined,
      })
    }

    // Sat 9AM-6PM
    if (meter.r_sa_9a_6p || meter.t_sa_9a_6p) {
      restrictions.push({
        type: 'meter',
        startTime: '09:00',
        endTime: '18:00',
        days: ['Sat'],
        rate: meter.r_sa_9a_6p ? parseFloat(String(meter.r_sa_9a_6p)) : undefined,
        description: meter.t_sa_9a_6p ? `${meter.t_sa_9a_6p} limit` : undefined,
      })
    }

    // Sun 9AM-6PM
    if (meter.r_su_9a_6p || meter.t_su_9a_6p) {
      restrictions.push({
        type: 'meter',
        startTime: '09:00',
        endTime: '18:00',
        days: ['Sun'],
        rate: meter.r_su_9a_6p ? parseFloat(String(meter.r_su_9a_6p)) : undefined,
        description: meter.t_su_9a_6p ? `${meter.t_su_9a_6p} limit` : undefined,
      })
    }

    return restrictions
  }

  normalize(raw: RawParkingRecord): NormalizedSegment | null {
    if (!raw.geometry || raw.geometry.type !== 'Point') {
      return null
    }

    const [lng, lat] = raw.geometry.coordinates

    // Convert point to a short line segment (for map display)
    const lineString = {
      type: 'LineString' as const,
      coordinates: [
        [lng - 0.0001, lat],
        [lng + 0.0001, lat],
      ] as [number, number][],
    }

    // Determine parking status based on restrictions
    let parkingStatus: 'free' | 'restricted' | 'no_parking' = 'restricted'
    if (!raw.restrictions || raw.restrictions.length === 0) {
      parkingStatus = 'free'
    }

    return {
      segmentId: `van_meter_${raw.sourceId}`,
      coordinates: lineString,
      streetName: `Meter ${raw.sourceId}`,
      city: 'Vancouver',
      state: 'BC',
      parkingStatus,
      signData: raw.restrictions ?? [],
      confidenceScore: 0.9, // High confidence from official city data
    }
  }

  protected async insertSegments(segments: NormalizedSegment[]): Promise<number> {
    // Dynamically import DB to avoid early initialization (needed for dry-run mode)
    const { db } = await import('../../db')
    const { streetSegments, rawImports } = await import('../../db/schema')
    
    let inserted = 0

    for (const segment of segments) {
      try {
        // Upsert: insert or update if exists
        await db.insert(streetSegments)
          .values({
            segmentId: segment.segmentId,
            coordinates: segment.coordinates,
            streetName: segment.streetName,
            city: segment.city,
            state: segment.state,
            parkingStatus: segment.parkingStatus,
            signData: segment.signData,
            confidenceScore: segment.confidenceScore,
            dataUpdatedAt: new Date(),
          })
          .onConflictDoUpdate({
            target: streetSegments.segmentId,
            set: {
              coordinates: segment.coordinates,
              parkingStatus: segment.parkingStatus,
              signData: segment.signData,
              confidenceScore: segment.confidenceScore,
              dataUpdatedAt: new Date(),
            },
          })
        
        inserted++
      } catch (err) {
        console.error(`[${this.source}] Insert error for ${segment.segmentId}:`, err)
      }
    }

    // Log raw import for audit
    try {
      await db.insert(rawImports).values({
        source: this.source,
        rawData: { segmentCount: segments.length, timestamp: new Date().toISOString() },
        status: 'processed',
        processedAt: new Date(),
      })
    } catch (err) {
      console.error(`[${this.source}] Failed to log raw import:`, err)
    }

    return inserted
  }
}
