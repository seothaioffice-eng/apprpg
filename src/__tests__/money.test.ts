import { describe, expect, it } from 'vitest';
import { parseBahtToSatang, satangToInput } from '../lib/money';
import { shiftMonth, monthRange } from '../lib/dates';
import { summarize, groupByDay } from '../lib/summary';
import { toCsv } from '../lib/csv';
import { validateTx } from '../data/validate';
import type { Transaction } from '../data/types';

describe('parseBahtToSatang', () => {
  it('แปลงจำนวนเงินที่ถูกต้อง', () => {
    expect(parseBahtToSatang('100')).toBe(10000);
    expect(parseBahtToSatang('1,250.5')).toBe(125050);
    expect(parseBahtToSatang('0.01')).toBe(1);
    expect(parseBahtToSatang('฿ 99.99')).toBe(9999);
  });
  it('ปฏิเสธค่าที่ไม่ถูกต้อง', () => {
    for (const v of ['', '0', '-5', 'abc', '1.234', '1e5', '1000000000']) expect(parseBahtToSatang(v)).toBeNull();
  });
  it('แปลงกลับเป็นข้อความ', () => {
    expect(satangToInput(125050)).toBe('1250.50');
    expect(satangToInput(10000)).toBe('100');
  });
});

describe('dates', () => {
  it('เลื่อนเดือนข้ามปี', () => {
    expect(shiftMonth('2026-12', 1)).toBe('2027-01');
    expect(shiftMonth('2026-01', -1)).toBe('2025-12');
    expect(monthRange('2026-12')).toEqual({ start: '2026-12-01', end: '2027-01-01' });
  });
});

const tx = (p: Partial<Transaction>): Transaction => ({
  id: Math.random().toString(),
  type: 'expense',
  amountSatang: 100,
  category: 'food',
  note: null,
  occurredOn: '2026-12-01',
  createdAt: '2026-12-01T00:00:00Z',
  ...p,
});

describe('summary', () => {
  it('รวมรายรับรายจ่ายและเรียงหมวด', () => {
    const s = summarize([
      tx({ type: 'income', amountSatang: 50000, category: 'salary' }),
      tx({ amountSatang: 1000 }),
      tx({ amountSatang: 3000, category: 'transport' }),
    ]);
    expect(s).toMatchObject({ income: 50000, expense: 4000, balance: 46000 });
    expect(s.byCategory[0].category).toBe('transport');
  });
  it('จัดกลุ่มตามวันล่าสุดก่อน', () => {
    const g = groupByDay([tx({ occurredOn: '2026-12-01' }), tx({ occurredOn: '2026-12-05' })]);
    expect(g.map((d) => d.date)).toEqual(['2026-12-05', '2026-12-01']);
  });
});

describe('csv', () => {
  it('ป้องกัน formula injection', () => {
    const csv = toCsv([tx({ note: '=HYPERLINK("x")' })]);
    expect(csv).toContain(`"'=HYPERLINK(""x"")"`);
  });
});

describe('validateTx', () => {
  const base = { type: 'expense' as const, amountSatang: 100, category: 'food', note: ' ', occurredOn: '2026-12-01' };
  it('ตัดช่องว่างใน note', () => expect(validateTx(base).note).toBeNull());
  it('หมวดต้องตรงประเภท', () => expect(() => validateTx({ ...base, category: 'salary' })).toThrow());
});
