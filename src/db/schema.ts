import { pgTable, text, uuid, timestamp, boolean, real, json, integer, geometry } from 'drizzle-orm/pg-core'

// Users table - synced with Clerk
export const users = pgTable('users', {
  id: uuid('id').defaultRandom().primaryKey(),
  clerkId: text('clerk_id').notNull().unique(),
  username: text('username').notNull().unique(),
  email: text('email'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
})

// Invite codes for exclusive access
export const inviteCodes = pgTable('invite_codes', {
  id: uuid('id').defaultRandom().primaryKey(),
  code: text('code').notNull().unique(),
  createdBy: uuid('created_by').references(() => users.id),
  usedBy: uuid('used_by').references(() => users.id),
  isUsed: boolean('is_used').default(false),
  createdAt: timestamp('created_at').defaultNow(),
  usedAt: timestamp('used_at'),
})

// Street segments with parking data
export const streetSegments = pgTable('street_segments', {
  id: uuid('id').defaultRandom().primaryKey(),
  segmentId: text('segment_id').notNull().unique(),
  coordinates: json('coordinates'), // Keeping for backward compatibility or easy access
  geom: geometry('geom', { type: 'line_string', srid: 4326 }), // PostGIS geometry
  streetName: text('street_name'),
  city: text('city'),
  state: text('state'),
  parkingStatus: text('parking_status'), // 'free', 'restricted', 'no_parking'
  signData: json('sign_data'),
  parkingRules: json('parking_rules'), // Scaling phase detailed rules
  confidenceScore: real('confidence_score'),
  dataUpdatedAt: timestamp('data_updated_at'),
  createdAt: timestamp('created_at').defaultNow(),
})

// User favorites
export const favorites = pgTable('favorites', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id').references(() => users.id).notNull(),
  segmentId: uuid('segment_id').references(() => streetSegments.id).notNull(),
  nickname: text('nickname'),
  createdAt: timestamp('created_at').defaultNow(),
})

// User reports for data corrections
export const reports = pgTable('reports', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id').references(() => users.id).notNull(),
  segmentId: uuid('segment_id').references(() => streetSegments.id),
  reportType: text('report_type').notNull(),
  description: text('description'),
  status: text('status').default('pending'),
  createdAt: timestamp('created_at').defaultNow(),
  resolvedAt: timestamp('resolved_at'),
})

// Crowd reports (Phase 5: Crowdsourcing)
export const crowdReports = pgTable('crowd_reports', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: text('user_id').notNull(), // Clerk User ID
  latitude: real('latitude').notNull(),
  longitude: real('longitude').notNull(),
  photoUrl: text('photo_url').notNull(),
  aiAnalysisJson: json('ai_analysis_json'),
  status: text('status').default('pending').notNull(), // pending, verified, rejected
  verifiedRules: json('verified_rules'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
})

// Raw data imports for auditing and reprocessing
export const rawImports = pgTable('raw_imports', {
  id: uuid('id').defaultRandom().primaryKey(),
  source: text('source').notNull(), // 'vancouver_opendata'
  rawData: json('raw_data').notNull(),
  importedAt: timestamp('imported_at').defaultNow(),
  processedAt: timestamp('processed_at'),
  status: text('status').default('pending'), // 'pending', 'processed', 'error'
  errorMessage: text('error_message'),
})

// Track which regions have complete data coverage
export const mappedRegions = pgTable('mapped_regions', {
  id: uuid('id').defaultRandom().primaryKey(),
  city: text('city').notNull(),
  neighborhood: text('neighborhood'),
  boundingBox: json('bounding_box'), // GeoJSON Polygon
  coverageStatus: text('coverage_status'), // 'complete', 'partial', 'unknown'
  lastUpdated: timestamp('last_updated').defaultNow(),
})

// Pipeline run history
export const pipelineRuns = pgTable('pipeline_runs', {
  id: uuid('id').defaultRandom().primaryKey(),
  startedAt: timestamp('started_at').notNull().defaultNow(),
  completedAt: timestamp('completed_at'),
  status: text('status').default('running'), // 'running', 'completed', 'failed'
  recordsFetched: integer('records_fetched'),
  recordsProcessed: integer('records_processed'),
  errorMessage: text('error_message'),
  durationMs: integer('duration_ms'),
})

