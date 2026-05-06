// ================================================================
// types/index.ts — Global types for Feynman Project
// ================================================================

// ── User ─────────────────────────────────────────────────────────
export interface User {
  id: string
  name: string
  email: string
  avatar?: string
  level: number
  xp: number
  streak: number
  createdAt: string
}

// ── Subject / Chapter / Lesson ───────────────────────────────────
export type SubjectSlug = 'physics' | 'chemistry' | 'math' | 'biology'

export interface SubjectProgress {
  slug: SubjectSlug
  name: string
  progress: number          // 0-100
  chaptersCompleted: number
  totalChapters: number
}

export interface LessonProgress {
  lessonId: string
  chapterId: string
  subject: SubjectSlug
  completed: boolean
  understanding: number     // 0-100 — score จาก Teaching Room
  xpEarned: number
  lastSessionAt: string | null
}

// ── Teaching Room / Chat ─────────────────────────────────────────
export interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: string
}

export interface TeachingSession {
  sessionId: string
  userId: string
  subject: SubjectSlug
  lessonId: string
  chapterId: string
  lessonTitle: string
  messages: ChatMessage[]
  understanding: number     // สะสม 0-100
  xpEarned: number
  weakPointIds: string[]
  completedAt: string | null
  createdAt: string
}

// ── Feynman AI Response ───────────────────────────────────────────
export interface FeynmanAIResponse {
  reply: string
  learning_state: 'lost' | 'learning' | 'insight'
  understanding_delta: number   // +/- ต่อ turn
  xp_gained: number
  total_understanding: number   // 0-100
  weak_point_flagged: boolean
  focus_topic?: string
  current_emotion: string
  checklist_updates?: string[]
}

// ── Weak Point ────────────────────────────────────────────────────
export interface WeakPoint {
  id: string
  userId: string
  subject: SubjectSlug
  lessonId: string
  chapterId: string
  questionText: string
  topic: string
  failCount: number
  understanding: number
  reasons: string[]
  resolved: boolean
  lastTriedAt: string
  createdAt: string
}

// ── Stats / Dashboard ─────────────────────────────────────────────
export interface DashboardStats {
  totalXP: number
  streak: number
  weakPointsCount: number
  resolvedCount: number
  todayXP: number
  level: number
  subjectProgress: SubjectProgress[]
}

// ── API Responses ─────────────────────────────────────────────────
export interface ApiResponse<T> {
  data?: T
  error?: string
  success: boolean
}
