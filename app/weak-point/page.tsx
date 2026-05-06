"use client"

import { useState, useEffect, useCallback } from "react"
import Link from "next/link"
import Image from "next/image"
import {
  Home, Map, GraduationCap, Target, Dumbbell, BarChart3, Trophy, Users, Calendar,
  Leaf, ChevronDown, Bell, Clock, TrendingUp, TrendingDown, Sparkles,
  BookOpen, MessageSquare, FileText, Search, ChevronRight, Atom, FlaskConical,
  Calculator, RefreshCw, CheckCircle2, AlertCircle, Loader2, X
} from "lucide-react"
import { Card } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import type { WeakPoint, SubjectSlug } from "@/types"

const USER_ID = "default"

const navItems = [
  { icon: Home,          label: "หน้าหลัก",    href: "/",            active: false },
  { icon: Map,           label: "Road map",     href: "/subjects",    active: false },
  { icon: GraduationCap, label: "Teaching Room",href: "#",            active: false },
  { icon: Target,        label: "Weak Point",   href: "/weak-point",  active: true  },
  { icon: Dumbbell,      label: "Train",        href: "#",            active: false },
  { icon: BarChart3,     label: "สถิติ",         href: "#",            active: false },
  { icon: Trophy,        label: "รางวัล",        href: "#",            active: false },
  { icon: Users,         label: "เพื่อน",        href: "#",            active: false },
  { icon: Calendar,      label: "ปฏิทิน",        href: "#",            active: false },
]

const subjectMeta: Record<SubjectSlug, { name: string; icon: typeof Atom; color: string; bg: string }> = {
  physics:   { name: "ฟิสิกส์",    icon: Atom,         color: "text-blue-600",   bg: "bg-blue-100"   },
  chemistry: { name: "เคมี",        icon: FlaskConical, color: "text-cyan-600",   bg: "bg-cyan-100"   },
  math:      { name: "คณิตศาสตร์", icon: Calculator,   color: "text-orange-600", bg: "bg-orange-100" },
  biology:   { name: "ชีววิทยา",   icon: Leaf,         color: "text-green-600",  bg: "bg-green-100"  },
}

const improvementTips = [
  { icon: BookOpen,      label: "กลับไปเรียนบทที่เกี่ยวข้อง"        },
  { icon: MessageSquare, label: "ฝึกอธิบายด้วย Teaching Room"       },
  { icon: FileText,      label: "ทำแบบฝึกหัดเพิ่มเติม"              },
  { icon: Search,        label: "ทดสอบตัวเองด้วยแบบทดสอบ"           },
  { icon: Sparkles,      label: "ดูเฉลยและอธิบายเหตุผล"             },
]

function getSeverity(wp: WeakPoint) {
  if (wp.failCount >= 4 || wp.understanding < 35) return { label: "สำคัญมาก", bg: "bg-red-500" }
  if (wp.failCount >= 2 || wp.understanding < 55) return { label: "สำคัญ",    bg: "bg-orange-500" }
  return                                                  { label: "ปานกลาง", bg: "bg-yellow-500" }
}

export default function WeakPointPage() {
  const [weakPoints, setWeakPoints]         = useState<WeakPoint[]>([])
  const [loading, setLoading]               = useState(true)
  const [resolving, setResolving]           = useState<string | null>(null)
  const [selectedSubject, setSelectedSubject] = useState<SubjectSlug | "all">("all")
  const [showSubjectMenu, setShowSubjectMenu] = useState(false)
  const [lastUpdated, setLastUpdated]       = useState<Date | null>(null)

  const fetchWeakPoints = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch(`/api/weakpoints?userId=${USER_ID}`)
      if (!res.ok) throw new Error("fetch failed")
      const data = await res.json()
      setWeakPoints(data.weakPoints || [])
      setLastUpdated(new Date())
    } catch (err) {
      console.error("Failed to load weak points:", err)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchWeakPoints() }, [fetchWeakPoints])

  const handleResolve = async (id: string) => {
    setResolving(id)
    try {
      await fetch("/api/weakpoints", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids: [id] }),
      })
      setWeakPoints(prev => prev.filter(wp => wp.id !== id))
    } catch (err) {
      console.error("Failed to resolve:", err)
    } finally {
      setResolving(null)
    }
  }

  const filtered = selectedSubject === "all"
    ? weakPoints
    : weakPoints.filter(wp => wp.subject === selectedSubject)

  const sorted = [...filtered].sort((a, b) =>
    a.understanding !== b.understanding
      ? a.understanding - b.understanding
      : b.failCount - a.failCount
  )

  const focusPoints   = sorted.slice(0, 3)
  const avgUnderstanding = filtered.length
    ? Math.round(filtered.reduce((s, wp) => s + wp.understanding, 0) / filtered.length)
    : 0
  const criticalCount  = filtered.filter(wp => wp.failCount >= 4 || wp.understanding < 35).length
  const improvingCount = filtered.filter(wp => wp.understanding >= 55).length

  const SubjectIconEl = selectedSubject !== "all" ? subjectMeta[selectedSubject].icon : Target

  return (
    <div className="min-h-screen bg-muted/30 flex">

      {/* ── Sidebar ─────────────────────────────────────────── */}
      <aside className="hidden lg:flex w-64 bg-white border-r border-border/50 flex-col">
        <div className="p-4 border-b border-border/50">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
              <Leaf className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <h1 className="font-bold text-green-600">Feynman</h1>
              <p className="text-[10px] text-muted-foreground -mt-1">Project</p>
            </div>
          </Link>
        </div>

        <div className="p-4 border-b border-border/50">
          <div className="flex items-center gap-3">
            <Avatar className="w-12 h-12 border-2 border-green-200">
              <AvatarImage src="/images/mascot.webp" />
              <AvatarFallback className="bg-green-100 text-green-700">BT</AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <div className="flex items-center gap-1">
                <span className="font-semibold">โบ๊ท</span>
                <Leaf className="w-4 h-4 text-green-500" />
              </div>
              <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full">Lv. 12</span>
            </div>
          </div>
          <Progress value={54} className="h-1.5 mt-3" />
          <p className="text-xs text-muted-foreground mt-1">650 / 1200 XP</p>
        </div>

        <nav className="flex-1 p-2 space-y-1">
          {navItems.map(item => (
            <Link key={item.label} href={item.href}
              className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                item.active ? "bg-green-100 text-green-700" : "text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              <item.icon className="w-5 h-5" />
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="p-4 border-t border-border/50">
          <div className="bg-orange-50 rounded-xl p-3">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-2xl">🔥</span>
              <span className="text-sm text-muted-foreground">สตรีคต่อเนื่อง</span>
            </div>
            <p className="text-3xl font-bold text-orange-600">7 วัน</p>
            <div className="flex gap-1 mt-2">
              {["จ","อ","พ","พฤ","ศ","ส","อา"].map((d, i) => (
                <div key={d} className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] ${i < 7 ? "bg-green-500 text-white" : "bg-gray-200"}`}>
                  {i < 7 ? "✓" : ""}
                </div>
              ))}
            </div>
          </div>
        </div>
      </aside>

      {/* ── Main ────────────────────────────────────────────── */}
      <main className="flex-1 flex flex-col min-h-screen">

        {/* Header */}
        <header className="bg-white border-b border-border/50 p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center">
                <Target className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-green-600">Weak Point</h1>
                <p className="text-sm text-muted-foreground">จุดที่ยังไม่เข้าใจดีพอ มาอัปเกรดความเข้าใจไปด้วยกัน!</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {/* Subject filter */}
              <div className="relative">
                <button
                  onClick={() => setShowSubjectMenu(!showSubjectMenu)}
                  className="flex items-center gap-2 px-4 py-2 border border-border rounded-xl hover:bg-muted transition-colors text-sm"
                >
                  <SubjectIconEl className={`w-5 h-5 ${selectedSubject !== "all" ? subjectMeta[selectedSubject].color : "text-muted-foreground"}`} />
                  <span className="font-medium">
                    {selectedSubject === "all" ? "ทุกวิชา" : subjectMeta[selectedSubject].name}
                  </span>
                  <ChevronDown className="w-4 h-4 text-muted-foreground" />
                </button>
                {showSubjectMenu && (
                  <div className="absolute top-full right-0 mt-1 w-48 bg-white rounded-xl shadow-lg border border-border/50 z-50 overflow-hidden">
                    <button onClick={() => { setSelectedSubject("all"); setShowSubjectMenu(false) }}
                      className={`w-full text-left px-4 py-3 hover:bg-muted text-sm ${selectedSubject === "all" ? "bg-green-50 text-green-700 font-medium" : ""}`}
                    >ทุกวิชา</button>
                    {(Object.keys(subjectMeta) as SubjectSlug[]).map(slug => {
                      const m = subjectMeta[slug]; const Icon = m.icon
                      return (
                        <button key={slug} onClick={() => { setSelectedSubject(slug); setShowSubjectMenu(false) }}
                          className={`w-full flex items-center gap-3 px-4 py-3 hover:bg-muted text-sm ${selectedSubject === slug ? "bg-green-50 text-green-700 font-medium" : ""}`}
                        >
                          <Icon className={`w-4 h-4 ${m.color}`} />{m.name}
                        </button>
                      )
                    })}
                  </div>
                )}
              </div>

              <button onClick={fetchWeakPoints}
                className="w-10 h-10 rounded-xl border border-border flex items-center justify-center hover:bg-muted transition-colors"
                title="รีเฟรช"
              >
                <RefreshCw className={`w-5 h-5 text-muted-foreground ${loading ? "animate-spin" : ""}`} />
              </button>
              <button className="w-10 h-10 rounded-xl border border-border flex items-center justify-center hover:bg-muted">
                <Bell className="w-5 h-5 text-muted-foreground" />
              </button>
            </div>
          </div>
        </header>

        {/* Content */}
        <div className="flex-1 p-6 overflow-y-auto">
          {loading ? (
            <div className="flex flex-col items-center justify-center h-64 gap-3">
              <Loader2 className="w-8 h-8 animate-spin text-green-500" />
              <p className="text-muted-foreground text-sm">กำลังโหลดข้อมูล...</p>
            </div>
          ) : (
            <div className="flex gap-6">

              {/* Left column */}
              <div className="flex-1 space-y-6">

                {/* Overview + Focus */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

                  {/* Overview */}
                  <Card className="p-6">
                    <h2 className="font-bold text-lg mb-1">ภาพรวมจุดอ่อนของคุณ</h2>
                    <p className="text-sm text-muted-foreground mb-6">วิเคราะห์จากการเรียนใน Teaching Room</p>

                    {filtered.length === 0 ? (
                      <div className="flex flex-col items-center justify-center py-8 gap-3">
                        <CheckCircle2 className="w-12 h-12 text-green-400" />
                        <p className="text-green-600 font-semibold">ยังไม่มีจุดอ่อนที่บันทึกไว้!</p>
                        <p className="text-sm text-muted-foreground text-center">
                          เรียนใน Teaching Room เพื่อให้ระบบตรวจจับจุดที่ต้องพัฒนา
                        </p>
                        <Link href="/subjects"
                          className="px-4 py-2 bg-green-500 text-white rounded-xl text-sm font-medium hover:bg-green-600 transition-colors"
                        >ไปเรียนเลย</Link>
                      </div>
                    ) : (
                      <>
                        <div className="flex items-center gap-6">
                          {/* Donut */}
                          <div className="relative w-32 h-32 shrink-0">
                            <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                              <circle cx="50" cy="50" r="40" fill="none" stroke="#e5e7eb" strokeWidth="12" />
                              <circle cx="50" cy="50" r="40" fill="none"
                                stroke={avgUnderstanding < 40 ? "#ef4444" : avgUnderstanding < 60 ? "#f97316" : "#22c55e"}
                                strokeWidth="12" strokeLinecap="round"
                                strokeDasharray={`${avgUnderstanding * 2.51} 251`}
                              />
                            </svg>
                            <div className="absolute inset-0 flex flex-col items-center justify-center">
                              <span className="text-3xl font-bold">{avgUnderstanding}%</span>
                              <span className="text-xs text-muted-foreground text-center leading-tight">ความเข้าใจ<br/>เฉลี่ย</span>
                            </div>
                          </div>
                          {/* Stats */}
                          <div className="space-y-3">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 bg-red-100 rounded-lg flex items-center justify-center">
                                <Target className="w-4 h-4 text-red-500" />
                              </div>
                              <div>
                                <p className="text-sm text-muted-foreground">จุดอ่อนทั้งหมด</p>
                                <p className="font-bold">{filtered.length}</p>
                              </div>
                            </div>
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 bg-orange-100 rounded-lg flex items-center justify-center">
                                <AlertCircle className="w-4 h-4 text-orange-500" />
                              </div>
                              <div>
                                <p className="text-sm text-muted-foreground">จุดอ่อนสำคัญมาก</p>
                                <p className="font-bold">{criticalCount}</p>
                              </div>
                            </div>
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                                <TrendingUp className="w-4 h-4 text-green-500" />
                              </div>
                              <div>
                                <p className="text-sm text-muted-foreground">เริ่มพัฒนาแล้ว</p>
                                <p className="font-bold">{improvingCount}</p>
                              </div>
                            </div>
                          </div>
                        </div>
                        {lastUpdated && (
                          <div className="flex items-center gap-2 mt-6 pt-4 border-t text-sm text-muted-foreground">
                            <Clock className="w-4 h-4" />
                            <span>อัปเดต: {lastUpdated.toLocaleTimeString("th-TH", { hour: "2-digit", minute: "2-digit" })} น.</span>
                          </div>
                        )}
                      </>
                    )}
                  </Card>

                  {/* Focus Points */}
                  <Card className="p-6">
                    <div className="flex items-center gap-2 mb-2">
                      <Target className="w-5 h-5 text-red-500" />
                      <h2 className="font-bold text-lg">
                        {focusPoints.length > 0 ? `${focusPoints.length} จุดที่ควรโฟกัสตอนนี้` : "ยังไม่มีจุดอ่อน"}
                      </h2>
                    </div>
                    <p className="text-sm text-muted-foreground mb-4">เรียงตามความสำคัญ</p>

                    {focusPoints.length === 0 ? (
                      <div className="flex flex-col items-center justify-center py-8 gap-2 text-muted-foreground">
                        <CheckCircle2 className="w-8 h-8 text-green-400" />
                        <p className="text-sm">ยังไม่มีจุดอ่อนที่บันทึกไว้</p>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {focusPoints.map((wp, idx) => {
                          const sev  = getSeverity(wp)
                          const meta = subjectMeta[wp.subject]
                          const Icon = meta?.icon || Atom
                          return (
                            <div key={wp.id} className="flex items-center gap-4 p-3 bg-muted/50 rounded-xl">
                              <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center font-bold text-blue-600 shrink-0">
                                {idx + 1}
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <h3 className="font-semibold text-sm truncate max-w-[140px]">{wp.topic}</h3>
                                  <span className={`text-xs px-2 py-0.5 rounded-full text-white shrink-0 ${sev.bg}`}>
                                    {sev.label}
                                  </span>
                                </div>
                                <p className="text-xs text-muted-foreground">{meta?.name} • ติดซ้ำ {wp.failCount} ครั้ง</p>
                                <div className="flex items-center gap-2 mt-1">
                                  <Progress value={wp.understanding} className="h-1.5 flex-1" />
                                  <span className="text-xs text-muted-foreground">{wp.understanding}%</span>
                                </div>
                              </div>
                              <Link
                                href={`/learn/${wp.subject}/${wp.chapterId || "1"}/${wp.lessonId || "1"}`}
                                className="px-3 py-2 bg-green-500 hover:bg-green-600 text-white rounded-xl text-xs font-medium transition-colors shrink-0"
                              >
                                ฝึกเลย
                              </Link>
                            </div>
                          )
                        })}
                      </div>
                    )}
                  </Card>
                </div>

                {/* All Weak Points Table */}
                {sorted.length > 0 && (
                  <Card className="p-6">
                    <h2 className="font-bold text-lg mb-4">รายการจุดอ่อนทั้งหมด ({sorted.length})</h2>
                    <div className="grid grid-cols-12 gap-4 py-3 border-b text-sm text-muted-foreground font-medium">
                      <div className="col-span-4">หัวข้อ</div>
                      <div className="col-span-2">วิชา</div>
                      <div className="col-span-2">ความเข้าใจ</div>
                      <div className="col-span-2">ติดซ้ำ</div>
                      <div className="col-span-2 text-right">จัดการ</div>
                    </div>
                    <div className="divide-y">
                      {sorted.map(wp => {
                        const sev  = getSeverity(wp)
                        const meta = subjectMeta[wp.subject]
                        const Icon = meta?.icon || Atom
                        return (
                          <div key={wp.id} className="grid grid-cols-12 gap-4 py-4 items-center">
                            <div className="col-span-4 flex items-center gap-3">
                              <div className={`w-9 h-9 ${meta?.bg || "bg-gray-100"} rounded-xl flex items-center justify-center shrink-0`}>
                                <Icon className={`w-5 h-5 ${meta?.color || "text-gray-500"}`} />
                              </div>
                              <div className="min-w-0">
                                <h3 className="font-semibold text-sm truncate">{wp.topic}</h3>
                                <p className="text-xs text-muted-foreground truncate max-w-[160px]">
                                  {wp.reasons?.[0] || "ติดขัดในการอธิบาย"}
                                </p>
                              </div>
                            </div>
                            <div className="col-span-2">
                              <span className={`text-xs px-2 py-1 rounded-full font-medium text-white ${sev.bg}`}>
                                {sev.label}
                              </span>
                              <p className="text-xs text-muted-foreground mt-1">{meta?.name}</p>
                            </div>
                            <div className="col-span-2 flex items-center gap-2">
                              <span className={`text-sm font-bold ${wp.understanding < 40 ? "text-red-500" : wp.understanding < 60 ? "text-orange-500" : "text-green-500"}`}>
                                {wp.understanding}%
                              </span>
                              <Progress value={wp.understanding} className="h-2 flex-1" />
                            </div>
                            <div className="col-span-2">
                              <div className="flex items-center gap-1">
                                <TrendingDown className="w-4 h-4 text-red-400" />
                                <span className="text-sm font-medium text-red-500">{wp.failCount} ครั้ง</span>
                              </div>
                              <p className="text-xs text-muted-foreground">
                                {new Date(wp.lastTriedAt).toLocaleDateString("th-TH", { day: "numeric", month: "short" })}
                              </p>
                            </div>
                            <div className="col-span-2 flex items-center justify-end gap-2">
                              <Link
                                href={`/learn/${wp.subject}/${wp.chapterId || "1"}/${wp.lessonId || "1"}`}
                                className="px-3 py-1.5 bg-green-100 text-green-700 rounded-lg text-xs font-medium hover:bg-green-200 transition-colors"
                              >
                                ฝึกต่อ
                              </Link>
                              <button
                                onClick={() => handleResolve(wp.id)}
                                disabled={resolving === wp.id}
                                className="w-8 h-8 rounded-lg border border-border flex items-center justify-center hover:bg-red-50 hover:border-red-300 transition-colors disabled:opacity-50"
                                title="ถือว่าเข้าใจแล้ว"
                              >
                                {resolving === wp.id
                                  ? <Loader2 className="w-4 h-4 animate-spin" />
                                  : <X className="w-4 h-4 text-muted-foreground" />
                                }
                              </button>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  </Card>
                )}
              </div>

              {/* Right sidebar */}
              <div className="hidden xl:block w-80 space-y-6">
                <Card className="p-4 overflow-hidden">
                  <div className="flex items-center gap-2 mb-3">
                    <h3 className="font-bold text-green-600">น้องจีเนียสแนะนำ</h3>
                    <Leaf className="w-4 h-4 text-green-500" />
                  </div>
                  <div className="relative w-full h-48 rounded-xl mb-4 overflow-hidden">
                    <Image src="/images/mascot-cheering-bg.webp" alt="น้องจีเนียส" fill className="object-cover object-top" />
                  </div>
                  <div className="bg-green-50 rounded-xl p-4">
                    <span className="text-2xl text-green-300 font-serif">"</span>
                    <p className="text-sm text-green-800 -mt-2">
                      {filtered.length === 0
                        ? "เก่งมากเลยนะคะ ไม่มีจุดอ่อนเลย!\nลองไปเรียนบทใหม่ได้เลยค่ะ 🎉"
                        : `ยังมี ${filtered.length} จุดที่พัฒนาได้อีกนะคะ\nค่อยๆ ฝึกทีละอัน หนูเชื่อในตัวพี่! 💪`
                      }
                    </p>
                    <span className="text-2xl text-green-300 font-serif float-right">"</span>
                  </div>
                </Card>

                <Card className="p-4">
                  <h3 className="font-bold mb-4">วิธีพัฒนาจุดอ่อน</h3>
                  <div className="space-y-3">
                    {improvementTips.map((tip, idx) => (
                      <div key={idx} className="flex items-center gap-3">
                        <div className="w-6 h-6 bg-green-100 rounded-full flex items-center justify-center">
                          <tip.icon className="w-3.5 h-3.5 text-green-600" />
                        </div>
                        <span className="text-sm">{tip.label}</span>
                      </div>
                    ))}
                  </div>
                </Card>

                <Card className="p-4">
                  <h3 className="font-bold mb-2">อยากพัฒนาจุดอ่อนไหม?</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    ไปสอนน้องจีเนียสในหัวข้อที่ยังไม่แน่ใจ ระบบจะตรวจและบันทึกให้อัตโนมัติ
                  </p>
                  <Link href="/subjects"
                    className="w-full py-3 bg-green-500 hover:bg-green-600 text-white rounded-xl font-medium flex items-center justify-center gap-2 transition-colors"
                  >
                    <Sparkles className="w-5 h-5" />
                    ไปเรียนกับน้องจีเนียส
                  </Link>
                </Card>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
