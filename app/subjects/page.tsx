import Link from "next/link"
import { ArrowLeft, Atom, FlaskConical, Calculator, Leaf, ChevronRight, GraduationCap, Sparkles } from "lucide-react"
import { Card } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"

const subjects = [
  {
    icon: Atom,
    name: "ฟิสิกส์",
    description: "เรียนรู้เกี่ยวกับกฎของธรรมชาติ การเคลื่อนที่ พลังงาน และแรงต่างๆ",
    progress: 45,
    bgColor: "bg-blue-50",
    iconBg: "bg-blue-100",
    iconColor: "text-blue-500",
    progressColor: "bg-blue-500",
    slug: "physics"
  },
  {
    icon: FlaskConical,
    name: "เคมี",
    description: "ศึกษาโครงสร้างของสาร ปฏิกิริยาเคมี และการเปลี่ยนแปลงของสาร",
    progress: 28,
    bgColor: "bg-cyan-50",
    iconBg: "bg-cyan-100",
    iconColor: "text-cyan-600",
    progressColor: "bg-cyan-500",
    slug: "chemistry"
  },
  {
    icon: Calculator,
    name: "คณิตศาสตร์",
    description: "พัฒนาทักษะการคิดวิเคราะห์ และการแก้ปัญหาด้วยคณิตศาสตร์",
    progress: 35,
    bgColor: "bg-amber-50",
    iconBg: "bg-amber-100",
    iconColor: "text-amber-600",
    progressColor: "bg-amber-500",
    slug: "math"
  },
  {
    icon: Leaf,
    name: "ชีววิทยา",
    description: "เรียนรู้สิ่งมีชีวิต ระบบนิเวศ และกระบวนการทางชีวภาพ",
    progress: 22,
    bgColor: "bg-green-50",
    iconBg: "bg-green-100",
    iconColor: "text-green-600",
    progressColor: "bg-green-500",
    slug: "biology"
  }
]

export default function SubjectsPage() {
  const totalProgress = Math.round(subjects.reduce((acc, s) => acc + s.progress, 0) / subjects.length)

  return (
    <div className="h-screen bg-gradient-to-b from-green-50/30 to-white relative overflow-hidden flex flex-col">
      {/* Decorative leaves - top right */}
      <div className="absolute top-0 right-0 w-48 h-48 opacity-40 pointer-events-none">
        <svg viewBox="0 0 100 100" className="w-full h-full text-green-400">
          <path d="M70 5 Q90 15 85 35 Q80 55 60 55 Q70 35 70 5" fill="currentColor"/>
          <path d="M85 15 Q100 30 95 50 Q88 65 70 60 Q82 45 85 15" fill="currentColor" opacity="0.7"/>
          <path d="M95 5 Q105 15 100 30 Q93 42 80 40 Q88 28 95 5" fill="currentColor" opacity="0.5"/>
        </svg>
      </div>
      
      {/* Decorative leaves - bottom */}
      <div className="absolute bottom-0 left-0 right-0 h-24 opacity-20 pointer-events-none overflow-hidden">
        <svg viewBox="0 0 400 100" className="w-full h-full text-green-500" preserveAspectRatio="xMidYMax slice">
          <path d="M0 100 Q20 60 50 80 Q80 100 100 70 Q130 40 160 80 Q190 100 220 60 Q250 30 280 70 Q310 100 340 80 Q370 60 400 100 Z" fill="currentColor"/>
        </svg>
      </div>

      {/* Back Button */}
      <div className="p-3 lg:p-4 shrink-0 relative z-10">
        <Link 
          href="/"
          className="inline-flex items-center gap-2 px-4 py-2 bg-white rounded-full shadow-sm hover:shadow-md transition-shadow text-green-600 font-medium text-sm"
        >
          <ArrowLeft className="w-4 h-4" />
          ย้อนกลับ
        </Link>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col px-4 lg:px-8 min-h-0 relative z-10">
        {/* Header - Compact */}
        <div className="text-center shrink-0 mb-1">
          <div className="inline-flex items-center justify-center w-8 h-8 bg-green-100 rounded-lg mb-0.5">
            <GraduationCap className="w-4 h-4 text-green-600" />
          </div>
          <h1 className="text-lg lg:text-2xl font-bold text-green-600">เลือกวิชาที่จะเรียน</h1>
          <p className="text-[10px] lg:text-xs text-muted-foreground">เลือกวิชาที่คุณต้องการพัฒนาและเริ่มเรียนรู้ไปด้วยกัน!</p>
        </div>

        {/* Overall Progress - Compact */}
        <div className="max-w-sm mx-auto mb-2 shrink-0 w-full">
          <Progress value={totalProgress} className="h-2.5 bg-gray-200" />
          <p className="text-center text-[10px] text-muted-foreground mt-0.5">
            ความคืบหน้าโดยรวม <span className="font-bold text-green-600">{totalProgress}%</span>
          </p>
        </div>

        {/* Content Area - Subject Cards - Larger */}
        <div className="flex-1 flex items-center justify-center min-h-0">
          <div className="grid grid-cols-2 gap-4 lg:gap-6 w-full max-w-3xl lg:max-w-4xl">
            {subjects.map((subject) => (
              <Link key={subject.slug} href={`/roadmap/${subject.slug}`}>
                <Card className={`p-5 lg:p-6 ${subject.bgColor} border-0 rounded-2xl lg:rounded-3xl hover:shadow-xl hover:scale-[1.02] transition-all cursor-pointer group h-full`}>
                  <div className="flex items-start gap-4">
                    <div className={`w-14 h-14 lg:w-20 lg:h-20 ${subject.iconBg} rounded-xl lg:rounded-2xl flex items-center justify-center shrink-0`}>
                      <subject.icon className={`w-7 h-7 lg:w-10 lg:h-10 ${subject.iconColor}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <h3 className="font-bold text-lg lg:text-2xl text-foreground">{subject.name}</h3>
                        <div className="w-8 h-8 lg:w-10 lg:h-10 rounded-full bg-white/60 flex items-center justify-center group-hover:bg-white transition-colors">
                          <ChevronRight className="w-5 h-5 lg:w-6 lg:h-6 text-green-600" />
                        </div>
                      </div>
                      <p className="text-xs lg:text-sm text-muted-foreground line-clamp-2 mb-3 lg:mb-4">{subject.description}</p>
                      <div className="flex items-center gap-2">
                        <Progress value={subject.progress} className="h-2.5 lg:h-3 flex-1 bg-white/60" />
                        <span className={`text-base lg:text-lg font-bold ${subject.iconColor}`}>{subject.progress}%</span>
                      </div>
                    </div>
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        </div>

        {/* Bottom Motivation - Compact */}
        <div className="py-2 text-center shrink-0">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/80 backdrop-blur-sm rounded-full shadow-sm border border-green-100">
            <Sparkles className="w-3 h-3 text-green-500" />
            <span className="text-[10px] lg:text-xs text-muted-foreground">
              ทุกการเรียนรู้ คือก้าวเล็ก ๆ ที่ทำให้เราเก่งขึ้นทุกวัน!
            </span>
            <Leaf className="w-3 h-3 text-green-500" />
          </div>
        </div>
      </div>
    </div>
  )
}
