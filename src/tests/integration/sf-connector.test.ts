import { describe, it, expect, vi } from 'vitest'
import { BaseConnector } from '../../pipeline/connectors/base'
import type { RawParkingRecord, NormalizedSegment } from '../../pipeline/types'

// ------------------------------------------------------------------
// Mock SF Connector Implementation
// ------------------------------------------------------------------
class MockSFConnector extends BaseConnector {
  readonly source = 'sf_opendata'
  readonly apiUrl = 'https://data.sfgov.org/resource/mock.json'

  async fetchData(limit?: number): Promise<RawParkingRecord[]> {
    // Mock API response
    const mockRecord = {
        sourceId: 'sf-001',
        source: 'sf_opendata',
        geometry: { type: 'Point', coordinates: [0, 0] } as any,
        fetchedAt: new Date(),
        rawData: {
            objectid: 'sf-001',
            streetname: 'MARKET ST',
            regulations: 'Meter 9am-6pm'
        }
    }
    return Promise.resolve([mockRecord as unknown as RawParkingRecord])
  }

  normalize(raw: any): NormalizedSegment | null {
      const data = raw.rawData
      if (!data.streetname) return null
      
      // Simple mock normalization logic
      return {
          segmentId: raw.sourceId,
          coordinates: {
              type: 'LineString',
              coordinates: [[0,0], [1,1]]
          },
          streetName: data.streetname,
          city: 'San Francisco',
          state: 'CA',
          parkingStatus: 'restricted',
          signData: [{
              type: 'meter',
              description: data.regulations
          }],
          confidenceScore: 0.9
      }
  }

  // Override to avoid DB calls in test
  protected async insertSegments(segments: NormalizedSegment[]): Promise<number> {
      return segments.length
  }
}

// ------------------------------------------------------------------
// Integration Test
// ------------------------------------------------------------------
describe('SF Connector (Mock Integration)', () => {
    it('runs the full pipeline successfully', async () => {
        const connector = new MockSFConnector()
        const spyFetch = vi.spyOn(connector, 'fetchData')
        const spyInsert = vi.spyOn(connector as any, 'insertSegments')

        const result = await connector.run({ dryRun: false })

        expect(result.fetched).toBe(1)
        expect(result.normalized).toBe(1)
        expect(result.inserted).toBe(1)
        expect(result.errors).toHaveLength(0)

        expect(spyFetch).toHaveBeenCalled()
        expect(spyInsert).toHaveBeenCalled()
    })

    it('handles normalization errors gracefully', async () => {
        const connector = new MockSFConnector()
        // Mock fetchData to return invalid data
        vi.spyOn(connector, 'fetchData').mockResolvedValue([{
            sourceId: 'sf-bad',
            source: 'sf_opendata',
            geometry: { type: 'Point', coordinates: [0,0] } as any,
            fetchedAt: new Date(),
            rawData: { objectid: 'sf-bad' } // Missing streetname
        } as unknown as RawParkingRecord])

        const result = await connector.run()
        
        // Should fetch 1, but normalize 0
        expect(result.fetched).toBe(1)
        expect(result.normalized).toBe(0)
    })
})
