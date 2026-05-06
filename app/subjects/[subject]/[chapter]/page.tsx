"use client"

import { use } from "react"
import Link from "next/link"
import Image from "next/image"
import { ArrowLeft, ChevronDown, Play, CheckCircle2, Lock, Clock, Flame, Diamond, Bell, Atom, FlaskConical, Calculator, Leaf } from "lucide-react"
import { Card } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

const subjectsData: Record<string, {
  name: string
  nameEn: string
  icon: typeof Atom
  color: string
  iconBg: string
  theme: {
    primary: string
    badgeActive: string
    badgeLocked: string
    progressBg: string
    accentText: string
    bgImage: string
  }
}> = {
  physics: {
    name: "ฟิสิกส์",
    nameEn: "Physics",
    icon: Atom,
    color: "text-blue-600",
    iconBg: "bg-blue-100",
    theme: {
      primary: "blue",
      badgeActive: "bg-blue-500",
      badgeLocked: "bg-slate-600",
      progressBg: "bg-white/20",
      accentText: "text-blue-400",
      bgImage: "/images/bg-physics.webp"
    }
  },
  chemistry: {
    name: "เคมี",
    nameEn: "Chemistry",
    icon: FlaskConical,
    color: "text-cyan-600",
    iconBg: "bg-cyan-100",
    theme: {
      primary: "cyan",
      badgeActive: "bg-cyan-500",
      badgeLocked: "bg-slate-600",
      progressBg: "bg-white/20",
      accentText: "text-cyan-400",
      bgImage: "/images/bg-chemistry.webp"
    }
  },
  math: {
    name: "คณิตศาสตร์",
    nameEn: "Mathematics",
    icon: Calculator,
    color: "text-orange-600",
    iconBg: "bg-orange-100",
    theme: {
      primary: "orange",
      badgeActive: "bg-orange-500",
      badgeLocked: "bg-slate-600",
      progressBg: "bg-white/20",
      accentText: "text-orange-400",
      bgImage: "/images/bg-math.webp"
    }
  },
  biology: {
    name: "ชีววิทยา",
    nameEn: "Biology",
    icon: Leaf,
    color: "text-green-600",
    iconBg: "bg-green-100",
    theme: {
      primary: "green",
      badgeActive: "bg-green-500",
      badgeLocked: "bg-slate-600",
      progressBg: "bg-white/20",
      accentText: "text-green-400",
      bgImage: "/images/bg-biology.webp"
    }
  }
}

const chaptersData: Record<string, Record<string, { name: string; lessons: { id: string; name: string; description: string; duration: string; status: "completed" | "current" | "locked"; progress: number }[] }>> = {
  physics: {
    "1": {
      name: "การวัดและหน่วย",
      lessons: [
        { id: "1", name: "ความรู้พื้นฐานเกี่ยวกับการวัด", description: "เรียนรู้หลักการวัดและความสำคัญของการวัด", duration: "15 นาที", status: "completed", progress: 100 },
        { id: "2", name: "หน่วย SI และการแปลงหน่วย", description: "ระบบหน่วยสากลและวิธีการแปลงหน่วย", duration: "20 นาที", status: "completed", progress: 100 },
        { id: "3", name: "ความคลาดเคลื่อนและเลขนัยสำคัญ", description: "การวิเคราะห์ความคลาดเคลื่อนในการวัด", duration: "18 นาที", status: "current", progress: 60 },
        { id: "4", name: "เครื่องมือวัดและการใช้งาน", description: "รู้จักเครื่องมือวัดต่างๆ ในห้องปฏิบัติการ", duration: "25 นาที", status: "locked", progress: 0 },
        { id: "5", name: "แบบฝึกหัดการวัด", description: "ฝึกทำโจทย์เกี่ยวกับการวัดและหน่วย", duration: "20 นาที", status: "locked", progress: 0 },
      ]
    },
    "2": {
      name: "การเคลื่อนที่แนวตรงและกราฟ",
      lessons: [
        { id: "1", name: "ระยะทางและการกระจัด", description: "ความแตกต่างระหว่างระยะทางและการกระจัด", duration: "15 นาที", status: "completed", progress: 100 },
        { id: "2", name: "อัตราเร็วและความเร็ว", description: "การคำนวณอัตราเร็วและความเร็ว", duration: "20 นาที", status: "current", progress: 40 },
        { id: "3", name: "ความเร่งและการเคลื่อนที่", description: "การวิเคราะห์ความเร่งในการเคลื่อนที่", duration: "22 นาที", status: "locked", progress: 0 },
      ]
    }
  },
  chemistry: {
    "1": {
      name: "ความปลอดภัยในห้องปฏิบัติการ",
      lessons: [
        { id: "1", name: "กฎความปลอดภัยเบื้องต้น", description: "เรียนรู้กฎความปลอดภัยในห้องแล็บ", duration: "15 นาที", status: "completed", progress: 100 },
        { id: "2", name: "อุปกรณ์ป้องกันและการใช้งาน", description: "รู้จักอุปกรณ์ป้องกันต่างๆ", duration: "18 นาที", status: "current", progress: 50 },
        { id: "3", name: "การจัดการสารเคมีอันตราย", description: "วิธีจัดการสารเคมีอย่างปลอดภัย", duration: "20 นาที", status: "locked", progress: 0 },
      ]
    }
  },
  math: {
    "1": {
      name: "จำนวนและการดำเนินการ",
      lessons: [
        { id: "1", name: "ระบบจำนวนจริง", description: "เรียนรู้ระบบจำนวนจริงและสมบัติ", duration: "20 นาที", status: "completed", progress: 100 },
        { id: "2", name: "การดำเนินการทางคณิตศาสตร์", description: "บวก ลบ คูณ หาร และสมบัติต่างๆ", duration: "25 นาที", status: "current", progress: 70 },
        { id: "3", name: "เลขยกกำลังและรากที่", description: "การคำนวณเลขยกกำลังและราก", duration: "22 นาที", status: "locked", progress: 0 },
      ]
    }
  },
  biology: {
    "1": {
      name: "พื้นฐานของสิ่งมีชีวิต",
      lessons: [
        { id: "1", name: "ลักษณะของสิ่งมีชีวิต", description: "เรียนรู้คุณสมบัติพื้นฐานของสิ่งมีชีวิต", duration: "18 นาที", status: "completed", progress: 100 },
        { id: "2", name: "การจัดหมวดหมู่สิ่งมีชีวิต", description: "ระบบการจำแนกประเภทสิ่งมีชีวิต", duration: "20 นาที", status: "current", progress: 55 },
        { id: "3", name: "วิวัฒนาการเบื้องต้น", description: "แนวคิดพื้นฐานเกี่ยวกับวิวัฒนาการ", duration: "25 นาที", status: "locked", progress: 0 },
      ]
    }
  }
}

// Default lessons
const defaultLessons = [
  { id: "1", name: "บทนำ", description: "แนะนำเนื้อหาในบทนี้", duration: "15 นาที", status: "current" as const, progress: 0 },
  { id: "2", name: "เนื้อหาหลัก", description: "เรียนรู้เนื้อหาสำคัญ", duration: "25 นาที", status: "locked" as const, progress: 0 },
  { id: "3", name: "แบบฝึกหัด", description: "ฝึกทำแบบฝึกหัดเพื่อทบทวน", duration: "20 นาที", status: "locked" as const, progress: 0 },
]

export default function LessonPage({ params }: { params: Promise<{ subject: string; chapter: string }> }) {
  const { subject, chapter } = use(params)
  const subjectData = subjectsData[subject] || subjectsData.physics
  const chapterData = chaptersData[subject]?.[chapter] || { name: `บทที่ ${chapter}`, lessons: defaultLessons }
  const lessons = chapterData.lessons
  const theme = subjectData.theme
  const SubjectIcon = subjectData.icon

  const completedLessons = lessons.filter(l => l.status === "completed").length
  const totalProgress = Math.round((completedLessons / lessons.length) * 100)

  return (
    <div className="min-h-screen text-white relative">
      {/* Background Image */}
      <div className="absolute inset-0 z-0">
        <Image
          src={theme.bgImage}
          alt="Background"
          fill
          className="object-cover"
          priority
        />
        <div className="absolute inset-0 bg-black/50" />
      </div>

      {/* Header */}
      <header className="sticky top-0 z-50 bg-black/60 backdrop-blur-md border-b border-white/10 relative">
        <div className="flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-4">
            <Link 
              href={`/roadmap/${subject}`}
              className="flex items-center gap-2 px-4 py-2 bg-white/10 rounded-full hover:bg-white/20 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              ย้อนกลับ
            </Link>
            
            <div className="hidden md:block">
              <h1 className="text-xl font-bold flex items-center gap-2">
                บทที่ {chapter}
                <SubjectIcon className="w-5 h-5" />
              </h1>
              <p className="text-sm text-white/60">เลือกบทย่อยที่ต้องการเรียน</p>
            </div>
          </div>

          {/* Stats */}
          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2 bg-white/10 px-3 py-1.5 rounded-xl">
              <Flame className="w-4 h-4 text-orange-400" />
              <span className="font-bold">7</span>
              <span className="text-xs text-white/60">สตรีค</span>
            </div>
            <div className="hidden sm:flex items-center gap-2 bg-white/10 px-3 py-1.5 rounded-xl">
              <Diamond className="w-4 h-4 text-purple-400" />
              <span className="font-bold">120</span>
              <span className="text-xs text-white/60">เพชร</span>
            </div>
            <button className="p-2 bg-white/10 rounded-full hover:bg-white/20">
              <Bell className="w-5 h-5" />
            </button>
            <Avatar className="w-10 h-10 border-2 border-white/20">
              <AvatarImage src="/images/mascot.webp" />
              <AvatarFallback>BT</AvatarFallback>
            </Avatar>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex flex-col lg:flex-row gap-4 p-4 relative z-10">
        {/* Left Sidebar - Chapter Info */}
        <aside className="lg:w-72 shrink-0 space-y-4">
          <Card className="bg-white border-0 p-4 text-slate-800">
            <div className="flex items-center gap-3 mb-4">
              <div className={`w-12 h-12 ${subjectData.iconBg} rounded-xl flex items-center justify-center`}>
                <SubjectIcon className={`w-6 h-6 ${subjectData.color}`} />
              </div>
              <div>
                <h2 className={`font-bold text-lg ${subjectData.color}`}>{subjectData.name}</h2>
                <p className="text-sm text-slate-500">{subjectData.nameEn}</p>
              </div>
            </div>
            
            <h3 className="font-bold text-slate-800 mb-2">บทที่ {chapter}: {chapterData.name}</h3>
            <p className="text-sm text-slate-600 mb-4">เรียนรู้เนื้อหาและฝึกทำแบบฝึกหัด</p>

            {/* Progress */}
            <div className="flex items-center gap-3 mb-4">
              <div className="relative w-16 h-16">
                <svg className="w-full h-full -rotate-90">
                  <circle cx="32" cy="32" r="28" fill="none" stroke="#e2e8f0" strokeWidth="5" />
                  <circle 
                    cx="32" cy="32" r="28" fill="none" 
                    stroke={theme.primary === 'blue' ? '#3b82f6' : theme.primary === 'cyan' ? '#06b6d4' : theme.primary === 'orange' ? '#f97316' : '#22c55e'}
                    strokeWidth="5" 
                    strokeLinecap="round"
                    strokeDasharray={`${totalProgress * 1.76} 176`}
                  />
                </svg>
                <span className="absolute inset-0 flex items-center justify-center font-bold text-sm">{totalProgress}%</span>
              </div>
              <div className="text-sm">
                <div className="flex items-center gap-2 text-slate-600">
                  <CheckCircle2 className="w-4 h-4 text-green-500" />
                  เรียนแล้ว {completedLessons} / {lessons.length} บท
                </div>
              </div>
            </div>
          </Card>
        </aside>

        {/* Main - Lesson List */}
        <main className="flex-1 min-w-0 space-y-3">
          {/* Chapter Header */}
          <div className="flex items-center gap-3 mb-4">
            <div className={`flex items-center gap-2 px-4 py-2 ${subjectData.iconBg} rounded-xl`}>
              <SubjectIcon className={`w-5 h-5 ${subjectData.color}`} />
              <span className="font-bold text-slate-800">บทที่ {chapter}</span>
              <span className="text-sm text-slate-600">{chapterData.name}</span>
            </div>
            <ChevronDown className="w-5 h-5 text-white/60" />
          </div>

          {/* Lesson List */}
          <div className="space-y-3">
            {lessons.map((lesson, index) => {
              const isCompleted = lesson.status === "completed"
              const isCurrent = lesson.status === "current"
              const isLocked = lesson.status === "locked"

              return (
                <Link 
                  key={lesson.id}
                  href={isLocked ? '#' : `/learn/${subject}/${chapter}/${lesson.id}`}
                  className={isLocked ? 'cursor-not-allowed' : 'block'}
                >
                  <Card className={`relative overflow-hidden ${isLocked ? 'bg-slate-800/40 opacity-60' : 'bg-white/10 backdrop-blur-sm hover:bg-white/15'} border-0 transition-all`}>
                    <div className="flex items-center gap-4 p-4">
                      {/* Lesson Number Badge */}
                      <div className={`w-12 h-12 ${isCompleted ? 'bg-green-500' : isLocked ? 'bg-slate-600/80' : theme.badgeActive} rounded-full flex items-center justify-center font-bold text-white text-lg shadow-lg shrink-0`}>
                        {index + 1}
                      </div>
                      
                      {/* Icon */}
                      <div className="w-16 h-14 bg-gradient-to-br from-white/10 to-white/5 rounded-xl flex items-center justify-center shrink-0">
                        {isCompleted ? (
                          <CheckCircle2 className="w-7 h-7 text-green-400" />
                        ) : isCurrent ? (
                          <Play className="w-7 h-7 text-white fill-current" />
                        ) : (
                          <Lock className="w-6 h-6 text-white/40" />
                        )}
                      </div>
                      
                      {/* Lesson Info */}
                      <div className="flex-1 min-w-0">
                        <h3 className="font-bold text-white text-lg">
                          บทย่อยที่ {index + 1} {lesson.name}
                        </h3>
                        <p className="text-sm text-white/60 line-clamp-1">
                          {lesson.description}
                        </p>
                        <div className="flex items-center gap-2 mt-1 text-xs text-white/50">
                          <Clock className="w-3 h-3" />
                          {lesson.duration}
                        </div>
                      </div>
                      
                      {/* Progress Section */}
                      <div className="flex items-center gap-4 shrink-0">
                        {isLocked ? (
                          <div className="text-right text-white/50 text-sm">
                            <Lock className="w-4 h-4 mx-auto mb-1" />
                            ยังไม่ปลดล็อก
                          </div>
                        ) : (
                          <div className="text-right w-28">
                            {isCompleted ? (
                              <span className="text-green-400 text-sm font-medium flex items-center gap-1 justify-end">
                                <CheckCircle2 className="w-4 h-4" />
                                เรียนจบแล้ว
                              </span>
                            ) : (
                              <>
                                <span className={`text-sm ${theme.accentText}`}>กำลังเรียน</span>
                                <div className="flex items-center gap-2 mt-1">
                                  <Progress value={lesson.progress} className={`h-2 flex-1 ${theme.progressBg}`} />
                                  <span className={`text-sm font-bold ${theme.accentText}`}>
                                    {lesson.progress}%
                                  </span>
                                </div>
                              </>
                            )}
                          </div>
                        )}
                        
                        {/* Arrow Button */}
                        <div className={`w-10 h-10 ${isLocked ? 'bg-slate-600/50' : theme.badgeActive} rounded-full flex items-center justify-center`}>
                          {isLocked ? (
                            <Lock className="w-4 h-4 text-white/50" />
                          ) : (
                            <ChevronDown className="w-5 h-5 text-white -rotate-90" />
                          )}
                        </div>
                      </div>
                    </div>
                  </Card>
                </Link>
              )
            })}
          </div>
        </main>

        {/* Right Sidebar - Goals & Quests */}
        <aside className="lg:w-80 shrink-0 space-y-4">
          {/* Mascot Speech Bubble */}
          <Card className="bg-white border-0 p-4 text-slate-800 relative">
            <p className="text-sm font-medium text-green-700 leading-relaxed">
              เก่งมากเลย!<br/>
              คุณเข้าใจ{subjectData.name}ได้ดีมาก!<br/>
              แค่อีกนิดเดียว เราสู้ไปด้วยกันนะ~
            </p>
          </Card>

          {/* Daily Goals */}
          <Card className="bg-white border-0 p-4 text-slate-800">
            <h3 className="font-bold mb-3 flex items-center gap-2">
              <CheckCircle2 className={`w-5 h-5 ${subjectData.color}`} />
              เป้าหมายวันนี้
            </h3>
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm">
                <CheckCircle2 className="w-4 h-4 text-green-500" />
                <span>เรียนเนื้อหาให้เข้าใจ</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <CheckCircle2 className="w-4 h-4 text-green-500" />
                <span>ทำแบบฝึกหัด 3 ข้อ</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-slate-400">
                <div className="w-4 h-4 rounded-full border-2 border-slate-300" />
                <span>สรุปประเด็นสำคัญ</span>
              </div>
            </div>
            <div className="flex items-center justify-between mt-3 pt-3 border-t">
              <span className="text-sm text-slate-500">ความคืบหน้า</span>
              <span className={`text-2xl font-bold ${subjectData.color}`}>2/3</span>
            </div>
          </Card>
        </aside>
      </div>
    </div>
  )
}
