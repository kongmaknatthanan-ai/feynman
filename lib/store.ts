// ================================================================
// lib/store.ts
// In-memory store สำหรับ dev — swap กับ Supabase ได้ง่ายๆ
// แต่ละ function มี comment บอกว่า SQL query จะเป็นอะไร
// ================================================================

import type { User, TeachingSession, WeakPoint, LessonProgress, DashboardStats, SubjectSlug } from '@/types'

// ── In-memory stores ──────────────────────────────────────────────
const users         = new Map<string, User>()
const sessions      = new Map<string, TeachingSession>()
const weakPoints    = new Map<string, WeakPoint>()
const lessonProgress= new Map<string, LessonProgress>()  // key = `${userId}:${subject}:${chapterId}:${lessonId}`

// ── User ──────────────────────────────────────────────────────────
export async function getOrCreateUser(userId: string, name?: string): Promise<User> {
  // Supabase: SELECT * FROM users WHERE id = $userId
  if (users.has(userId)) return users.get(userId)!
  const user: User = {
    id: userId, name: name || 'นักเรียน Feynman',
    email: `${userId}@feynman.app`,
    level: 1, xp: 0, streak: 0,
    createdAt: new Date().toISOString(),
  }
  users.set(userId, user)
  return user
}

export async function updateUserXP(userId: string, xpToAdd: number): Promise<User> {
  // Supabase: UPDATE users SET xp = xp + $xpToAdd WHERE id = $userId
  const user = await getOrCreateUser(userId)
  user.xp += xpToAdd
  user.level = Math.floor(user.xp / 1000) + 1
  users.set(userId, user)
  return user
}

// ── Lesson Progress ───────────────────────────────────────────────
export async function getLessonProgress(
  userId: string, subject: SubjectSlug, chapterId: string, lessonId: string
): Promise<LessonProgress | null> {
  // Supabase: SELECT * FROM lesson_progress WHERE user_id=$1 AND subject=$2 AND chapter_id=$3 AND lesson_id=$4
  return lessonProgress.get(`${userId}:${subject}:${chapterId}:${lessonId}`) || null
}

export async function upsertLessonProgress(data: LessonProgress): Promise<LessonProgress> {
  // Supabase: INSERT INTO lesson_progress ... ON CONFLICT DO UPDATE
  const key = `${data.lessonId}:${data.chapterId}:${data.subject}`
  lessonProgress.set(key, data)
  return data
}

export async function getSubjectProgress(userId: string, subject: SubjectSlug): Promise<number> {
  // Supabase: SELECT AVG(understanding) FROM lesson_progress WHERE user_id=$1 AND subject=$2
  let total = 0, count = 0
  lessonProgress.forEach((lp) => {
    if (lp.subject === subject) { total += lp.understanding; count++ }
  })
  return count > 0 ? Math.round(total / count) : 0
}

// ── Teaching Session ──────────────────────────────────────────────
export async function createSession(data: Omit<TeachingSession, 'sessionId' | 'createdAt'>): Promise<TeachingSession> {
  // Supabase: INSERT INTO teaching_sessions ... RETURNING *
  const sessionId = `sess_${Date.now()}_${Math.random().toString(36).slice(2,7)}`
  const session: TeachingSession = {
    ...data, sessionId,
    createdAt: new Date().toISOString(),
  }
  sessions.set(sessionId, session)
  return session
}

export async function getSession(sessionId: string): Promise<TeachingSession | null> {
  // Supabase: SELECT * FROM teaching_sessions WHERE session_id = $sessionId
  return sessions.get(sessionId) || null
}

export async function updateSession(sessionId: string, updates: Partial<TeachingSession>): Promise<TeachingSession | null> {
  // Supabase: UPDATE teaching_sessions SET ... WHERE session_id = $sessionId
  const session = sessions.get(sessionId)
  if (!session) return null
  const updated = { ...session, ...updates }
  sessions.set(sessionId, updated)
  return updated
}

// ── Weak Points ───────────────────────────────────────────────────
export async function getWeakPoints(userId: string): Promise<WeakPoint[]> {
  // Supabase: SELECT * FROM weak_points WHERE user_id=$1 AND resolved=false ORDER BY fail_count DESC
  const result: WeakPoint[] = []
  weakPoints.forEach(wp => {
    if (wp.userId === userId && !wp.resolved) result.push(wp)
  })
  return result.sort((a, b) => b.failCount - a.failCount || a.understanding - b.understanding)
}

export async function upsertWeakPoint(data: {
  userId: string
  subject: SubjectSlug
  lessonId: string
  chapterId: string
  questionText: string
  topic: string
  reason?: string
}): Promise<WeakPoint> {
  // Supabase: INSERT INTO weak_points ... ON CONFLICT (user_id, lesson_id, topic) DO UPDATE
  const id = `${data.userId}:${data.subject}:${data.lessonId}:${data.topic.slice(0,20)}`
  const existing = weakPoints.get(id)
  const wp: WeakPoint = existing
    ? {
        ...existing,
        failCount: existing.failCount + 1,
        understanding: Math.max(0, existing.understanding - 10),
        reasons: data.reason ? [...new Set([...existing.reasons, data.reason])] : existing.reasons,
        lastTriedAt: new Date().toISOString(),
        resolved: false,
      }
    : {
        id, ...data,
        failCount: 1,
        understanding: 25,
        reasons: [data.reason || 'อธิบายยังไม่ครบหรือติดขัดหลายรอบ'],
        resolved: false,
        lastTriedAt: new Date().toISOString(),
        createdAt: new Date().toISOString(),
      }
  weakPoints.set(id, wp)
  return wp
}

export async function resolveWeakPoint(id: string): Promise<void> {
  // Supabase: UPDATE weak_points SET resolved=true, understanding=100 WHERE id=$1
  const wp = weakPoints.get(id)
  if (wp) weakPoints.set(id, { ...wp, resolved: true, understanding: 100 })
}

// ── Dashboard Stats ───────────────────────────────────────────────
export async function getDashboardStats(userId: string): Promise<DashboardStats> {
  const user = await getOrCreateUser(userId)
  const userWPs = await getWeakPoints(userId)

  // calc subject progress
  const subjects: SubjectSlug[] = ['physics', 'chemistry', 'math', 'biology']
  const subjectNames: Record<SubjectSlug, string> = {
    physics: 'ฟิสิกส์', chemistry: 'เคมี', math: 'คณิตศาสตร์', biology: 'ชีววิทยา'
  }
  const subjectProgress = await Promise.all(
    subjects.map(async slug => ({
      slug, name: subjectNames[slug],
      progress: await getSubjectProgress(userId, slug),
      chaptersCompleted: 0, totalChapters: 6,
    }))
  )

  return {
    totalXP: user.xp,
    streak: user.streak,
    weakPointsCount: userWPs.length,
    resolvedCount: 0,
    todayXP: 0,
    level: user.level,
    subjectProgress,
  }
}
