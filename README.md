# MedRound — Internal Medicine Case & Rounding Dashboard

Dashboard จดเคสเมด, ประวัติเต็มแรกเข้า (CC/PI/PE), ไส้ราวด์รายวัน (SOAP, V/S, I/O, ATB Day Tracker, Labs Trend, To-do) และส่งเวรร่วมกับเพื่อนร่วมสายแบบ Real-time ในสไตล์ **Clinical Neo-Brutalism**

## วิธีเริ่มต้นใช้งานบนเครื่อง (Local / Demo Mode)

```bash
npm install
npm run dev
```

เปิดเบราว์เซอร์ไปที่ `http://localhost:3000` แล้วกด **"เข้า DEMO WARD →"** เพื่อทดลองใช้งานได้ทันทีโดยไม่ต้องตั้งค่าฐานข้อมูล

## วิธีเปิดใช้งาน Cloud Sync แบบ Real-time (Supabase)

1. สร้างโปรเจกต์ฟรีที่ [Supabase](https://supabase.com)
2. เปิด **SQL Editor** แล้วรันสคริปต์ในไฟล์ `supabase/schema.sql`
3. คัดลอก `.env.example` เป็น `.env.local` แล้วกรอก:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=your-project-url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
   ```
4. รีสตาร์ท `npm run dev` (หรือ Deploy ขึ้น Vercel พร้อมใส่ Env Vars เดียวกัน)
5. สร้างห้องสายด้วย **Room Code + PIN** แล้วส่งลิงก์เชิญให้เพื่อนร่วมสายเข้าห้องเดียวกันได้ทันที
