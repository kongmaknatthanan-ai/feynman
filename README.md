# Feynman AI 🧠

แอปพลิเคชันการเรียนรู้อัจฉริยะด้วยปัญญาประดิษฐ์ สร้างขึ้นตามเทคนิค Feynman Method เพื่อช่วยให้การเรียนรู้ง่ายขึ้นและเข้าใจลึกซึ้งยิ่งขึ้น

## ✨ คุณสมบัติหลัก

- 🎯 **การเรียนรู้แบบโต้ตอบ** - พูดคุยกับ AI เพื่อเรียนรู้ในหัวข้อต่างๆ
- 📚 **วิชาหลัก 4 ด้าน** - คณิตศาสตร์, ฟิสิกส์, เคมี, ชีววิทยา
- 🗺️ **แผนที่การเรียนรู้** - ติดตามความคืบหน้าและวางแผนการเรียน
- 🎯 **จุดอ่อนส่วนตัว** - ระบุและพัฒนาจุดที่ต้องปรับปรุง
- 📊 **Dashboard สรุปผล** - แสดงสถิติและภารกิจประจำวัน

## 🚀 การติดตั้ง

1. **Clone repository**
   ```bash
   git clone https://github.com/kongmaknatthanan-ai/feynman.git
   cd feynman
   ```

2. **ติดตั้ง dependencies**
   ```bash
   pnpm install
   ```

3. **ตั้งค่า Environment Variables**
   ```bash
   cp .env.example .env.local
   ```
   
   แก้ไขไฟล์ `.env.local` และใส่ OpenAI API Key:
   ```
   OPENAI_API_KEY=sk-your-actual-key-here
   ```

4. **รันโปรเจค**
   ```bash
   pnpm run dev
   ```

5. เปิดเบราว์เซอร์ที่ [http://localhost:3000](http://localhost:3000)

## 🛠️ Tech Stack

- **Framework:** Next.js 16
- **Language:** TypeScript
- **Styling:** Tailwind CSS
- **UI Components:** Radix UI + shadcn/ui
- **AI Integration:** OpenAI API
- **Package Manager:** pnpm

## 📁 โครงสร้างโปรเจค

```
feynman/
├── app/                 # Next.js App Router
├── components/          # React Components
├── lib/                # Utility functions
├── hooks/              # Custom React hooks
├── public/             # Static assets
├── styles/             # Global styles
└── types/              # TypeScript type definitions
```

## 🎯 วิธีใช้งาน

1. **เลือกวิชาที่ต้องการเรียน** - เลือกระหว่าง คณิตศาสตร์, ฟิสิกส์, เคมี, ชีววิทยา
2. **เริ่มการสนทนา** - พิมพ์คำถามหรือเลือกบทเรียนที่สนใจ
3. **ติดตามความคืบหน้า** - ดู Dashboard สำหรับสถิติและภารกิจ
4. **ทบทวนจุดอ่อน** - ใช้ฟีเจอร์ Weak Point เพื่อพัฒนาทักษะ

## 🤝 การมีส่วนร่วม

ยินดีรับการมีส่วนร่วมครับ! สามารถ:

1. Fork โปรเจค
2. สร้าง feature branch (`git checkout -b feature/amazing-feature`)
3. Commit การเปลี่ยนแปลง (`git commit -m 'Add amazing feature'`)
4. Push ไป branch (`git push origin feature/amazing-feature`)
5. เปิด Pull Request

## 📝 License

MIT License - ดูรายละเอียดในไฟล์ [LICENSE](LICENSE)

## 🙏 ขอบคุณ

- OpenAI สำหรับ API ที่ทรงพลัง
- Next.js team สำหรับ framework ที่ยอดเยี่ยม
- Feynman Method สำหรับเทคนิคการเรียนรู้ที่มีประสิทธิภาพ

---

**สร้างด้วย ❤️ โดย [kongmaknatthanan-ai](https://github.com/kongmaknatthanan-ai)**
