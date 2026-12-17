import type { TxType } from '../data/types';

export interface Category {
  id: string;
  label: string;
  emoji: string;
  type: TxType;
}

// หมวดหมู่เริ่มต้น (id ต้องตรงกับที่อนุญาตในฐานข้อมูล: ตัวอักษรอังกฤษพิมพ์เล็กและขีดล่าง)
export const CATEGORIES: Category[] = [
  { id: 'food', label: 'อาหารและเครื่องดื่ม', emoji: '🍜', type: 'expense' },
  { id: 'transport', label: 'เดินทาง', emoji: '🚌', type: 'expense' },
  { id: 'shopping', label: 'ช้อปปิ้ง', emoji: '🛍️', type: 'expense' },
  { id: 'bills', label: 'ค่าน้ำ ค่าไฟ ค่าโทรศัพท์', emoji: '💡', type: 'expense' },
  { id: 'housing', label: 'ที่พัก', emoji: '🏠', type: 'expense' },
  { id: 'health', label: 'สุขภาพ', emoji: '💊', type: 'expense' },
  { id: 'education', label: 'การศึกษา', emoji: '📚', type: 'expense' },
  { id: 'entertainment', label: 'บันเทิง', emoji: '🎬', type: 'expense' },
  { id: 'family', label: 'ครอบครัว', emoji: '👨‍👩‍👧', type: 'expense' },
  { id: 'other_expense', label: 'อื่น ๆ', emoji: '📦', type: 'expense' },
  { id: 'salary', label: 'เงินเดือน', emoji: '💼', type: 'income' },
  { id: 'business', label: 'ค้าขาย / ธุรกิจ', emoji: '🏪', type: 'income' },
  { id: 'bonus', label: 'โบนัส / รางวัล', emoji: '🎁', type: 'income' },
  { id: 'investment', label: 'ดอกเบี้ย / เงินปันผล', emoji: '📈', type: 'income' },
  { id: 'other_income', label: 'อื่น ๆ', emoji: '💰', type: 'income' },
];

export function categoriesFor(type: TxType): Category[] {
  return CATEGORIES.filter((c) => c.type === type);
}

export function findCategory(id: string): Category {
  return CATEGORIES.find((c) => c.id === id) ?? { id, label: 'ไม่ระบุ', emoji: '❔', type: 'expense' };
}
