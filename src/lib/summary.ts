import type { Transaction } from '../data/types';

export interface MonthSummary {
  income: number;
  expense: number;
  balance: number;
  byCategory: { category: string; total: number }[];
}

export function summarize(txs: Transaction[]): MonthSummary {
  let income = 0;
  let expense = 0;
  const cat = new Map<string, number>();
  for (const t of txs) {
    if (t.type === 'income') income += t.amountSatang;
    else {
      expense += t.amountSatang;
      cat.set(t.category, (cat.get(t.category) ?? 0) + t.amountSatang);
    }
  }
  const byCategory = [...cat.entries()]
    .map(([category, total]) => ({ category, total }))
    .sort((a, b) => b.total - a.total);
  return { income, expense, balance: income - expense, byCategory };
}

export function groupByDay(txs: Transaction[]): { date: string; items: Transaction[] }[] {
  const map = new Map<string, Transaction[]>();
  for (const t of txs) {
    const list = map.get(t.occurredOn) ?? [];
    list.push(t);
    map.set(t.occurredOn, list);
  }
  return [...map.entries()]
    .sort((a, b) => (a[0] < b[0] ? 1 : -1))
    .map(([date, items]) => ({ date, items }));
}
