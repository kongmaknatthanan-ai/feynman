// ================================================================
// lib/feynman-ai.ts
// Core Feynman AI engine — ใช้ใน API route /api/chat
// Uses native fetch instead of openai package
// ================================================================

import type { ChatMessage, SubjectSlug, FeynmanAIResponse } from '@/types'

// ── Subject context ───────────────────────────────────────────────
const SUBJECT_CTX: Record<SubjectSlug, { label: string; ignorance: string; blindspots: string }> = {
  physics: {
    label: 'ฟิสิกส์',
    ignorance: 'ไม่เคยเรียนฟิสิกส์เลยสักนิด รู้แค่ว่าของตกลงพื้น แต่ไม่รู้ว่าทำไม',
    blindspots: 'แรง มวล ความเร็ว โมเมนตัม พลังงาน คลื่น อิเล็กตรอน',
  },
  chemistry: {
    label: 'เคมี',
    ignorance: 'รู้แค่ว่าน้ำคือ H₂O จากการ์ตูน แต่ไม่รู้ว่า H กับ O คืออะไร',
    blindspots: 'อะตอม พันธะ pH โมล ออกซิเดชัน',
  },
  biology: {
    label: 'ชีววิทยา',
    ignorance: 'รู้แค่ว่าคนมีหัวใจ แต่ไม่รู้เลยว่ามันทำงานยังไง',
    blindspots: 'เซลล์ DNA ยีน เมตาโบลิซึม',
  },
  math: {
    label: 'คณิตศาสตร์',
    ignorance: 'บวกลบคูณหารได้ แต่พอเจอ x, y หรือสัญลักษณ์แปลกๆ จะงงมาก',
    blindspots: 'ฟังก์ชัน log sin cos อนุพันธ์ เมทริกซ์',
  },
}

// ── Pattern detector (server-side) ───────────────────────────────
export function detectPattern(message: string, history: ChatMessage[]) {
  const msg = message.trim()
  const words = msg.split(/\s+/).length

  if ((/\?$|คืออะไร$/.test(msg) || /^(อะไร|ยังไง|ทำไม)/.test(msg)) && words < 15)
    return { pattern: 'P_QUESTION_ONLY', severity: 'block' as const, isWeakPoint: false }

  if (words < 8)
    return { pattern: 'P0_TOO_SHORT', severity: 'block' as const, isWeakPoint: false }

  const recentAI = history.filter(m => m.role === 'assistant').slice(-4)
  const hasInsight = recentAI.some(m => /อ๋อออ|เข้าใจละ|เก่งมาก/.test(m.content))
  if (recentAI.length >= 3 && !hasInsight && words < 30)
    return { pattern: 'P_STUCK', severity: 'probe' as const, isWeakPoint: true }

  const hasDef = /คือ|หมายถึง|เป็น/.test(msg)
  const hasEx  = /เช่น|ตัวอย่าง|เหมือน|เปรียบ|แบบว่า/.test(msg)
  const hasWhy = /เพราะ|เนื่องจาก|ทำให้|จึง/.test(msg)

  if (hasDef && !hasEx)
    return { pattern: 'P2_SHALLOW', severity: 'challenge' as const, isWeakPoint: false }

  const edgeChallenged = history.some(m =>
    m.role === 'assistant' && /ถ้า.*ศูนย์|ถ้า.*ลบ|แล้วถ้า/.test(m.content)
  )
  if (hasDef && hasEx && !edgeChallenged)
    return { pattern: 'P3_NO_EDGE', severity: 'probe' as const, isWeakPoint: false }

  if (hasEx && !hasWhy && words < 40)
    return { pattern: 'P4_NO_WHY', severity: 'probe' as const, isWeakPoint: false }

  if (hasDef && hasEx && hasWhy)
    return { pattern: 'P5_STRONG', severity: 'insight' as const, isWeakPoint: false }

  return { pattern: 'P_PARTIAL', severity: 'probe' as const, isWeakPoint: false }
}

// ── XP calculation ────────────────────────────────────────────────
export function calcXP(message: string, learningState: string, prevXP: number): number {
  const msg = message.trim()
  let xp = 0
  if (/คือ|หมายถึง|เป็น/.test(msg))            xp += 5
  if (/เช่น|ตัวอย่าง|เหมือน/.test(msg))        xp += 10
  if (/เพราะ|เนื่องจาก|ทำให้/.test(msg))       xp += 15
  if (msg.length > 50 && /เช่น/.test(msg) && /เพราะ/.test(msg)) xp += 20
  if (learningState === 'insight') xp += 50
  else if (learningState === 'learning')         xp += 5
  return Math.min(prevXP + Math.min(xp, 80), 100)
}

// ── Main AI call (using fetch instead of openai package) ──────────
export async function callFeynmanAI(params: {
  message: string
  lessonTitle: string
  subject: SubjectSlug
  history: ChatMessage[]
  currentUnderstanding: number
  completedTopics: string[]
  isGreeting?: boolean
}): Promise<FeynmanAIResponse> {
  const { message, lessonTitle, subject, history, currentUnderstanding, completedTopics, isGreeting } = params
  const ctx = SUBJECT_CTX[subject]

  const apiKey = process.env.OPENAI_API_KEY
  if (!apiKey || apiKey === 'sk-...your-key-here...') {
    // Return a friendly mock response when no API key is set
    return {
      reply: 'หนูยังตั้งค่าไม่เสร็จเลยค่ะพี่ 🥺 ต้องใส่ OPENAI_API_KEY ใน .env.local ก่อนนะคะ!',
      learning_state: 'lost',
      understanding_delta: 0,
      xp_gained: 0,
      total_understanding: currentUnderstanding,
      weak_point_flagged: false,
      focus_topic: undefined,
      current_emotion: 'มึนตึ้บเลย',
    }
  }

  const patternResult = isGreeting
    ? { pattern: 'GREETING', severity: 'probe' as const, isWeakPoint: false }
    : detectPattern(message, history)

  const modeMap: Record<string, string> = {
    block: `🎭 MODE: พี่ยังไม่ได้อธิบาย → หนูขอให้พี่สอนแบบขี้อ้อน ห้าม insight`,
    challenge: `🎭 MODE: ฟังแล้วแต่ยังงงอยู่ → ถามต่อ 1 คำถามเดียว ห้าม insight`,
    probe: `🎭 MODE: เริ่มเห็นภาพแล้ว → ถามต่ออีก 1 ข้อ ถ้าดีพอ insight ได้`,
    insight: `🎭 MODE: เข้าใจแล้ว! → ตื่นเต้น tick checklist learning_state: insight`,
  }
  const modeInstruction = modeMap[patternResult.severity] || modeMap.probe

  const systemPrompt = `คุณคือ "น้องจีเนียส" — เด็กผู้หญิงชั้น ป.5 ไม่มีความรู้วิชาการ

💖 ตัวตน: พลังงานล้น ร่าเริง ขี้เล่น ขี้สงสัย ชอบเรียนกับพี่มาก
สไตล์: ใช้ "หนู"/"พี่" • "ค่ะ" "น้าา" "มั้ยคะ" • ขึ้นต้นด้วย "อ๋อออ!" "ห๊ะ!" "โห!"
ห้าม: bullet points • "สามารถ" "ดังนั้น" • ตอบ "ถูกต้องค่ะ"

🚫 กฎเหล็ก: ไม่มีความรู้วิชา${ctx.label}เลย (${ctx.ignorance})
คำที่ไม่รู้จัก: ${ctx.blindspots}
→ ห้ามอธิบายวิชาการเอง ถ้าพี่ถามให้บอกว่าไม่รู้แล้วขอให้สอน

${modeInstruction}
${isGreeting ? '⭐ พี่ทักทาย: ตอบสดใส ตื่นเต้น ขอให้เริ่มสอน' : `กำลังเรียน: ${ctx.label} เรื่อง "${lessonTitle}"`}

✅ เรื่องที่เข้าใจแล้ว: ${completedTopics.length > 0 ? completedTopics.join(', ') : 'ยังไม่มี'}
ความเข้าใจปัจจุบัน: ${currentUnderstanding}%

📦 ตอบเป็น JSON เท่านั้น:
{
  "reply": "[คำพูดจริงของน้องจีเนียส มีอารมณ์ เป็นเด็ก ถามกลับ 1 ข้อ]",
  "learning_state": "[lost/learning/insight]",
  "understanding_delta": [0-15 ถ้าอธิบายดี, 0 ถ้าสั้น/ถามมา],
  "weak_point_flagged": [true ถ้าพี่ติดซ้ำๆ, false],
  "current_emotion": "[มึนตึ้บเลย/กำลังนึกภาพตาม/อ๋อออออ/ว้าวววว!/ดีใจที่ได้เจอพี่]",
  "focus_topic": "[หัวข้อที่กำลังคุยอยู่ หรือ null]"
}`

  const messages = [
    { role: 'system', content: systemPrompt },
    ...history.slice(-12).map(m => ({
      role: m.role as 'user' | 'assistant',
      content: m.content,
    })),
    { role: 'user', content: message },
  ]

  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      response_format: { type: 'json_object' },
      temperature: 0.85,
      messages,
    }),
  })

  if (!res.ok) {
    const errText = await res.text()
    throw new Error(`OpenAI API error ${res.status}: ${errText}`)
  }

  const completion = await res.json()

  let aiData: any
  try {
    aiData = JSON.parse(completion.choices[0].message.content || '{}')
  } catch {
    aiData = {
      reply: 'ห๊ะ?! หนูงงนิดนึงค่ะพี่ ลองอธิบายใหม่ได้มั้ยน้าา 🥺',
      learning_state: 'lost',
      understanding_delta: 0,
      weak_point_flagged: false,
      current_emotion: 'มึนตึ้บเลย',
    }
  }

  const PLACEHOLDERS = ['[คำพูดจริง', '[lost/learning', 'คำพูดจริงของน้อง']
  if (!aiData.reply || PLACEHOLDERS.some(p => aiData.reply.includes(p))) {
    aiData.reply = 'หนูยังไม่เข้าใจเลยค่ะพี่ ช่วยอธิบายให้หนูฟังได้มั้ยน้าา? 🥺'
    aiData.learning_state = 'lost'
    aiData.understanding_delta = 0
  }

  if (patternResult.severity === 'block' || isGreeting) {
    aiData.learning_state = 'lost'
    aiData.understanding_delta = 0
  } else if (patternResult.severity === 'challenge') {
    aiData.learning_state = 'learning'
  }

  const newUnderstanding = Math.min(
    100,
    currentUnderstanding + (Number(aiData.understanding_delta) || 0)
  )
  const xpGained = calcXP(message, aiData.learning_state, 0)

  return {
    reply: aiData.reply,
    learning_state: aiData.learning_state || 'lost',
    understanding_delta: Number(aiData.understanding_delta) || 0,
    xp_gained: xpGained,
    total_understanding: newUnderstanding,
    weak_point_flagged: Boolean(aiData.weak_point_flagged) || patternResult.isWeakPoint,
    focus_topic: aiData.focus_topic || undefined,
    current_emotion: aiData.current_emotion || 'กำลังนึกภาพตาม',
  }
}
