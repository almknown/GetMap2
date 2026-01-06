import { describe, it, expect } from 'vitest'
import { VancouverMeterSchema, RawImportSchema } from '../../pipeline/schemas'

describe('VancouverMeterSchema', () => {
  it('validates a correct meter record', () => {
    const validData = {
      meterid: '12345',
      meterhead: 'single',
      geo_local_area: 'Downtown',
      geom: {
        type: 'Point',
        coordinates: [-123.1207, 49.2827]
      },
      r_mf_9a_6p: '$2.00',
      t_mf_9a_6p: '2h'
    }
    const result = VancouverMeterSchema.safeParse(validData)
    expect(result.success).toBe(true)
  })

  it('fails on missing required fields', () => {
    const invalidData = {
        // missing meterid
        geo_local_area: 'Downtown'
    }
    const result = VancouverMeterSchema.safeParse(invalidData)
    expect(result.success).toBe(false)
  })
})

describe('RawImportSchema', () => {
    it('validates a correct import record', () => {
        const validData = {
            source: 'vancouver_opendata',
            rawData: { foo: 'bar' },
            status: 'pending'
        }
        const result = RawImportSchema.safeParse(validData)
        expect(result.success).toBe(true)
    })

    it('rejects invalid source', () => {
        const invalidData = {
            source: 'unknown_source',
            rawData: {},
            status: 'pending'
        }
        const result = RawImportSchema.safeParse(invalidData)
        expect(result.success).toBe(false)
    })
})
