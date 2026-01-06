
import { NextRequest, NextResponse } from 'next/server'
import { runPipeline } from '@/lib/pipeline/runner'
import { z } from 'zod'

const syncSchema = z.object({
  source: z.string().default('vancouver_opendata'),
  secret: z.string(),
  dryRun: z.boolean().optional(),
})

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const result = syncSchema.safeParse(body)

    if (!result.success) {
      return NextResponse.json({ error: 'Invalid request', details: result.error }, { status: 400 })
    }

    const { source, secret, dryRun } = result.data

    // Simple secret check (should be env var in production)
    if (secret !== process.env.PIPELINE_SECRET) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Trigger pipeline
    // Note: In Vercel/Serverless, we should use 'waitUntil' or background job if long running.
    // For now we await it, but timeout might occur.
    const pipelineResult = await runPipeline(source, { dryRun })

    return NextResponse.json(pipelineResult)

  } catch (error) {
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}
