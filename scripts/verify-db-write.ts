import { config } from 'dotenv'
config({ path: '.env.local' })

async function verifyDbWrite() {
  const { db } = await import('../src/db')
  const { rawImports } = await import('../src/db/schema')
  const { eq } = await import('drizzle-orm')
  
  console.log('🧪 Starting DB write verification...')

  const testId = 'test-verification-' + Date.now()
  const testData = { foo: 'bar', testId }

  try {
    // 1. Insert
    console.log('1. Inserting test record...')
    const [inserted] = await db.insert(rawImports).values({
      source: 'verification_script',
      rawData: testData,
      status: 'pending'
    }).returning()
    
    if (!inserted) throw new Error('Insert returned no result')
    console.log('   ✅ Inserted record ID:', inserted.id)

    // 2. Read
    console.log('2. Reading back record...')
    const [read] = await db.select().from(rawImports).where(eq(rawImports.id, inserted.id))
    
    if (!read) throw new Error('Record not found after insert')
    if (JSON.stringify(read.rawData) !== JSON.stringify(testData)) {
      throw new Error('Read data does not match inserted data')
    }
    console.log('   ✅ Read verification successful')

    // 3. Delete
    console.log('3. Cleaning up...')
    await db.delete(rawImports).where(eq(rawImports.id, inserted.id))
    console.log('   ✅ Record deleted')

    console.log('🎉 DB Verification Completed Successfully!')
    process.exit(0)
  } catch (err) {
    console.error('❌ Verification Failed:', err)
    process.exit(1)
  }
}

verifyDbWrite()
