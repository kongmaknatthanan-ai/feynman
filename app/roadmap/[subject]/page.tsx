"use client"

import { use, useState } from "react"
import Link from "next/link"
import Image from "next/image"
import { 
  ArrowLeft, 
  Flame, 
  Diamond, 
  Coins, 
  Bell, 
  ChevronDown,
  Lock,
  Check,
  Play,
  Clock,
  Lightbulb,
  CheckCircle2,
  Circle,
  Atom,
  FlaskConical,
  Calculator,
  Leaf
} from "lucide-react"
import { Card } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"

const subjectsData: Record<string, {
  name: string
  nameEn: string
  icon: typeof FlaskConical
  description: string
  color: string
  bgColor: string
  iconBg: string
  // Theme colors
  theme: {
    primary: string // Main accent color
    secondary: string // Secondary color
    gradient: string // Background gradient for main area
    progressBg: string // Progress bar background
    progressFill: string // Progress bar fill color
    badgeActive: string // Active chapter badge
    badgeLocked: string // Locked chapter badge
    buttonBg: string // Button background
    buttonHover: string // Button hover
    cardBg: string // Card background
    accentText: string // Accent text color
    bgImage: string // Background image path
  }
  chapters: { id: number; title: string; progress: number; locked: boolean }[]
}> = {
  chemistry: {
    name: "เคมี",
    nameEn: "Chemistry",
    icon: FlaskConical,
    description: "เรียนรู้การเปลี่ยนแปลงของสารและปฏิกิริยาในโลกของเรา",
    color: "text-cyan-600",
    bgColor: "bg-gradient-to-br from-cyan-50 to-blue-50",
    iconBg: "bg-cyan-100",
    theme: {
      primary: "cyan",
      secondary: "blue",
      gradient: "from-slate-900 via-cyan-900 to-slate-900",
      progressBg: "bg-white/20",
      progressFill: "bg-cyan-500",
      badgeActive: "bg-cyan-500",
      badgeLocked: "bg-slate-600",
      buttonBg: "bg-cyan-500",
      buttonHover: "hover:bg-cyan-600",
      cardBg: "bg-white/10",
      accentText: "text-cyan-400",
      bgImage: "/images/bg-chemistry.webp"
    },
    chapters: [
      { id: 1, title: "ความปลอดภัยในห้องปฏิบัติการ", progress: 100, locked: false },
      { id: 2, title: "อะตอมและโครงสร้างอะตอม", progress: 86, locked: false },
      { id: 3, title: "ตารางธาตุและสมบัติของธาตุ", progress: 72, locked: false },
      { id: 4, title: "พันธะเคมี", progress: 45, locked: false },
      { id: 5, title: "สมการเคมีและการดุลสมการ", progress: 60, locked: false },
      { id: 6, title: "ปริมาณสัมพันธ์ของสาร", progress: 0, locked: true },
      { id: 7, title: "สารละลาย", progress: 0, locked: true },
      { id: 8, title: "กรด-เบส", progress: 0, locked: true },
      { id: 9, title: "การประยุกต์ใช้เคมี", progress: 0, locked: true },
    ]
  },
  physics: {
    name: "ฟิสิกส์",
    nameEn: "Physics",
    icon: Atom,
    description: "เรียนรู้เกี่ยวกับกฎของธรรมชาติ การเคลื่อนที่ พลังงาน และแรงต่างๆ",
    color: "text-blue-600",
    bgColor: "bg-gradient-to-br from-blue-50 to-indigo-50",
    iconBg: "bg-blue-100",
    theme: {
      primary: "blue",
      secondary: "indigo",
      gradient: "from-slate-900 via-blue-900 to-indigo-900",
      progressBg: "bg-white/20",
      progressFill: "bg-blue-500",
      badgeActive: "bg-blue-500",
      badgeLocked: "bg-slate-600",
      buttonBg: "bg-blue-500",
      buttonHover: "hover:bg-blue-600",
      cardBg: "bg-white/10",
      accentText: "text-blue-400",
      bgImage: "/images/bg-physics.webp"
    },
    chapters: [
      { id: 1, title: "การเคลื่อนที่แนวตรง", progress: 80, locked: false },
      { id: 2, title: "แรงและกฎการเคลื่อนที่", progress: 65, locked: false },
      { id: 3, title: "งานและพลังงาน", progress: 40, locked: false },
      { id: 4, title: "โมเมนตัมและการชน", progress: 0, locked: true },
      { id: 5, title: "การเคลื่อนที่แบบหมุน", progress: 0, locked: true },
    ]
  },
  math: {
    name: "คณิตศาสตร์",
    nameEn: "Mathematics", 
    icon: Calculator,
    description: "พัฒนาทักษะการคิดวิเคราะห์และการแก้ปัญหาด้วยคณิตศาสตร์",
    color: "text-orange-600",
    bgColor: "bg-gradient-to-br from-orange-50 to-yellow-50",
    iconBg: "bg-orange-100",
    theme: {
      primary: "orange",
      secondary: "red",
      gradient: "from-slate-900 via-orange-900 to-red-900",
      progressBg: "bg-white/20",
      progressFill: "bg-orange-500",
      badgeActive: "bg-orange-500",
      badgeLocked: "bg-slate-600",
      buttonBg: "bg-orange-500",
      buttonHover: "hover:bg-orange-600",
      cardBg: "bg-white/10",
      accentText: "text-orange-400",
      bgImage: "/images/bg-math.webp"
    },
    chapters: [
      { id: 1, title: "เซตและการดำเนินการ", progress: 100, locked: false },
      { id: 2, title: "ตรรกศาสตร์", progress: 75, locked: false },
      { id: 3, title: "ความสัมพันธ์และฟังก์ชัน", progress: 50, locked: false },
      { id: 4, title: "ลำดับและอนุกรม", progress: 20, locked: false },
      { id: 5, title: "แคลคูลัสเบื้องต้น", progress: 0, locked: true },
    ]
  },
  biology: {
    name: "ชีววิทยา",
    nameEn: "Biology",
    icon: Leaf,
    description: "เรียนรู้สิ่งมีชีวิต ระบบนิเวศ และกระบวนการทางชีวภาพ",
    color: "text-green-600",
    bgColor: "bg-gradient-to-br from-green-50 to-emerald-50",
    iconBg: "bg-green-100",
    theme: {
      primary: "green",
      secondary: "emerald",
      gradient: "from-slate-900 via-green-900 to-emerald-900",
      progressBg: "bg-white/20",
      progressFill: "bg-green-500",
      badgeActive: "bg-green-500",
      badgeLocked: "bg-slate-600",
      buttonBg: "bg-green-500",
      buttonHover: "hover:bg-green-600",
      cardBg: "bg-white/10",
      accentText: "text-green-400",
      bgImage: "/images/bg-biology.webp"
    },
    chapters: [
      { id: 1, title: "เซลล์และโครงสร้างเซลล์", progress: 90, locked: false },
      { id: 2, title: "การแบ่งเซลล์", progress: 70, locked: false },
      { id: 3, title: "พันธุศาสตร์", progress: 55, locked: false },
      { id: 4, title: "วิวัฒนาการ", progress: 30, locked: false },
      { id: 5, title: "ระบบนิเวศ", progress: 0, locked: true },
    ]
  }
}

const allSubjects = Object.entries(subjectsData).map(([slug, data]) => ({
  slug,
  ...data
}))

export default function RoadmapPage({ params }: { params: Promise<{ subject: string }> }) {
  const { subject } = use(params)
  const [showSubjectDropdown, setShowSubjectDropdown] = useState(false)
  
  const subjectData = subjectsData[subject] || subjectsData.chemistry
  const SubjectIcon = subjectData.icon
  
  const completedChapters = subjectData.chapters.filter(c => c.progress === 100).length
  const totalChapters = subjectData.chapters.length
  const totalProgress = Math.round(subjectData.chapters.reduce((acc, c) => acc + c.progress, 0) / totalChapters)
  const completedPoints = subjectData.chapters.reduce((acc, c) => acc + Math.floor(c.progress / 10), 0)
  const needsWork = subjectData.chapters.filter(c => c.progress > 0 && c.progress < 100).length * 4

  const theme = subjectData.theme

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
        <div className="absolute inset-0 bg-black/40" />
      </div>
      {/* Header */}
      <header className="sticky top-0 z-50 bg-black/60 backdrop-blur-md border-b border-white/10 relative">
        <div className="flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-4">
            <Link 
              href="/subjects"
              className="flex items-center gap-2 px-3 py-1.5 bg-white/10 rounded-full text-sm hover:bg-white/20 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              ย้อนกลับ
            </Link>
            <div>
              <h1 className="text-lg font-bold flex items-center gap-2">
                Road Map
                <span className="text-xl">🧪</span>
              </h1>
              <p className="text-xs text-white/60">เส้นทางสู่ความเข้าใจที่แท้จริง!</p>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            {/* Stats */}
            <div className="hidden md:flex items-center gap-4">
              <div className="flex items-center gap-1.5 px-3 py-1 bg-white/10 rounded-full">
                <Flame className="w-4 h-4 text-orange-400" />
                <span className="text-sm font-medium">7</span>
                <span className="text-xs text-white/60">สตรีค</span>
              </div>
              <div className="flex items-center gap-1.5 px-3 py-1 bg-white/10 rounded-full">
                <Diamond className="w-4 h-4 text-purple-400" />
                <span className="text-sm font-medium">120</span>
                <span className="text-xs text-white/60">เพชร</span>
              </div>
              <div className="flex items-center gap-1.5 px-3 py-1 bg-white/10 rounded-full">
                <Coins className="w-4 h-4 text-yellow-400" />
                <span className="text-sm font-medium">1,250</span>
                <span className="text-xs text-white/60">XP</span>
              </div>
            </div>
            
            <button className="p-2 bg-white/10 rounded-full hover:bg-white/20 transition-colors relative">
              <Bell className="w-5 h-5" />
              <span className="absolute top-0 right-0 w-2 h-2 bg-red-500 rounded-full" />
            </button>
            
            {/* Subject Dropdown */}
            <div className="relative">
              <button 
                onClick={() => setShowSubjectDropdown(!showSubjectDropdown)}
                className={`flex items-center gap-2 px-4 py-2 ${subjectData.iconBg} rounded-xl text-slate-800 font-medium hover:opacity-90 transition-opacity`}
              >
                <SubjectIcon className={`w-5 h-5 ${subjectData.color}`} />
                <span>{subjectData.name} {subjectData.nameEn}</span>
                <ChevronDown className={`w-4 h-4 transition-transform ${showSubjectDropdown ? 'rotate-180' : ''}`} />
              </button>
              
              {showSubjectDropdown && (
                <div className="absolute top-full right-0 mt-2 w-56 bg-white rounded-xl shadow-xl border border-gray-100 overflow-hidden z-50">
                  {allSubjects.map((s) => (
                    <Link
                      key={s.slug}
                      href={`/roadmap/${s.slug}`}
                      onClick={() => setShowSubjectDropdown(false)}
                      className={`flex items-center gap-3 px-4 py-3 hover:bg-gray-50 transition-colors ${subject === s.slug ? 'bg-gray-50' : ''}`}
                    >
                      <div className={`w-8 h-8 ${s.iconBg} rounded-lg flex items-center justify-center`}>
                        <s.icon className={`w-4 h-4 ${s.color}`} />
                      </div>
                      <div>
                        <p className="font-medium text-gray-800">{s.name}</p>
                        <p className="text-xs text-gray-500">{s.nameEn}</p>
                      </div>
                      {subject === s.slug && (
                        <Check className="w-4 h-4 text-green-500 ml-auto" />
                      )}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      <div className="flex flex-col lg:flex-row gap-4 p-4 relative z-10">
        {/* Left Sidebar - Subject Info */}
        <aside className="lg:w-72 shrink-0">
          <Card className={`${subjectData.bgColor} border-0 p-4 text-slate-800`}>
            <div className="flex items-center gap-3 mb-3">
              <div className={`w-12 h-12 ${subjectData.iconBg} rounded-xl flex items-center justify-center`}>
                <SubjectIcon className={`w-6 h-6 ${subjectData.color}`} />
              </div>
              <div>
                <h2 className="font-bold text-lg">{subjectData.name}</h2>
                <p className="text-sm text-slate-600">{subjectData.nameEn}</p>
              </div>
            </div>
            <p className="text-sm text-slate-600 mb-4">{subjectData.description}</p>
            
            {/* Progress Circle */}
            <div className="flex items-center gap-4 mb-4">
              <div className="relative w-20 h-20">
                <svg className="w-full h-full -rotate-90">
                  <circle cx="40" cy="40" r="35" fill="none" stroke="#e2e8f0" strokeWidth="6" />
                  <circle 
                    cx="40" cy="40" r="35" fill="none" 
                    stroke={theme.primary === 'cyan' ? '#06b6d4' : theme.primary === 'blue' ? '#3b82f6' : theme.primary === 'orange' ? '#f97316' : '#22c55e'}
                    strokeWidth="6" 
                    strokeLinecap="round"
                    strokeDasharray={`${totalProgress * 2.2} 220`}
                  />
                </svg>
                <span className="absolute inset-0 flex items-center justify-center font-bold text-lg">{totalProgress}%</span>
              </div>
              <div className="text-sm space-y-1">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-green-500" />
                  <span>บทที่เรียนแล้ว</span>
                  <span className="font-bold">{completedChapters}/{totalChapters} บท</span>
                </div>
                <div className="flex items-center gap-2">
                  <Circle className="w-4 h-4 text-blue-500" />
                  <span>จุดที่ผ่านจริง</span>
                  <span className="font-bold">{completedPoints} จุด</span>
                </div>
                <div className="flex items-center gap-2">
                  <Circle className="w-4 h-4 text-orange-500" />
                  <span>จุดที่ต้องพัฒนา</span>
                  <span className="font-bold">{needsWork} จุด</span>
                </div>
              </div>
            </div>
            
            <button className={`w-full py-2.5 ${theme.buttonBg} ${theme.buttonHover} text-white rounded-xl font-medium transition-colors`}>
              ดูสรุปทั้งหมด
            </button>
          </Card>
        </aside>

        {/* Main Content - Road Map */}
        <main className="flex-1 min-w-0 space-y-3">
          {/* Subject Selector */}
          <div className="flex items-center gap-3 mb-4">
            <div className={`flex items-center gap-2 px-4 py-2 ${subjectData.iconBg} rounded-xl`}>
              <SubjectIcon className={`w-5 h-5 ${subjectData.color}`} />
              <span className="font-bold text-slate-800">{subjectData.name}</span>
              <span className="text-sm text-slate-600">{subjectData.nameEn}</span>
            </div>
            <ChevronDown className="w-5 h-5 text-white/60" />
          </div>

          {/* Chapter List - Horizontal Cards */}
          <div className="space-y-3">
            {subjectData.chapters.map((chapter) => {
              const lessonsDone = Math.floor(chapter.progress / 5)
              const totalLessons = 20
              
              return (
                <Link 
                  key={chapter.id}
                  href={chapter.locked ? '#' : `/subjects/${subject}/${chapter.id}`}
                  className={chapter.locked ? 'cursor-not-allowed' : 'block'}
                >
                  <Card className={`relative overflow-hidden ${chapter.locked ? 'bg-slate-800/40 opacity-60' : 'bg-white/10 backdrop-blur-sm hover:bg-white/15'} border-0 transition-all`}>
                    <div className="flex items-center gap-4 p-4">
                      {/* Chapter Number Badge */}
                      <div className={`w-14 h-14 ${chapter.progress === 100 ? 'bg-green-500' : chapter.locked ? 'bg-slate-600/80' : theme.badgeActive} rounded-full flex items-center justify-center font-bold text-white text-xl shadow-lg shrink-0`}>
                        {chapter.id}
                      </div>
                      
                      {/* Island Image Placeholder */}
                      <div className="w-20 h-16 bg-gradient-to-br from-white/10 to-white/5 rounded-xl flex items-center justify-center shrink-0 overflow-hidden">
                        <SubjectIcon className={`w-8 h-8 ${theme.accentText} opacity-50`} />
                      </div>
                      
                      {/* Chapter Info */}
                      <div className="flex-1 min-w-0">
                        <h3 className="font-bold text-white text-lg">
                          บทที่ {chapter.id} {chapter.title}
                        </h3>
                        <p className="text-sm text-white/60 line-clamp-1">
                          {chapter.locked 
                            ? "ปลดล็อกเมื่อเรียนบทก่อนหน้าครบ 100%"
                            : `เรียนรู้เนื้อหาและฝึกทำแบบฝึกหัด`
                          }
                        </p>
                      </div>
                      
                      {/* Progress Section */}
                      <div className="flex items-center gap-4 shrink-0">
                        {chapter.locked ? (
                          <div className="flex items-center gap-2 text-white/50">
                            <Lock className="w-5 h-5" />
                            <span className="text-sm">ปลดล็อกเมื่อเรียน<br/>บทที่ {chapter.id - 1} ครบ 100%</span>
                          </div>
                        ) : (
                          <div className="text-right">
                            <div className="flex items-center gap-2 text-sm text-white/80 mb-1">
                              <CheckCircle2 className="w-4 h-4 text-green-400" />
                              <span>เรียนแล้ว</span>
                            </div>
                            <p className="text-sm text-white/60 mb-2">{lessonsDone} / {totalLessons} บท</p>
                            <div className="flex items-center gap-2 w-32">
                              <Progress value={chapter.progress} className={`h-2 flex-1 ${theme.progressBg}`} />
                              <span className={`text-sm font-bold ${chapter.progress === 100 ? 'text-green-400' : theme.accentText}`}>
                                {chapter.progress}%
                              </span>
                            </div>
                          </div>
                        )}
                        
                        {/* Arrow Button */}
                        <div className={`w-12 h-12 ${chapter.locked ? 'bg-slate-600/50' : theme.badgeActive} rounded-full flex items-center justify-center`}>
                          {chapter.locked ? (
                            <Lock className="w-5 h-5 text-white/50" />
                          ) : (
                            <ChevronDown className="w-6 h-6 text-white -rotate-90" />
                          )}
                        </div>
                      </div>
                    </div>
                  </Card>
                </Link>
              )
            })}
          </div>
          
          {/* More chapters indicator */}
          <div className="flex items-center justify-center gap-2 text-white/60 py-4">
            <span className="text-sm">ยังมีอีก {subjectData.chapters.filter(c => c.locked).length} บทรอให้คุณค้นหา</span>
            <ChevronDown className="w-4 h-4" />
          </div>
        </main>

        {/* Right Sidebar */}
        <aside className="lg:w-80 shrink-0 space-y-4">
          {/* Mascot Speech */}
          <Card className="bg-white/10 border-0 p-4 relative">
            <div className="bg-white rounded-2xl p-3 text-slate-800 mb-2 relative">
              <p className="text-sm font-medium">
                เก่งมากเลย!<br/>
                คุณเข้าใจได้เยอะแล้ว!<br/>
                แค่ยังมีอีกนิดเดียว<br/>
                เราสู้ไปด้วยกันน้า~
              </p>
              <div className="absolute -bottom-2 right-8 w-4 h-4 bg-white transform rotate-45" />
            </div>
            <div className="flex justify-end">
              <div className="w-24 h-24 relative">
                <Image
                  src="/images/mascot.webp"
                  alt="มาสคอต"
                  fill
                  className="object-contain"
                />
              </div>
            </div>
          </Card>

          {/* Daily Goals */}
          <Card className="bg-white border-0 p-4 text-slate-800">
            <h3 className="font-bold mb-3 flex items-center gap-2">
              <CheckCircle2 className={`w-5 h-5 ${subjectData.color}`} />
              เป้าหมายวันนี้
            </h3>
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-green-500" />
                <span className="text-sm line-through text-slate-400">เรียนเนื้อหาให้เข้าใจ</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-green-500" />
                <span className="text-sm line-through text-slate-400">ทำแบบฝึกหัด 3 ข้อ</span>
              </div>
              <div className="flex items-center gap-2">
                <Circle className="w-4 h-4 text-slate-300" />
                <span className="text-sm">สรุปประเด็นสำคัญ</span>
              </div>
            </div>
            <div className="flex items-center justify-between mt-3 pt-3 border-t">
              <span className="text-sm text-slate-500">ความคืบหน้า</span>
              <span className={`text-2xl font-bold ${subjectData.color}`}>2/3</span>
            </div>
          </Card>

          {/* Daily Quests */}
          <Card className="bg-white border-0 p-4 text-slate-800">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-bold flex items-center gap-2">
                <Clock className={`w-5 h-5 ${subjectData.color}`} />
                ภารกิจประจำวัน
              </h3>
              <span className="text-xs text-slate-500">รีเฟรชใน 07:12:33</span>
            </div>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-green-500" />
                  <span className="text-sm">เรียนบทเรียน 1 บท</span>
                </div>
                <div className="flex items-center gap-1 text-xs">
                  <span className="text-green-500">1/1</span>
                  <Diamond className="w-3 h-3 text-purple-400" />
                  <span>20</span>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-green-500" />
                  <span className="text-sm">ทำแบบฝึกหัด 5 ข้อ</span>
                </div>
                <div className="flex items-center gap-1 text-xs">
                  <span className="text-green-500">3/5</span>
                  <Diamond className="w-3 h-3 text-purple-400" />
                  <span>25</span>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Circle className="w-4 h-4 text-slate-300" />
                  <span className="text-sm">เก็บจุดความเข้าใจ 3 จุด</span>
                </div>
                <div className="flex items-center gap-1 text-xs">
                  <span>2/3</span>
                  <Diamond className="w-3 h-3 text-purple-400" />
                  <span>15</span>
                </div>
              </div>
            </div>
          </Card>

          {/* Tips */}
          <Card className="bg-gradient-to-br from-yellow-50 to-orange-50 border-0 p-4 text-slate-800">
            <h3 className="font-bold mb-2 flex items-center gap-2">
              <Lightbulb className="w-5 h-5 text-yellow-500" />
              Tips จากน้องจีเนียส
            </h3>
            <p className="text-sm text-slate-600 mb-3">
              ลองดูวิดีโอสรุปก่อนเรียน<br/>
              จะช่วยให้เข้าใจเนื้อหาง่ายขึ้น!
            </p>
            <button className="flex items-center gap-2 px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-xl text-sm font-medium transition-colors">
              <Play className="w-4 h-4" />
              ดูวิดีโอแนะนำ
            </button>
          </Card>
        </aside>
      </div>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-slate-900/95 backdrop-blur-md border-t border-white/10 px-4 py-2 z-40">
        <div className="flex items-center justify-around max-w-4xl mx-auto">
          <Link href="/" className="flex flex-col items-center gap-1 px-3 py-1 text-white/60 hover:text-white transition-colors">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" /></svg>
            <span className="text-xs">หน้าหลัก</span>
          </Link>
          <Link href={`/roadmap/${subject}`} className="flex flex-col items-center gap-1 px-3 py-1 text-cyan-400">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" /></svg>
            <span className="text-xs font-medium">Road Map</span>
          </Link>
          <Link href={`/learn/${subject}/1/1`} className="flex flex-col items-center gap-1 px-3 py-1 text-white/60 hover:text-white transition-colors">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" /></svg>
            <span className="text-xs">ห้องเรียน</span>
          </Link>
          <button className="flex flex-col items-center gap-1 px-3 py-1 text-white/60 hover:text-white transition-colors">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>
            <span className="text-xs">แบบฝึกหัด</span>
          </button>
          <button className="flex flex-col items-center gap-1 px-3 py-1 text-white/60 hover:text-white transition-colors">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>
            <span className="text-xs">สถิติ</span>
          </button>
        </div>
      </nav>
      
      {/* Bottom padding for nav */}
      <div className="h-16" />
    </div>
  )
}
