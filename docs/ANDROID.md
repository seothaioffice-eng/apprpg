# แอป Android: ทดสอบและส่งขึ้น Google Play

แอป Android สร้างด้วย **Capacitor 9** โดยนำไฟล์เว็บใน `dist/` ไปใส่ในแอป (โฟลเดอร์ `android/`)
ค่าปัจจุบัน: `applicationId = com.jotdee.app`, `minSdk 26`, `targetSdk 37` (Google Play กำหนดขั้นต่ำ API 36 สำหรับแอปใหม่และอัปเดตตั้งแต่ 31 ส.ค. 2026)

## เครื่องมือที่ต้องมี

- Node.js 24+
- [Android Studio](https://developer.android.com/studio) รุ่นล่าสุด (มี Android SDK และ JDK 21 มาด้วย)

## 1. ทดสอบบนมือถือ Android

```bash
npm install
npm run cap:sync      # build เว็บ + คัดลอกเข้าแอป Android (ทำทุกครั้งที่แก้โค้ดเว็บ)
npm run cap:open      # เปิดโปรเจกต์ใน Android Studio
```

บนมือถือ: **ตั้งค่า > เกี่ยวกับโทรศัพท์** แตะ “หมายเลขบิลด์” 7 ครั้ง → เปิด **ตัวเลือกสำหรับนักพัฒนา > การแก้ไขข้อบกพร่อง USB** → ต่อสาย USB → ใน Android Studio เลือกเครื่องแล้วกด ▶ Run

ทางลัด: `npx cap run android` (เลือกเครื่องจาก command line)
ไม่มีสาย? ดาวน์โหลดไฟล์ `jotdee-debug-apk` จากหน้า **Actions** ของ GitHub (CI build ให้ทุกครั้งที่ push) แล้วติดตั้งบนมือถือ

**รายการที่ควรทดสอบ:** เข้าสู่ระบบด้วย OTP, เพิ่ม/แก้/ลบรายการ, เลื่อนเดือน, ปิดเน็ตแล้วดูข้อความผิดพลาดและปุ่มลองใหม่, ปุ่มย้อนกลับของ Android, จอเล็ก/จอใหญ่/แท็บเล็ต, ขยายขนาดตัวอักษรของระบบ, ลบบัญชี

## 2. สร้างกุญแจเซ็นแอป (ทำครั้งเดียว เก็บให้ดี)

```bash
keytool -genkey -v -keystore android/upload-keystore.jks -keyalg RSA -keysize 2048 -validity 10000 -alias upload
cp android/keystore.properties.example android/keystore.properties   # แล้วใส่รหัสผ่านจริง
```

ไฟล์ `.jks` และ `keystore.properties` ถูก git ignore ไว้ **ห้าม commit** และให้สำรองไว้ในที่ปลอดภัย (ใช้ Play App Signing ดังนั้นถ้าทำ upload key หายยังขอรีเซ็ตได้)

## 3. สร้างไฟล์ AAB สำหรับส่ง Google Play

1. เพิ่มเลขเวอร์ชันใน `android/app/build.gradle`: `versionCode` (+1 ทุกครั้งที่ส่ง) และ `versionName` (เช่น "1.0.1")
2. สร้างไฟล์:

```bash
npm run cap:sync
cd android && ./gradlew bundleRelease
```

ได้ไฟล์ที่ `android/app/build/outputs/bundle/release/app-release.aab`
(หรือใน Android Studio: **Build > Generate Signed App Bundle**)

## 4. อัปโหลดขึ้น Google Play

1. [Play Console](https://play.google.com/console) > **Create app** ตั้งชื่อ “จดดี” ภาษาเริ่มต้น ไทย ประเภท App, ฟรี
2. เปิดใช้ **Play App Signing** (ค่าเริ่มต้น)
3. กรอก **App content** ให้ครบ:
   - Privacy policy: `https://<โดเมนของคุณ>/privacy`
   - **Data safety**: เก็บ “Email address” และ “Other financial info (รายการรายรับรายจ่าย)” เพื่อ App functionality / Account management, เข้ารหัสระหว่างส่ง, ผู้ใช้ขอลบได้, ไม่แชร์กับบุคคลที่สาม
   - **Account deletion URL**: `https://<โดเมนของคุณ>/delete-account`
   - Ads: ไม่มีโฆษณา, Target audience: 18+, Content rating: กรอกแบบสอบถาม
   - Financial features declaration: เลือกว่าแอปไม่ได้ให้บริการทางการเงิน (เป็นแอปจดบันทึก)
   - App access: แอปต้องเข้าสู่ระบบด้วย OTP ทางอีเมล ให้อธิบายวิธีเข้าใช้สำหรับผู้ตรวจ (เช่น เตรียมบัญชีทดสอบที่ตั้งค่าให้รับรหัสได้)
4. **Testing > Closed testing**: อัปโหลด AAB, เพิ่มผู้ทดสอบ
   - บัญชีนักพัฒนาแบบ **บุคคล** ที่สร้างหลัง 13 พ.ย. 2023 ต้องทดสอบแบบปิดกับผู้ทดสอบ **อย่างน้อย 12 คน ต่อเนื่อง 14 วัน** ก่อนขอเผยแพร่จริง
5. **Production**: ขอสิทธิ์เผยแพร่ (Apply for production) → สร้าง release → ส่งตรวจ

## เอกสารทางการที่ควรอ่าน (ตรวจล่าสุด 17 ธ.ค. 2026)

- Target API: https://support.google.com/googleplay/android-developer/answer/11926878
- ทดสอบสำหรับบัญชีบุคคลใหม่: https://support.google.com/googleplay/android-developer/answer/14151465
- การลบบัญชี: https://support.google.com/googleplay/android-developer/answer/13327111
- Data safety: https://support.google.com/googleplay/android-developer/answer/10787469
- การยืนยันตัวตนนักพัฒนา Android: https://developer.android.com/developer-verification
- Capacitor Android: https://capacitorjs.com/docs/android

ข้อกำหนดของ Google Play เปลี่ยนบ่อย ตรวจลิงก์ข้างต้นอีกครั้งก่อนส่งแอป
