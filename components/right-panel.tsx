import Image from "next/image"
import { Lightbulb, BookOpen, HelpCircle } from "lucide-react"
import { Card } from "@/components/ui/card"

interface RightPanelProps {
  lessonTitle: string
  chapterTitle: string
  subjectName: string
}

export function RightPanel({ lessonTitle, chapterTitle, subjectName }: RightPanelProps) {
  return (
    <div className="w-80 bg-gradient-to-b from-green-50 to-background border-l border-border/50 p-6 flex flex-col">
      {/* Mascot */}
      <div className="flex justify-center mb-6">
        <div className="relative w-48 h-48">
          <Image
            src="/images/mascot-cheering-bg.webp"
            alt="มาสคอต"
            fill
            className="object-contain"
          />
        </div>
      </div>
      
      {/* Current Lesson Info */}
      <Card className="p-4 bg-card border border-border/50 rounded-2xl mb-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
            <BookOpen className="w-5 h-5 text-primary" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground">{subjectName} - {chapterTitle}</p>
            <h3 className="font-semibold text-foreground mt-0.5">{lessonTitle}</h3>
          </div>
        </div>
      </Card>
      
      {/* Tips */}
      <Card className="p-4 bg-yellow-50 border border-yellow-200/50 rounded-2xl mb-4">
        <div className="flex items-start gap-3">
          <Lightbulb className="w-5 h-5 text-yellow-600 shrink-0 mt-0.5" />
          <div>
            <h4 className="font-medium text-yellow-800 text-sm">เคล็ดลับ</h4>
            <p className="text-xs text-yellow-700 mt-1">
              ลองอธิบายด้วยภาษาง่ายๆ เหมือนสอนเพื่อนที่ไม่เคยเรียนมาก่อน จะช่วยให้เข้าใจลึกซึ้งขึ้น
            </p>
          </div>
        </div>
      </Card>
      
      {/* Help */}
      <Card className="p-4 bg-card border border-border/50 rounded-2xl mt-auto">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center shrink-0">
            <HelpCircle className="w-5 h-5 text-blue-500" />
          </div>
          <div>
            <h4 className="font-medium text-foreground text-sm">ต้องการความช่วยเหลือ?</h4>
            <p className="text-xs text-muted-foreground">กดถามน้องได้เลย</p>
          </div>
        </div>
      </Card>
    </div>
  )
}
