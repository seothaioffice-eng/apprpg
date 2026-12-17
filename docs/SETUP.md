# ตั้งค่าเซิร์ฟเวอร์ (Supabase) และ deploy เว็บ

## 1. สร้างโปรเจกต์ Supabase

1. สมัครที่ https://supabase.com แล้วกด **New project** เลือก Region ใกล้ไทย เช่น **Southeast Asia (Singapore)**
2. ไปที่ **Project Settings > API** คัดลอก
   - `Project URL` → `VITE_SUPABASE_URL`
   - `Publishable key` (หรือ `anon` key ในโปรเจกต์รุ่นเก่า) → `VITE_SUPABASE_PUBLISHABLE_KEY`
3. คัดลอก `.env.example` เป็น `.env` แล้วใส่ค่าข้างต้น พร้อม `VITE_SUPPORT_EMAIL`

> ห้ามนำ `service_role` / secret key มาใส่ใน `.env` ของ frontend เด็ดขาด

## 2. สร้างตารางและ deploy Edge Function

ใช้ Supabase CLI ผ่าน npx (ไม่ต้องติดตั้งถาวร):

```bash
npx supabase login
npx supabase link --project-ref <PROJECT-REF>
npx supabase db push                                  # สร้างตาราง + RLS จาก supabase/migrations
npx supabase functions deploy delete-account          # ฟังก์ชันลบบัญชี
npx supabase secrets set ALLOWED_ORIGINS="https://your-domain.com,https://localhost,http://localhost:5173"
```

`ALLOWED_ORIGINS` คือโดเมนที่อนุญาตให้เรียกฟังก์ชันลบบัญชี ต้องมี `https://localhost` สำหรับแอป Android (Capacitor)
`SUPABASE_URL` และ `SUPABASE_SERVICE_ROLE_KEY` มีให้ใน Edge Function อัตโนมัติ ไม่ต้องตั้งเอง

## 3. ตั้งค่าอีเมลเข้าสู่ระบบ

1. **Authentication > Sign In / Providers > Email**: เปิด Email และตั้ง OTP length = 6
2. **Authentication > Emails > Templates > Magic Link**: เปลี่ยนเนื้อหาเป็นไฟล์ `supabase/templates/otp.html` (ต้องมี `{{ .Token }}` เพื่อให้ส่งรหัสตัวเลข)
3. **Authentication > Emails > SMTP Settings**: ตั้งค่า SMTP ของผู้ให้บริการส่งอีเมล (จำเป็นก่อนเปิดให้ผู้ใช้จริง เพราะอีเมลในตัวจำกัดจำนวน)
4. **Authentication > URL Configuration**: Site URL = โดเมนเว็บจริง

## 4. ทดสอบ backend

1. `npm run dev` → เข้าสู่ระบบด้วยอีเมลของคุณ → จดรายการ 2–3 รายการ
2. ตรวจ RLS: สมัครอีกอีเมลหนึ่งในหน้าต่างไม่ระบุตัวตน ต้องไม่เห็นรายการของบัญชีแรก
3. ไปที่ ตั้งค่า > ลบบัญชี → ใน Supabase **Authentication > Users** ผู้ใช้ต้องหายไป และตาราง `transactions` ต้องไม่มีแถวของผู้ใช้นั้น

## 5. Deploy เว็บ

เว็บจำเป็นต่อการเผยแพร่บน Play ด้วย เพราะต้องมี URL ของนโยบายความเป็นส่วนตัว (`/privacy`) และหน้าขอลบบัญชี (`/delete-account`)

ตัวอย่าง Vercel / Netlify / Cloudflare Pages:
- Build command: `npm run build`
- Output directory: `dist`
- Environment variables: ค่าเดียวกับใน `.env`
- ตั้ง rewrite ให้ทุกเส้นทางไปที่ `index.html` (SPA) เช่น Netlify: ไฟล์ `public/_redirects` ที่มี `/* /index.html 200`

## ใช้ Supabase บนเครื่อง (ไม่บังคับ)

ต้องมี Docker: `npx supabase start` แล้วใช้ URL/key ที่แสดงใน `.env` อีเมล OTP จะเปิดดูได้ที่ Inbucket (`http://localhost:54324`)
