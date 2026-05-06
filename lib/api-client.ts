// ================================================================
// lib/api-client.ts
// Typed fetch helpers — import ใน page/component แทน fetch ตรงๆ
// ================================================================

import type {
  FeynmanAIResponse, WeakPoint, DashboardStats,
  User, LessonProgress, SubjectSlug,
} from '@/types'

const BASE = ''   // same-origin Next.js API routes

// ── helpers ──────────────────────────────────────────────────────
async function post<T>(path: string, body: object): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  if (!res.ok) throw new Error(`POST ${path} failed: ${res.status}`)
  return res.json()
}

async function get<T>(path: string, params?: Record<string, string>): Promise<T> {
  const url = new URL(path, window.location.origin)
  if (params) Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v))
  const res = await fetch(url.toString())
  if (!res.ok) throw new Error(`GET ${path} failed: ${res.status}`)
  return res.json()
}

// ── Chat (Teaching Room) ─────────────────────────────────────────
export interface ChatPayload {
  message: string
  sessionId?: string
  userId?: string
  subject: SubjectSlug
  lessonId: string
  chapterId: string
  lessonTitle: string
  isGreeting?: boolean
}

export interface ChatResult extends FeynmanAIResponse {
  sessionId: string
  isComplete: boolean
}

export const chatApi = {
  send: (payload: ChatPayload) =>
    post<ChatResult>('/api/chat', payload),

  getSession: (sessionId: string) =>
    get<{ session: any }>('/api/chat', { sessionId }),
}

// ── Progress ─────────────────────────────────────────────────────
export const progressApi = {
  getSubject: (userId: string, subject: SubjectSlug) =>
    get<{ progress: number }>('/api/progress', { userId, subject }),

  getLesson: (userId: string, subject: SubjectSlug, chapterId: string, lessonId: string) =>
    get<{ progress: LessonProgress | null }>('/api/progress', { userId, subject, chapterId, lessonId }),

  save: (data: {
    userId: string
    subject: SubjectSlug
    chapterId: string
    lessonId: string
    understanding: number
    xpEarned: number
    completed?: boolean
  }) => post<{ success: boolean; progress: LessonProgress }>('/api/progress', data),
}

// ── User / Dashboard ─────────────────────────────────────────────
export const userApi = {
  get: (userId: string) =>
    get<{ user: User; stats: DashboardStats }>('/api/user', { userId }),

  create: (userId: string, name?: string) =>
    post<{ success: boolean; user: User }>('/api/user', { userId, name }),

  addXP: (userId: string, xpToAdd: number) =>
    post<{ success: boolean; user: User }>('/api/user', { userId, xpToAdd }),
}

// ── Weak Points ───────────────────────────────────────────────────
export const weakPointApi = {
  list: (userId: string) =>
    get<{ weakPoints: WeakPoint[]; total: number }>('/api/weakpoints', { userId }),

  add: (data: {
    userId: string
    subject: SubjectSlug
    lessonId: string
    chapterId: string
    questionText: string
    topic: string
    reason?: string
  }) => post<{ success: boolean; weakPoint: WeakPoint }>('/api/weakpoints', data),

  resolve: (ids: string[]) =>
    fetch('/api/weakpoints', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ids }),
    }).then(r => r.json() as Promise<{ success: boolean; resolved: number }>),
}
