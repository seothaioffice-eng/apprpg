import { monthRange } from '../lib/dates';
import { AppError, type DataStore, type NewTransaction, type Transaction } from './types';
import { validateTx } from './validate';

const KEY = 'jotdee.demo.transactions.v1';

function read(): Transaction[] {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Transaction[]) : [];
  } catch {
    return [];
  }
}

function write(list: Transaction[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(list));
  } catch (e) {
    throw new AppError('พื้นที่เก็บข้อมูลในเครื่องเต็ม บันทึกไม่สำเร็จ', e);
  }
}

const sortTx = (a: Transaction, b: Transaction) =>
  a.occurredOn === b.occurredOn ? (a.createdAt < b.createdAt ? 1 : -1) : a.occurredOn < b.occurredOn ? 1 : -1;

/** โหมดทดลอง: เก็บข้อมูลไว้ในเครื่อง ใช้เมื่อยังไม่ได้ตั้งค่า Supabase */
export function createLocalStore(): DataStore {
  return {
    async listByMonth(month) {
      const { start, end } = monthRange(month);
      return read()
        .filter((t) => t.occurredOn >= start && t.occurredOn < end)
        .sort(sortTx);
    },
    async get(id) {
      return read().find((t) => t.id === id) ?? null;
    },
    async create(input: NewTransaction) {
      const tx: Transaction = { ...validateTx(input), id: crypto.randomUUID(), createdAt: new Date().toISOString() };
      write([...read(), tx]);
      return tx;
    },
    async update(id, input) {
      const list = read();
      const idx = list.findIndex((t) => t.id === id);
      if (idx < 0) throw new AppError('ไม่พบรายการนี้ อาจถูกลบไปแล้ว');
      const tx = { ...list[idx], ...validateTx(input) };
      list[idx] = tx;
      write(list);
      return tx;
    },
    async remove(id) {
      write(read().filter((t) => t.id !== id));
    },
    async listAll() {
      return read().sort(sortTx);
    },
  };
}

export function clearLocalData() {
  localStorage.removeItem(KEY);
}
