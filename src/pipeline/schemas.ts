import { z } from 'zod'

/**
 * Vancouver Open Data API response schema
 */
export const VancouverMeterSchema = z.object({
  meterid: z.string(),
  meterhead: z.string().optional(),
  geo_local_area: z.string().optional(),
  geom: z.object({
    type: z.literal('Point'),
    coordinates: z.tuple([z.number(), z.number()]),
  }).optional(),
  r_mf_9a_6p: z.string().optional(),
  r_mf_6p_10: z.string().optional(),
  r_sa_9a_6p: z.string().optional(),
  r_sa_6p_10: z.string().optional(),
  r_su_9a_6p: z.string().optional(),
  r_su_6p_10: z.string().optional(),
  t_mf_9a_6p: z.string().optional(),
  t_mf_6p_10: z.string().optional(),
  t_sa_9a_6p: z.string().optional(),
  t_sa_6p_10: z.string().optional(),
  t_su_9a_6p: z.string().optional(),
  t_su_6p_10: z.string().optional(),
})

export type VancouverMeterInput = z.infer<typeof VancouverMeterSchema>

/**
 * Vancouver Open Data API wrapper response
 */
export const VancouverAPIResponseSchema = z.object({
  total_count: z.number(),
  results: z.array(VancouverMeterSchema),
})

export type VancouverAPIResponse = z.infer<typeof VancouverAPIResponseSchema>

/**
 * Raw import record for database
 */
export const RawImportSchema = z.object({
  source: z.enum(['vancouver_opendata', 'osm']),
  rawData: z.unknown(),
  status: z.enum(['pending', 'processed', 'error']).default('pending'),
})

/**
 * Parking restriction schema
 */
export const ParkingRestrictionSchema = z.object({
  type: z.enum(['time_limit', 'no_parking', 'street_cleaning', 'permit', 'meter']),
  startTime: z.string().optional(),
  endTime: z.string().optional(),
  days: z.array(z.string()).optional(),
  description: z.string().optional(),
  rate: z.number().optional(),
})

/**
 * Normalized segment schema for validation before insert
 */
export const NormalizedSegmentSchema = z.object({
  segmentId: z.string(),
  coordinates: z.object({
    type: z.literal('LineString'),
    coordinates: z.array(z.tuple([z.number(), z.number()])),
  }),
  streetName: z.string(),
  city: z.string(),
  state: z.string(),
  parkingStatus: z.enum(['free', 'restricted', 'no_parking']),
  signData: z.array(ParkingRestrictionSchema),
  confidenceScore: z.number().min(0).max(1),
})
