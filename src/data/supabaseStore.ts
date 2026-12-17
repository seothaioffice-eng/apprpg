import type { SupabaseClient } from '@supabase/supabase-js';
import { monthRange } from '../lib/dates';
import { AppError, type DataStore, type NewTransaction, type Transaction } from './types';
import { validateTx } from './validate';

interface Row {
  id: string;
  type: 'income' | 'expense';
  amount_satang: number;
  category: string;
  note: string | null;
  occurred_on: string;
  created_at: string;
}

const COLUMNS = 'id,type,amount_satang,category,note,occurred_on,created_at';

const fromRow = (r: Row): Transaction => ({
  id: r.id,
  type: r.type,
  amountSatang: Number(r.amount_satang),
  category: r.category,
  note: r.note,
  occurredOn: r.occurred_on,
  createdAt: r.created_at,
});

const toRow = (t: NewTransaction) => ({
  type: t.type,
  amount_satang: t.amountSatang,
  category: t.category,
  note: t.note,
  occurred_on: t.occurredOn,
});

function fail(action: string, error: unknown): never {
  throw new AppError(`${action}ไม่สำเร็จ กรุณาตรวจสอบอินเทอร์เน็ตแล้วลองใหม่`, error);
}

/**
 * เก็บข้อมูลใน Supabase (Postgres) ผ่าน RLS
 * user_id ถูกกำหนดโดยฐานข้อมูล (default auth.uid()) ผู้ใช้จึงเข้าถึงได้เฉพาะข้อมูลของตัวเอง
 */
export function createSupabaseStore(sb: SupabaseClient): DataStore {
  return {
    async listByMonth(month) {
      const { start, end } = monthRange(month);
      const { data, error } = await sb
        .from('transactions')
        .select(COLUMNS)
        .gte('occurred_on', start)
        .lt('occurred_on', end)
        .order('occurred_on', { ascending: false })
        .order('created_at', { ascending: false });
      if (error) fail('โหลดรายการ', error);
      return (data as Row[]).map(fromRow);
    },
    async get(id) {
      const { data, error } = await sb.from('transactions').select(COLUMNS).eq('id', id).maybeSingle();
      if (error) fail('โหลดรายการ', error);
      return data ? fromRow(data as Row) : null;
    },
    async create(input) {
      const { data, error } = await sb.from('transactions').insert(toRow(validateTx(input))).select(COLUMNS).single();
      if (error) fail('บันทึกรายการ', error);
      return fromRow(data as Row);
    },
    async update(id, input) {
      const { data, error } = await sb
        .from('transactions')
        .update(toRow(validateTx(input)))
        .eq('id', id)
        .select(COLUMNS)
        .maybeSingle();
      if (error) fail('แก้ไขรายการ', error);
      if (!data) throw new AppError('ไม่พบรายการนี้ อาจถูกลบไปแล้ว');
      return fromRow(data as Row);
    },
    async remove(id) {
      const { error } = await sb.from('transactions').delete().eq('id', id);
      if (error) fail('ลบรายการ', error);
    },
    async listAll() {
      const all: Transaction[] = [];
      const page = 1000;
      for (let from = 0; ; from += page) {
        const { data, error } = await sb
          .from('transactions')
          .select(COLUMNS)
          .order('occurred_on', { ascending: false })
          .range(from, from + page - 1);
        if (error) fail('ส่งออกข้อมูล', error);
        all.push(...(data as Row[]).map(fromRow));
        if (data.length < page) break;
      }
      return all;
    },
  };
}
