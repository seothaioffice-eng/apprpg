import type { Transaction } from '../data/types';
import { findCategory } from './categories';

function cell(v: string): string {
  // ป้องกัน CSV/formula injection เมื่อเปิดใน Excel / Google Sheets
  const safe = /^[=+\-@\t\r]/.test(v) ? `'${v}` : v;
  return `"${safe.replace(/"/g, '""')}"`;
}

export function toCsv(txs: Transaction[]): string {
  const header = ['วันที่', 'ประเภท', 'หมวดหมู่', 'จำนวนเงิน (บาท)', 'บันทึก'];
  const rows = txs.map((t) => [
    t.occurredOn,
    t.type === 'income' ? 'รายรับ' : 'รายจ่าย',
    findCategory(t.category).label,
    (t.amountSatang / 100).toFixed(2),
    t.note ?? '',
  ]);
  // BOM ช่วยให้ Excel อ่านภาษาไทยได้ถูกต้อง
  return '\uFEFF' + [header, ...rows].map((r) => r.map(cell).join(',')).join('\r\n');
}
