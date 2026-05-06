"use client"

import { use, useState, useRef, useEffect } from "react"
import Link from "next/link"
import Image from "next/image"
import {
  ChevronLeft, Send, Leaf, Flame, Bell, ChevronDown,
  CheckCircle2, Circle, BookOpen, FileText, Trophy, ExternalLink,
  Sparkles, AlertTriangle
} from "lucide-react"
import { Card } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { chatApi, progressApi, weakPointApi } from "@/lib/api-client"
import type { SubjectSlug } from "@/types"

// ── Subject themes ────────────────────────────────────────────────
const subjectThemes: Record<string, {
  name: string; color: string; bgColor: string; accentColor: string; progressColor: string
}> = {
  physics:   { name: "ฟิสิกส์",      color: "text-blue-600",   bgColor: "bg-blue-50",   accentColor: "bg-blue-500",   progressColor: "bg-blue-500"   },
  chemistry: { name: "เคมี",          color: "text-purple-600", bgColor: "bg-purple-50", accentColor: "bg-purple-500", progressColor: "bg-purple-500" },
  math:      { name: "คณิตศาสตร์",   color: "text-orange-600", bgColor: "bg-orange-50", accentColor: "bg-orange-500", progressColor: "bg-orange-500" },
  biology:   { name: "ชีววิทยา",     color: "text-green-600",  bgColor: "bg-green-50",  accentColor: "bg-green-500",  progressColor: "bg-green-500"  },
}

// ── Static chapter data (replace with API call later) ─────────────
const chaptersData: Record<string, { title: string; lessons: { id: string; title: string; description: string; completed: boolean }[] }> = {
  "1": {
    title: "การวัดและหน่วย",
    lessons: [
      { id: "1", title: "ระยะทางและการกระจัด",        description: "ทำความเข้าใจระยะทาง การกระจัด และเวกเตอร์",                              completed: true  },
      { id: "2", title: "ความเร็ว",                   description: "อัตราการเปลี่ยนแปลงของตำแหน่ง ความเร็วเฉลี่ย และความเร็วขณะหนึ่ง",      completed: false },
      { id: "3", title: "ความเร่ง",                   description: "อัตราการเปลี่ยนแปลงของความเร็ว ความเร่งเฉลี่ย และความเร่งขณะหนึ่ง",     completed: false },
      { id: "4", title: "กราฟการเคลื่อนที่",          description: "ตำแหน่ง-เวลา ความเร็ว-เวลา และความเร่ง-เวลา",                           completed: false },
      { id: "5", title: "การเคลื่อนที่แบบความเร่งคงตัว", description: "สมการการเคลื่อนที่แนวตรง กรณีความเร่งคงตัว",                         completed: false },
    ]
  },
  "2": {
    title: "การเคลื่อนที่แนวตรงและกราฟ",
    lessons: [
      { id: "1", title: "ระยะทางและการกระจัด",           description: "ทำความเข้าใจระยะทาง การกระจัด และเวกเตอร์",                           completed: true  },
      { id: "2", title: "ความเร็ว",                      description: "อัตราการเปลี่ยนแปลงของตำแหน่ง ความเร็วเฉลี่ย และความเร็วขณะหนึ่ง",   completed: false },
      { id: "3", title: "ความเร่ง",                      description: "อัตราการเปลี่ยนแปลงของความเร็ว ความเร่งเฉลี่ย และความเร่งขณะหนึ่ง",  completed: false },
      { id: "4", title: "กราฟการเคลื่อนที่",             description: "ตำแหน่ง-เวลา ความเร็ว-เวลา และความเร่ง-เวลา",                        completed: false },
      { id: "5", title: "การเคลื่อนที่แบบความเร่งคงตัว",description: "สมการการเคลื่อนที่แนวตรง กรณีความเร่งคงตัว",                          completed: false },
    ]
  }
}

interface Message {
  id: string
  text: string
  isUser: boolean
  timestamp: string
  emotion?: string
}

const getAvatar = (emotion?: string) => {
  if (!emotion) return "🤓"
  if (emotion.includes("ว้าวววว") || emotion.includes("อ๋อออออ")) return "🤩"
  if (emotion.includes("มึนตึ้บ")) return "😵‍💫"
  if (emotion.includes("กำลังนึก")) return "🤔"
  if (emotion.includes("ดีใจ")) return "🥳"
  return "🤓"
}

const USER_ID = process.env.NEXT_PUBLIC_DEFAULT_USER_ID || "default"

export default function TeachingRoomPage({
  params
}: {
  params: Promise<{ subject: string; chapter: string; lesson: string }>
}) {
  const { subject, chapter, lesson } = use(params)
  const theme = subjectThemes[subject] || subjectThemes.physics
  const chapterData = chaptersData[chapter] || chaptersData["1"]
  const currentLesson = chapterData.lessons.find(l => l.id === lesson) || chapterData.lessons[0]

  // ── State ──────────────────────────────────────────────────────
  const [inputValue, setInputValue]         = useState("")
  const [messages, setMessages]             = useState<Message[]>([])
  const [isLoading, setIsLoading]           = useState(false)
  const [sessionId, setSessionId]           = useState<string | undefined>()
  const [understanding, setUnderstanding]   = useState(0)
  const [xpTotal, setXpTotal]               = useState(0)
  const [isComplete, setIsComplete]         = useState(false)
  const [newWeakPoint, setNewWeakPoint]     = useState(false)
  const [toast, setToast]                   = useState<string | null>(null)
  const bottomRef = useRef<HTMLDivElement>(null)

  // ── Auto-scroll ────────────────────────────────────────────────
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages, isLoading])

  // ── Greeting on mount ──────────────────────────────────────────
  useEffect(() => {
    const greet = async () => {
      setIsLoading(true)
      try {
        const result = await chatApi.send({
          message: "สวัสดี",
          userId: USER_ID,
          subject: subject as SubjectSlug,
          lessonId: lesson,
          chapterId: chapter,
          lessonTitle: currentLesson.title,
          isGreeting: true,
        })
        setSessionId(result.sessionId)
        setMessages([{
          id: "greeting",
          text: result.reply,
          isUser: false,
          timestamp: new Date().toLocaleTimeString("th-TH", { hour: "2-digit", minute: "2-digit" }),
          emotion: result.current_emotion,
        }])
      } catch {
        setMessages([{
          id: "greeting-fallback",
          text: `สวัสดีค่ะพี่! วันนี้หนูพร้อมเรียนเรื่อง "${currentLesson.title}" แล้ว อธิบายให้หนูฟังด้วยภาษาง่ายๆ ได้เลยนะคะ!`,
          isUser: false,
          timestamp: new Date().toLocaleTimeString("th-TH", { hour: "2-digit", minute: "2-digit" }),
          emotion: "ดีใจที่ได้เจอพี่ค่ะ",
        }])
      } finally {
        setIsLoading(false)
      }
    }
    greet()
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // ── Send message ───────────────────────────────────────────────
  const handleSend = async () => {
    if (!inputValue.trim() || isLoading) return
    const text = inputValue
    setInputValue("")

    const userMsg: Message = {
      id: `u_${Date.now()}`,
      text,
      isUser: true,
      timestamp: new Date().toLocaleTimeString("th-TH", { hour: "2-digit", minute: "2-digit" }),
    }
    setMessages(prev => [...prev, userMsg])
    setIsLoading(true)

    try {
      const result = await chatApi.send({
        message: text,
        sessionId,
        userId: USER_ID,
        subject: subject as SubjectSlug,
        lessonId: lesson,
        chapterId: chapter,
        lessonTitle: currentLesson.title,
      })

      if (!sessionId) setSessionId(result.sessionId)

      const aiMsg: Message = {
        id: `a_${Date.now()}`,
        text: result.reply,
        isUser: false,
        timestamp: new Date().toLocaleTimeString("th-TH", { hour: "2-digit", minute: "2-digit" }),
        emotion: result.current_emotion,
      }
      setMessages(prev => [...prev, aiMsg])
      setUnderstanding(result.total_understanding)
      setXpTotal(prev => prev + result.xp_gained)

      if (result.isComplete) setIsComplete(true)

      if (result.weak_point_flagged && result.focus_topic) {
        setNewWeakPoint(true)
        setToast("⚠️ เจอจุดอ่อนใหม่! บันทึกแล้ว")
        setTimeout(() => setToast(null), 3000)
      }

      if (result.learning_state === "insight" && result.xp_gained > 0) {
        setToast(`+${result.xp_gained} XP! จีเนียสเข้าใจแล้ว! 🎉`)
        setTimeout(() => setToast(null), 3000)
      }

      // Save progress to backend
      await progressApi.save({
        userId: USER_ID,
        subject: subject as SubjectSlug,
        chapterId: chapter,
        lessonId: lesson,
        understanding: result.total_understanding,
        xpEarned: xpTotal + result.xp_gained,
        completed: result.isComplete,
      })

    } catch (err) {
      setMessages(prev => [...prev, {
        id: `err_${Date.now()}`,
        text: "เอ่อ... สัญญาณหาย ลองอีกทีได้มั้ยคะพี่? 😅",
        isUser: false,
        timestamp: new Date().toLocaleTimeString("th-TH", { hour: "2-digit", minute: "2-digit" }),
        emotion: "มึนตึ้บเลย",
      }])
    } finally {
      setIsLoading(false)
    }
  }

  const overallProgress = 65

  return (
    <div className="flex h-screen bg-gradient-to-br from-green-50/50 to-white overflow-hidden">

      {/* Toast */}
      {toast && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 bg-gray-900 text-white px-6 py-3 rounded-full font-bold text-sm shadow-xl animate-bounce">
          {toast}
        </div>
      )}

      {/* ── Left Sidebar ──────────────────────────────────────── */}
      <aside className="hidden lg:flex w-72 bg-white border-r border-border/50 flex-col">
        <div className="p-4 border-b border-border/50">
          <Link
            href={`/subjects/${subject}/${chapter}`}
            className="inline-flex items-center gap-2 px-4 py-2 bg-muted hover:bg-muted/80 rounded-xl text-sm font-medium transition-colors"
          >
            <ChevronLeft className="w-4 h-4" /> ย้อนกลับ
          </Link>
        </div>

        <div className="p-4 border-b border-border/50">
          <h2 className="font-bold text-foreground">บทที่ {chapter}</h2>
          <p className="text-sm text-muted-foreground">{chapterData.title}</p>
          <div className="mt-3">
            <Progress value={overallProgress} className="h-2 bg-gray-200" />
            <p className="text-xs text-muted-foreground mt-1">ความคืบหน้า {overallProgress}%</p>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-2">
          {chapterData.lessons.map((lessonItem, index) => {
            const isActive = lessonItem.id === lesson
            const isCompleted = lessonItem.completed
            return (
              <Link
                key={lessonItem.id}
                href={`/learn/${subject}/${chapter}/${lessonItem.id}`}
                className={`block p-3 rounded-xl mb-1 transition-colors ${
                  isActive ? "bg-green-100 border-2 border-green-500" : "hover:bg-muted"
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                    isCompleted ? "bg-green-500" : isActive ? "bg-green-500" : "bg-gray-200"
                  }`}>
                    {isCompleted ? (
                      <CheckCircle2 className="w-4 h-4 text-white" />
                    ) : (
                      <span className="text-xs text-white font-medium">{chapter}.{index + 1}</span>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className={`text-sm font-medium ${isActive ? "text-green-700" : "text-foreground"}`}>
                      {chapter}.{index + 1} {lessonItem.title}
                    </h3>
                    <p className="text-xs text-muted-foreground line-clamp-2">{lessonItem.description}</p>
                  </div>
                  {isCompleted && <CheckCircle2 className="w-5 h-5 text-green-500 shrink-0" />}
                </div>
              </Link>
            )
          })}

          <div className="mt-4 space-y-1">
            <button className="w-full p-3 rounded-xl hover:bg-muted transition-colors flex items-start gap-3">
              <div className="w-6 h-6 rounded-full bg-orange-100 flex items-center justify-center">
                <FileText className="w-3.5 h-3.5 text-orange-600" />
              </div>
              <div className="text-left">
                <h3 className="text-sm font-medium">แบบฝึกหัดรวมท้ายบท</h3>
                <p className="text-xs text-muted-foreground">ฝึกทำโจทย์รวมทุกหัวข้อในบทนี้</p>
              </div>
            </button>
            <button className="w-full p-3 rounded-xl hover:bg-muted transition-colors flex items-start gap-3">
              <div className="w-6 h-6 rounded-full bg-purple-100 flex items-center justify-center">
                <Trophy className="w-3.5 h-3.5 text-purple-600" />
              </div>
              <div className="text-left">
                <h3 className="text-sm font-medium">Mastery Challenge</h3>
                <p className="text-xs text-muted-foreground">ทดสอบความเข้าใจขั้นสูงสุด</p>
              </div>
            </button>
          </div>
        </div>

        <div className="p-4 border-t border-border/50">
          <button className="w-full py-2.5 px-4 bg-muted hover:bg-muted/80 rounded-xl text-sm font-medium flex items-center justify-center gap-2 transition-colors">
            <BookOpen className="w-4 h-4" /> ดูภาพรวมบทนี้
            <ExternalLink className="w-3.5 h-3.5" />
          </button>
        </div>
      </aside>

      {/* ── Main Chat Area ──────────────────────────────────────── */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Header */}
        <header className="h-16 bg-white border-b border-border/50 px-4 lg:px-6 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-4">
            <Link href={`/subjects/${subject}/${chapter}`} className="lg:hidden w-10 h-10 rounded-xl bg-muted hover:bg-muted/80 flex items-center justify-center">
              <ChevronLeft className="w-5 h-5" />
            </Link>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-green-600" />
              </div>
              <div>
                <h1 className="font-bold text-green-600 text-lg">Teaching Room</h1>
                <p className="text-xs text-muted-foreground">อธิบายให้น้องจีเนียสฟัง</p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-orange-50 rounded-xl">
              <Flame className="w-4 h-4 text-orange-500" />
              <div>
                <p className="text-xs text-muted-foreground">XP วันนี้</p>
                <span className="font-bold text-sm">{xpTotal} XP</span>
              </div>
            </div>
            <button className="w-10 h-10 rounded-xl bg-muted hover:bg-muted/80 flex items-center justify-center relative">
              <Bell className="w-5 h-5 text-muted-foreground" />
            </button>
            <Avatar className="w-10 h-10 border-2 border-green-200">
              <AvatarFallback className="bg-green-100 text-green-700 text-sm">BT</AvatarFallback>
            </Avatar>
          </div>
        </header>

        {/* Topic bar */}
        <div className="bg-white border-b border-border/50 px-4 lg:px-6 py-3 shrink-0">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                <Leaf className="w-4 h-4 text-green-600" />
              </div>
              <div>
                <h2 className="font-bold text-foreground">หัวข้อ: {currentLesson.title}</h2>
                <p className={`text-xs ${theme.color}`}>{theme.name} ม.ต้น</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              {/* Understanding bar */}
              <div className="hidden sm:flex items-center gap-2">
                <span className="text-xs text-muted-foreground">ความเข้าใจ</span>
                <div className="w-32 h-2 bg-gray-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-green-500 rounded-full transition-all duration-700"
                    style={{ width: `${understanding}%` }}
                  />
                </div>
                <span className="text-xs font-bold text-green-600">{understanding}%</span>
              </div>
            </div>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 lg:p-6 space-y-4 bg-gradient-to-b from-gray-50/50 to-white">
          {messages.map((message) => (
            <div key={message.id} className={`flex ${message.isUser ? "justify-end" : "justify-start"} gap-3`}>
              {!message.isUser && (
                <div className="text-3xl shrink-0 mt-1">{getAvatar(message.emotion)}</div>
              )}
              <div className={`max-w-md ${message.isUser ? "order-first" : ""}`}>
                <div className={`px-4 py-3 rounded-2xl ${
                  message.isUser
                    ? "bg-green-500 text-white rounded-br-md"
                    : "bg-white border border-border/50 text-foreground rounded-bl-md shadow-sm"
                }`}>
                  <p className="text-sm whitespace-pre-line">{message.text}</p>
                </div>
                <p className={`text-xs text-muted-foreground mt-1 ${message.isUser ? "text-right" : ""}`}>
                  {message.timestamp}
                  {message.isUser && <span className="ml-1 text-green-500">✓✓</span>}
                </p>
              </div>
              {message.isUser && (
                <Avatar className="w-10 h-10 shrink-0">
                  <AvatarFallback className="bg-green-100 text-green-700">BT</AvatarFallback>
                </Avatar>
              )}
            </div>
          ))}

          {/* Typing indicator */}
          {isLoading && (
            <div className="flex justify-start gap-3 items-end">
              <div className="text-3xl animate-bounce">🤓</div>
              <div className="bg-white border border-border/50 p-4 rounded-2xl rounded-bl-sm flex gap-1.5 shadow-sm">
                <div className="w-2 h-2 bg-green-400 rounded-full animate-bounce" />
                <div className="w-2 h-2 bg-green-500 rounded-full animate-bounce" style={{ animationDelay: "0.15s" }} />
                <div className="w-2 h-2 bg-green-600 rounded-full animate-bounce" style={{ animationDelay: "0.3s" }} />
              </div>
            </div>
          )}

          {/* Complete banner */}
          {isComplete && (
            <div className="flex justify-center">
              <div className="bg-green-50 border border-green-200 rounded-2xl px-6 py-4 text-center max-w-sm">
                <div className="text-4xl mb-2">🎉</div>
                <p className="font-bold text-green-700">จีเนียสเข้าใจแล้ว 100%!</p>
                <p className="text-sm text-green-600 mt-1">เก่งมากเลยค่ะพี่! ได้ {xpTotal} XP วันนี้</p>
              </div>
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <div className="p-4 bg-white border-t border-border/50 shrink-0">
          <div className="flex items-center gap-3 max-w-4xl mx-auto">
            <div className="flex-1 flex items-center gap-2 bg-gray-100 rounded-2xl px-4 py-3">
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && handleSend()}
                placeholder="อธิบายให้น้องจีเนียสฟัง..."
                disabled={isLoading || isComplete}
                className="flex-1 bg-transparent outline-none text-sm text-foreground placeholder:text-muted-foreground disabled:opacity-50"
              />
            </div>
            <button
              onClick={handleSend}
              disabled={isLoading || !inputValue.trim() || isComplete}
              className="h-12 px-6 rounded-2xl bg-green-500 hover:bg-green-600 disabled:opacity-50 flex items-center justify-center gap-2 transition-colors text-white font-medium"
            >
              <Send className="w-5 h-5" />
              <span>{isLoading ? "รอแป๊บ..." : "ส่ง"}</span>
            </button>
          </div>
          <p className="text-xs text-center text-muted-foreground mt-2">
            <Sparkles className="w-3 h-3 inline mr-1" />
            อธิบายให้เหมือนสอนคนที่ยังไม่รู้เรื่องนี้มาก่อน
          </p>
        </div>
      </div>

      {/* ── Right Sidebar ──────────────────────────────────────── */}
      <aside className="hidden xl:flex w-80 bg-white border-l border-border/50 flex-col h-screen overflow-y-auto shrink-0">
        <div className="p-4 border-b border-border/50">
          <div className="flex items-center gap-2 mb-3">
            <h3 className="font-bold text-green-600">น้องจีเนียส</h3>
            <Leaf className="w-4 h-4 text-green-500" />
          </div>
          <Card className="bg-green-50 border-0 p-3 rounded-xl mb-3">
            <p className="text-sm text-green-800">
              หนูกำลังตั้งใจฟังอยู่นะคะ<br />
              อธิบายให้เห็นภาพด้วยนะคะพี่~
              <span className="text-green-500"> ♥</span>
            </p>
          </Card>
          <div className="relative w-full h-48 rounded-2xl overflow-hidden bg-green-100 flex items-center justify-center">
            <span className="text-6xl">🤓</span>
          </div>
        </div>

        {/* Understanding */}
        <div className="p-4 border-b border-border/50">
          <h3 className="font-bold text-foreground mb-3">ความเข้าใจตอนนี้</h3>
          <div className="flex items-center gap-4">
            <div className="relative w-20 h-20">
              <svg className="w-full h-full -rotate-90">
                <circle cx="40" cy="40" r="35" fill="none" stroke="#e5e7eb" strokeWidth="6" />
                <circle
                  cx="40" cy="40" r="35" fill="none"
                  stroke={understanding >= 80 ? "#22c55e" : understanding >= 50 ? "#f59e0b" : "#ef4444"}
                  strokeWidth="6" strokeLinecap="round"
                  strokeDasharray={`${understanding * 2.2} 220`}
                  style={{ transition: "stroke-dasharray 0.7s ease" }}
                />
              </svg>
              <span className="absolute inset-0 flex items-center justify-center font-bold text-xl text-green-600">
                {understanding}%
              </span>
            </div>
            <div className="flex-1">
              <p className="text-sm text-muted-foreground mb-1">
                {understanding >= 80 ? "เก่งมาก! ใกล้ครบ 100% แล้ว" : understanding >= 50 ? "ดีขึ้นเรื่อยๆ ค่ะ!" : "สู้ๆ นะคะพี่!"}
              </p>
              <Progress value={understanding} className="h-2 bg-gray-200" />
            </div>
          </div>
        </div>

        {/* Tips */}
        <div className="p-4 border-b border-border/50">
          <h3 className="font-bold text-foreground mb-3">เคล็ดลับ Feynman</h3>
          <div className="space-y-2">
            {[
              { text: "อธิบายด้วยภาษาของตัวเอง", done: messages.length > 2 },
              { text: "ยกตัวอย่างในชีวิตประจำวัน", done: messages.length > 4 },
              { text: "อธิบายทีละขั้นตอน",         done: messages.length > 6 },
              { text: "สรุปใจความสำคัญด้วยตัวเอง", done: isComplete },
            ].map((tip, i) => (
              <div key={i} className="flex items-center gap-2">
                {tip.done ? (
                  <CheckCircle2 className="w-5 h-5 text-green-500" />
                ) : (
                  <Circle className="w-5 h-5 text-gray-300" />
                )}
                <span className={`text-sm ${tip.done ? "text-foreground" : "text-muted-foreground"}`}>
                  {tip.text}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Weak point note */}
        {newWeakPoint && (
          <div className="p-4">
            <Card className="bg-orange-50 border border-orange-200/50 p-4 rounded-xl">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-orange-500 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-medium text-orange-800 text-sm">บันทึกจุดอ่อนแล้ว</h4>
                  <p className="text-xs text-orange-700 mt-1">กลับมาฝึกข้อนี้ใน Weak Point Track นะคะ</p>
                </div>
              </div>
            </Card>
          </div>
        )}
      </aside>
    </div>
  )
}
