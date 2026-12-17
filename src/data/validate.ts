import { CATEGORIES } from '../lib/categories';
import { MAX_SATANG } from '../lib/money';
import { AppError, type NewTransaction } from './types';

export const NOTE_MAX = 200;

/** ตรวจข้อมูลก่อนบันทึก (ฐานข้อมูลตรวจซ้ำด้วย CHECK constraint) */
export function validateTx(tx: NewTransaction): NewTransaction {
  if (tx.type !== 'income' && tx.type !== 'expense') throw new AppError('ประเภทรายการไม่ถูกต้อง');
  if (!Number.isSafeInteger(tx.amountSatang) || tx.amountSatang <= 0 || tx.amountSatang > MAX_SATANG) {
    throw new AppError('จำนวนเงินไม่ถูกต้อง');
  }
  const cat = CATEGORIES.find((c) => c.id === tx.category);
  if (!cat || cat.type !== tx.type) throw new AppError('กรุณาเลือกหมวดหมู่');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(tx.occurredOn) || Number.isNaN(Date.parse(tx.occurredOn))) {
    throw new AppError('วันที่ไม่ถูกต้อง');
  }
  const note = tx.note?.trim() || null;
  if (note && note.length > NOTE_MAX) throw new AppError(`บันทึกยาวได้ไม่เกิน ${NOTE_MAX} ตัวอักษร`);
  return { ...tx, note };
}
