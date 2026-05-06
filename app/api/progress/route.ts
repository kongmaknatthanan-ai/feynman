// ================================================================
// app/api/progress/route.ts
// GET  /api/progress?userId=&subject=&chapterId=&lessonId=
// POST /api/progress  — upsert lesson progress
// ================================================================

import { NextRequest, NextResponse } from 'next/server'
import { getLessonProgress, upsertLessonProgress, getSubjectProgress } from '@/lib/store'
import type { SubjectSlug } from '@/types'

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const userId    = searchParams.get('userId')    || 'default'
  const subject   = searchParams.get('subject')   as SubjectSlug | null
  const chapterId = searchParams.get('chapterId') || ''
  const lessonId  = searchParams.get('lessonId')  || ''

  // Return subject-level progress
  if (subject && !lessonId) {
    const progress = await getSubjectProgress(userId, subject)
    return NextResponse.json({ progress })
  }

  // Return single lesson progress
  if (subject && chapterId && lessonId) {
    const progress = await getLessonProgress(userId, subject, chapterId, lessonId)
    return NextResponse.json({ progress })
  }

  return NextResponse.json({ error: 'Missing params' }, { status: 400 })
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const {
      userId = 'default',
      subject,
      chapterId,
      lessonId,
      understanding,
      xpEarned,
      completed,
    } = body

    const result = await upsertLessonProgress({
      lessonId,
      chapterId,
      subject: subject as SubjectSlug,
      completed: completed ?? (understanding >= 100),
      understanding: Math.min(100, Math.max(0, understanding ?? 0)),
      xpEarned: xpEarned ?? 0,
      lastSessionAt: new Date().toISOString(),
    })

    return NextResponse.json({ success: true, progress: result })
  } catch (err: any) {
    console.error('[/api/progress] Error:', err)
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
