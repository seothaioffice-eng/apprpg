import { Link } from 'react-router-dom';
import { SUPPORT_EMAIL } from '../lib/config';

/**
 * หน้าเว็บสาธารณะสำหรับขอลบบัญชี (Google Play กำหนดให้มีลิงก์นี้ในแบบฟอร์ม Data safety)
 * เปิดได้โดยไม่ต้องติดตั้งแอป
 */
export function DeleteAccountInfoPage() {
  const subject = encodeURIComponent('ขอลบบัญชีจดดี');
  return (
    <article className="mx-auto max-w-2xl space-y-4 px-5 py-8 text-slate-700">
      <h1 className="text-2xl font-bold text-slate-900">ขอลบบัญชีและข้อมูล “จดดี”</h1>

      <section className="card space-y-2">
        <h2 className="font-semibold text-slate-900">วิธีที่ 1: ลบเองทันที (แนะนำ)</h2>
        <ol className="list-decimal space-y-1 pl-5">
          <li>
            เข้าสู่ระบบที่ <Link to="/" className="text-teal-700 underline">แอปจดดี</Link> (บนเว็บหรือในแอป Android)
          </li>
          <li>ไปที่เมนู “ตั้งค่า”</li>
          <li>กด “ลบบัญชี” แล้วพิมพ์คำว่า “ลบบัญชี” เพื่อยืนยัน</li>
        </ol>
      </section>

      <section className="card space-y-2">
        <h2 className="font-semibold text-slate-900">วิธีที่ 2: ส่งคำขอทางอีเมล</h2>
        <p>
          ส่งอีเมลจากอีเมลที่ใช้สมัครมาที่{' '}
          <a href={`mailto:${SUPPORT_EMAIL}?subject=${subject}`} className="text-teal-700 underline">
            {SUPPORT_EMAIL}
          </a>{' '}
          เราจะยืนยันตัวตนและลบให้ภายใน 30 วัน
        </p>
      </section>

      <section className="card space-y-2">
        <h2 className="font-semibold text-slate-900">ข้อมูลที่จะถูกลบ</h2>
        <ul className="list-disc space-y-1 pl-5">
          <li>บัญชีผู้ใช้และอีเมล</li>
          <li>รายการรายรับรายจ่ายทั้งหมด</li>
        </ul>
        <p className="text-sm text-slate-500">ไม่มีข้อมูลใดถูกเก็บไว้ต่อหลังลบ ยกเว้นข้อมูลสำรองของผู้ให้บริการที่จะหมดอายุตามรอบ</p>
      </section>
    </article>
  );
}
