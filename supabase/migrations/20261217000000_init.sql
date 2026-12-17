-- จดดี: โครงสร้างฐานข้อมูลเริ่มต้น
-- แต่ละผู้ใช้เข้าถึงได้เฉพาะข้อมูลของตัวเองผ่าน Row Level Security (RLS)

create table public.transactions (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null default auth.uid() references auth.users (id) on delete cascade,
  type          text not null check (type in ('income', 'expense')),
  amount_satang bigint not null check (amount_satang > 0 and amount_satang <= 99999999999),
  category      text not null check (category ~ '^[a-z_]{1,32}$'),
  note          text check (char_length(note) <= 200),
  occurred_on   date not null,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create index transactions_user_date_idx on public.transactions (user_id, occurred_on desc, created_at desc);

alter table public.transactions enable row level security;

-- ใช้ (select auth.uid()) เพื่อให้ Postgres คำนวณครั้งเดียวต่อ query (เร็วกว่า)
create policy "select own" on public.transactions
  for select to authenticated using (user_id = (select auth.uid()));

create policy "insert own" on public.transactions
  for insert to authenticated with check (user_id = (select auth.uid()));

create policy "update own" on public.transactions
  for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy "delete own" on public.transactions
  for delete to authenticated using (user_id = (select auth.uid()));

-- ผู้ใช้ที่ไม่ได้เข้าสู่ระบบไม่มีสิทธิ์ใด ๆ กับตารางนี้
revoke all on public.transactions from anon;

-- อัปเดตเวลาแก้ไขอัตโนมัติ และห้ามย้ายรายการไปเป็นของผู้ใช้อื่น
create or replace function public.transactions_before_update()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  new.user_id := old.user_id;
  new.created_at := old.created_at;
  return new;
end;
$$;

create trigger transactions_before_update
  before update on public.transactions
  for each row execute function public.transactions_before_update();
