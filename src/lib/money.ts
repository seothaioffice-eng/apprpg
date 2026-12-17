// เก็บจำนวนเงินเป็น "สตางค์" (จำนวนเต็ม) เพื่อหลีกเลี่ยงปัญหาทศนิยมของ floating point

export const MAX_SATANG = 99_999_999_999; // 999,999,999.99 บาท

/** แปลงข้อความที่ผู้ใช้พิมพ์ เช่น "1,250.5" เป็นสตางค์ คืนค่า null ถ้าไม่ถูกต้อง */
export function parseBahtToSatang(input: string): number | null {
  const cleaned = input.replace(/[,\s฿]/g, '');
  if (!/^\d+(\.\d{1,2})?$/.test(cleaned)) return null;
  const [whole, frac = ''] = cleaned.split('.');
  const satang = Number(whole) * 100 + Number(frac.padEnd(2, '0'));
  if (!Number.isSafeInteger(satang) || satang <= 0 || satang > MAX_SATANG) return null;
  return satang;
}

const whole = new Intl.NumberFormat('th-TH', { style: 'currency', currency: 'THB', maximumFractionDigits: 0 });
const cents = new Intl.NumberFormat('th-TH', { style: 'currency', currency: 'THB', minimumFractionDigits: 2 });

/** แสดงเงิน เช่น ฿1,250 หรือ ฿120.50 */
export function formatSatang(satang: number): string {
  return (satang % 100 === 0 ? whole : cents).format(satang / 100);
}

/** ใช้เติมค่าในช่องกรอกเงินตอนแก้ไขรายการ */
export function satangToInput(satang: number): string {
  const whole = Math.floor(satang / 100);
  const frac = satang % 100;
  return frac === 0 ? String(whole) : `${whole}.${String(frac).padStart(2, '0')}`;
}
