
import { db } from '@/db'
import { pipelineRuns } from '@/db/schema'
import { VancouverConnector } from '@/pipeline'
import { PipelineResult } from '@/pipeline/types'
import { eq } from 'drizzle-orm'

export async function runPipeline(source: string, options: { dryRun?: boolean, limit?: number } = {}): Promise<PipelineResult> {
  // 1. Create run record
  const [run] = await db.insert(pipelineRuns).values({
    status: 'running',
    startedAt: new Date(),
  }).returning()

  let result: PipelineResult = {
    fetched: 0,
    normalized: 0,
    inserted: 0,
    errors: [],
    dryRun: !!options.dryRun
  }

  const startTime = Date.now()

  try {
    // 2. Instantiate connector via factory or switch
    let connector;
    if (source === 'vancouver_opendata') {
       connector = new VancouverConnector()
    } else {
       throw new Error(`Unknown source: ${source}`)
    }

    // 3. Run Ingestion
    result = await connector.run(options)

    // 4. Update run record on success
    await db.update(pipelineRuns)
      .set({
        status: result.errors.length > 0 ? 'completed_with_errors' : 'completed',
        completedAt: new Date(),
        recordsFetched: result.fetched,
        recordsProcessed: result.inserted,
        errorMessage: result.errors.length > 0 ? result.errors.join('; ').substring(0, 500) : null,
        durationMs: Date.now() - startTime
      })
      .where(eq(pipelineRuns.id, run.id))

  } catch (e: any) {
      // 5. Update run record on failure
      const message = e instanceof Error ? e.message : String(e)
      result.errors.push(`Critical failure: ${message}`)
      
      await db.update(pipelineRuns)
      .set({
        status: 'failed',
        completedAt: new Date(),
        errorMessage: message.substring(0, 500),
        durationMs: Date.now() - startTime
      })
      .where(eq(pipelineRuns.id, run.id))
  }

  return result
}
