import type { RawParkingRecord, NormalizedSegment, PipelineResult } from '../types'

/**
 * Abstract base class for city data connectors
 */
export abstract class BaseConnector {
  abstract readonly source: string
  abstract readonly apiUrl: string

  /**
   * Fetch raw parking data from the external API
   */
  abstract fetchData(limit?: number): Promise<RawParkingRecord[]>

  /**
   * Normalize a raw record into the standard segment format
   */
  abstract normalize(raw: unknown): NormalizedSegment | null

  /**
   * Run the full pipeline: fetch, validate, normalize, and optionally insert
   */
  async run(options: { dryRun?: boolean; limit?: number } = {}): Promise<PipelineResult> {
    const { dryRun = false, limit } = options
    const errors: string[] = []
    
    console.log(`[${this.source}] Starting pipeline run (dryRun: ${dryRun})`)

    // Fetch data
    let rawRecords: RawParkingRecord[]
    try {
      rawRecords = await this.fetchData(limit)
      console.log(`[${this.source}] Fetched ${rawRecords.length} records`)
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown fetch error'
      errors.push(`Fetch error: ${message}`)
      return { fetched: 0, normalized: 0, inserted: 0, errors, dryRun }
    }

    // Normalize records
    const normalized: NormalizedSegment[] = []
    for (const raw of rawRecords) {
      try {
        const segment = this.normalize(raw)
        if (segment) {
          normalized.push(segment)
        }
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Unknown normalize error'
        errors.push(`Normalize error for ${raw.sourceId}: ${message}`)
      }
    }
    console.log(`[${this.source}] Normalized ${normalized.length} segments`)

    // Insert to database (unless dry run)
    let inserted = 0
    if (!dryRun) {
      inserted = await this.insertSegments(normalized)
      console.log(`[${this.source}] Inserted ${inserted} segments`)
    } else {
      console.log(`[${this.source}] Dry run - skipping database insert`)
    }

    return {
      fetched: rawRecords.length,
      normalized: normalized.length,
      inserted,
      errors,
      dryRun,
    }
  }

  /**
   * Insert normalized segments into the database
   * Override in subclass if needed
   */
  protected async insertSegments(segments: NormalizedSegment[]): Promise<number> {
    // Default implementation - to be overridden
    console.log(`[${this.source}] insertSegments not implemented, would insert ${segments.length} segments`)
    return 0
  }
}
