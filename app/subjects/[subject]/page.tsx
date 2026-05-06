"use client"

import { use } from "react"
import Link from "next/link"
import { ChevronRight, ChevronLeft, BookOpen, CheckCircle2 } from "lucide-react"
import { Sidebar } from "@/components/dashboard/sidebar"
import { Card } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"

const subjectNames: Record<string, string> = {
  physics: "ฟิสิกส์",
  chemistry: "เคมี",
  math: "คณิตศาสตร์",
  biology: "ชีวะ"
}

const chaptersData: Record<string, { id: string; name: string; lessons: number; completed: number }[]> = {
  physics: [
    { id: "mechanics", name: "กลศาสตร์", lessons: 8, completed: 6 },
    { id: "waves", name: "คลื่น", lessons: 6, completed: 4 },
    { id: "electricity", name: "ไฟฟ้า", lessons: 10, completed: 3 },
    { id: "magnetism", name: "แม่เหล็ก", lessons: 5, completed: 0 },
    { id: "optics", name: "แสง", lessons: 7, completed: 0 },
  ],
  chemistry: [
    { id: "atomic", name: "โครงสร้างอะตอม", lessons: 6, completed: 4 },
    { id: "bonding", name: "พันธะเคมี", lessons: 8, completed: 2 },
    { id: "reactions", name: "ปฏิกิริยาเคมี", lessons: 10, completed: 0 },
    { id: "organic", name: "เคมีอินทรีย์", lessons: 12, completed: 0 },
  ],
  math: [
    { id: "algebra", name: "พีชคณิต", lessons: 10, completed: 8 },
    { id: "calculus", name: "แคลคูลัส", lessons: 12, completed: 5 },
    { id: "geometry", name: "เรขาคณิต", lessons: 8, completed: 6 },
    { id: "statistics", name: "สถิติ", lessons: 6, completed: 0 },
  ],
  biology: [
    { id: "cells", name: "เซลล์", lessons: 8, completed: 7 },
    { id: "genetics", name: "พันธุศาสตร์", lessons: 10, completed: 6 },
    { id: "ecology", name: "นิเวศวิทยา", lessons: 6, completed: 5 },
    { id: "evolution", name: "วิวัฒนาการ", lessons: 5, completed: 0 },
  ]
}

export default function ChapterPage({ params }: { params: Promise<{ subject: string }> }) {
  const { subject } = use(params)
  const subjectName = subjectNames[subject] || subject
  const chapters = chaptersData[subject] || []

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar />
      
      <main className="flex-1 p-6 lg:p-8 lg:ml-72">
        <div className="max-w-3xl mx-auto">
          {/* Breadcrumb */}
          <div className="flex items-center gap-2 text-sm text-muted-foreground mb-6">
            <Link href="/subjects" className="hover:text-primary flex items-center gap-1">
              <ChevronLeft className="w-4 h-4" />
              กลับ
            </Link>
            <span>/</span>
            <span className="text-foreground font-medium">{subjectName}</span>
          </div>

          <h1 className="text-2xl font-bold text-foreground mb-2">บทเรียน {subjectName}</h1>
          <p className="text-muted-foreground mb-8">เลือกบทที่โบ๊ทอยากสอนน้อง</p>
          
          <div className="space-y-4">
            {chapters.map((chapter, index) => {
              const progress = chapter.lessons > 0 ? (chapter.completed / chapter.lessons) * 100 : 0
              const isCompleted = chapter.completed === chapter.lessons
              
              return (
                <Link key={chapter.id} href={`/subjects/${subject}/${chapter.id}`}>
                  <Card className="p-5 bg-card border border-border/50 rounded-2xl hover:shadow-lg transition-all hover:border-primary/30 group">
                    <div className="flex items-center gap-4">
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${isCompleted ? 'bg-green-100' : 'bg-green-50'}`}>
                        {isCompleted ? (
                          <CheckCircle2 className="w-6 h-6 text-green-600" />
                        ) : (
                          <span className="text-lg font-bold text-green-600">{index + 1}</span>
                        )}
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors">
                          บทที่ {index + 1}: {chapter.name}
                        </h3>
                        <div className="flex items-center gap-2 mt-1">
                          <BookOpen className="w-4 h-4 text-muted-foreground" />
                          <span className="text-sm text-muted-foreground">
                            {chapter.completed}/{chapter.lessons} บทย่อย
                          </span>
                        </div>
                        <Progress value={progress} className="h-1.5 mt-2 bg-muted" />
                      </div>
                      
                      <ChevronRight className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors shrink-0" />
                    </div>
                  </Card>
                </Link>
              )
            })}
          </div>
        </div>
      </main>
    </div>
  )
}
