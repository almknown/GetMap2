import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/db'
import { inviteCodes } from '@/db/schema'
import { eq, and, isNull } from 'drizzle-orm'

export async function POST(req: NextRequest) {
  try {
    const { code } = await req.json()

    if (!code || typeof code !== 'string') {
      return NextResponse.json({ valid: false, error: 'Code is required' }, { status: 400 })
    }

    const normalizedCode = code.toUpperCase().trim()

    const result = await db
      .select()
      .from(inviteCodes)
      .where(
        and(
          eq(inviteCodes.code, normalizedCode),
          eq(inviteCodes.isUsed, false)
        )
      )
      .limit(1)

    if (result.length === 0) {
      return NextResponse.json({ valid: false, error: 'Invalid or expired invite code' })
    }

    return NextResponse.json({ valid: true })
  } catch (error) {
    console.error('Error validating invite code:', error)
    return NextResponse.json({ valid: false, error: 'Server error' }, { status: 500 })
  }
}
