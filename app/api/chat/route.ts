// ================================================================
// app/api/chat/route.ts
// POST /api/chat — Teaching Room AI endpoint
// ================================================================

import { NextRequest, NextResponse } from 'next/server'
import { callFeynmanAI } from '@/lib/feynman-ai'
import { getSession, createSession, updateSession, upsertWeakPoint, updateUserXP } from '@/lib/store'
import type { SubjectSlug, ChatMessage } from '@/types'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const {
      message,
      sessionId,
      userId = 'default',
      subject,
      lessonId,
      chapterId,
      lessonTitle,
      isGreeting = false,
    } = body

    if (!message && !isGreeting) {
      return NextResponse.json({ error: 'message is required' }, { status: 400 })
    }

    // ── Get or create session ─────────────────────────────────
    let session = sessionId ? await getSession(sessionId) : null
    if (!session) {
      session = await createSession({
        userId,
        subject: subject as SubjectSlug,
        lessonId,
        chapterId,
        lessonTitle: lessonTitle || 'บทเรียน',
        messages: [],
        understanding: 0,
        xpEarned: 0,
        weakPointIds: [],
        completedAt: null,
      })
    }

    // ── Call Feynman AI ───────────────────────────────────────
    const aiResult = await callFeynmanAI({
      message: message || 'สวัสดี',
      lessonTitle: session.lessonTitle,
      subject: session.subject,
      history: session.messages,
      currentUnderstanding: session.understanding,
      completedTopics: session.weakPointIds,
      isGreeting,
    })

    // ── Update session ────────────────────────────────────────
    const userMsg: ChatMessage = {
      id: `msg_${Date.now()}`,
      role: 'user',
      content: message || 'สวัสดี',
      timestamp: new Date().toISOString(),
    }
    const aiMsg: ChatMessage = {
      id: `msg_${Date.now() + 1}`,
      role: 'assistant',
      content: aiResult.reply,
      timestamp: new Date().toISOString(),
    }

    const newUnderstanding = aiResult.total_understanding
    const newXP = session.xpEarned + aiResult.xp_gained
    const isComplete = newUnderstanding >= 100

    await updateSession(session.sessionId, {
      messages: [...session.messages, userMsg, aiMsg],
      understanding: newUnderstanding,
      xpEarned: newXP,
      completedAt: isComplete ? new Date().toISOString() : null,
    })

    // ── Track weak point ──────────────────────────────────────
    if (aiResult.weak_point_flagged && aiResult.focus_topic) {
      await upsertWeakPoint({
        userId,
        subject: session.subject,
        lessonId: session.lessonId,
        chapterId: session.chapterId,
        questionText: aiResult.focus_topic,
        topic: aiResult.focus_topic,
        reason: 'ติดขัดหลายรอบในการเรียน',
      })
    }

    // ── Update XP ─────────────────────────────────────────────
    if (aiResult.xp_gained > 0) {
      await updateUserXP(userId, aiResult.xp_gained)
    }

    return NextResponse.json({
      ...aiResult,
      sessionId: session.sessionId,
      isComplete,
    })

  } catch (err: any) {
    console.error('[/api/chat] Error:', err)
    return NextResponse.json(
      {
        reply: 'หนูมึนไปหมดเลยค่ะพี่ เดี๋ยวลองใหม่นะคะ 😵',
        error: err.message,
        success: false,
      },
      { status: 500 }
    )
  }
}

// ── GET session history ───────────────────────────────────────────
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const sessionId = searchParams.get('sessionId')
  if (!sessionId) return NextResponse.json({ error: 'sessionId required' }, { status: 400 })
  const session = await getSession(sessionId)
  if (!session) return NextResponse.json({ error: 'Session not found' }, { status: 404 })
  return NextResponse.json({ session })
}
