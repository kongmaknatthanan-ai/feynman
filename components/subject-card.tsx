"use client"

import Link from "next/link"
import { ChevronRight } from "lucide-react"
import { Card } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import type { LucideIcon } from "lucide-react"

interface SubjectCardProps {
  icon: LucideIcon
  name: string
  progress: number
  bgColor: string
  iconColor: string
  progressColor: string
  slug: string
}

export function SubjectCard({
  icon: Icon,
  name,
  progress,
  bgColor,
  iconColor,
  progressColor,
  slug
}: SubjectCardProps) {
  return (
    <Card className="p-5 bg-card border border-border/50 rounded-2xl hover:shadow-lg transition-all cursor-pointer group hover:border-primary/30">
      <div className="flex flex-col items-center text-center">
        <div className={`w-16 h-16 rounded-2xl ${bgColor} flex items-center justify-center mb-3`}>
          <Icon className={`w-8 h-8 ${iconColor}`} />
        </div>
        <h3 className="font-semibold text-foreground mb-1">{name}</h3>
        <p className="text-xs text-muted-foreground mb-3">ความเข้าใจโดยรวม</p>
        <div className="w-full mb-1">
          <span className="text-2xl font-bold text-foreground">{progress}</span>
          <span className="text-muted-foreground text-sm">%</span>
        </div>
        <Progress 
          value={progress} 
          className="h-2 w-full bg-muted mb-4"
        />
        <Link 
          href={`/subjects/${slug}`}
          className="w-full py-2 px-4 bg-green-50 text-green-600 rounded-xl text-sm font-medium flex items-center justify-center gap-1 hover:bg-green-100 transition-colors"
        >
          ไปสอนน้องกันเลย <ChevronRight className="w-4 h-4" />
        </Link>
      </div>
    </Card>
  )
}
