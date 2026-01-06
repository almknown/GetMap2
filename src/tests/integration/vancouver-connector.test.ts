import { describe, it, expect, vi } from 'vitest'
import { VancouverConnector } from '../../pipeline/connectors/vancouver-connector'

// Mock global fetch
const mockFetch = vi.fn()
global.fetch = mockFetch

describe('VancouverConnector', () => {
    it('fetches and normalizes data correctly', async () => {
        // Mock successful API response
        mockFetch.mockResolvedValue({
            ok: true,
            json: async () => ({
                total_count: 1,
                results: [{
                    meterid: 'van-001',
                    geo_local_area: 'Kitsilano',
                    geom: {
                        type: 'Point',
                        coordinates: [-123.1, 49.2]
                    },
                    r_mf_9a_6p: '$2.00',
                    meterhead: 'single'
                }]
            })
        })

        const connector = new VancouverConnector()
        // Mock insert to avoid DB
        vi.spyOn(connector as any, 'insertSegments').mockResolvedValue(1)

        const result = await connector.run({ limit: 1 })

        expect(result.fetched).toBe(1)
        expect(result.normalized).toBe(1)
        expect(result.errors).toHaveLength(0)
        expect(mockFetch).toHaveBeenCalled()
    })

    it('handles API errors', async () => {
        mockFetch.mockRejectedValue(new Error('Network Error'))

        const connector = new VancouverConnector()
        const result = await connector.run()

        expect(result.errors.length).toBeGreaterThan(0)
        expect(result.errors[0]).toContain('Fetch error')
    })
})
