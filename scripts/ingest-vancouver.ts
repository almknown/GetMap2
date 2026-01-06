/**
 * Vancouver Parking Data Ingestion Script
 * 
 * Usage:
 *   npm run ingest:vancouver           # Full run
 *   npm run ingest:vancouver -- --dry  # Dry run (no DB writes)
 *   npm run ingest:vancouver -- --limit 100  # Limit records
 */


import dotenv from 'dotenv'
dotenv.config({ path: '.env.local' })

async function main() {
  const { runPipeline } = await import('../src/lib/pipeline/runner')

  const args = process.argv.slice(2)
  const dryRun = args.includes('--dry')
  const limitIndex = args.indexOf('--limit')
  const limit = limitIndex !== -1 ? parseInt(args[limitIndex + 1], 10) : undefined

  console.log('='.repeat(50))
  console.log('Vancouver Parking Data Ingestion')
  console.log('='.repeat(50))
  console.log(`Mode: ${dryRun ? 'DRY RUN' : 'LIVE'}`)
  console.log(`Limit: ${limit ?? 'None'}`)
  console.log('='.repeat(50))

  try {
    const result = await runPipeline('vancouver_opendata', { dryRun, limit })
    
    console.log('\n' + '='.repeat(50))
    console.log('Pipeline Complete')
    console.log('='.repeat(50))
    console.log(`Fetched:    ${result.fetched}`)
    console.log(`Normalized: ${result.normalized}`)
    console.log(`Inserted:   ${result.inserted}`)
    console.log(`Errors:     ${result.errors.length}`)
    
    if (result.errors.length > 0) {
      console.log('\nErrors:')
      result.errors.forEach((err, i) => console.log(`  ${i + 1}. ${err}`))
    }

    process.exit(result.errors.length > 0 ? 1 : 0)
  } catch (err) {
    console.error('Fatal error:', err)
    process.exit(1)
  }
}

main()

