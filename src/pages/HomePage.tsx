import { Link, useSearchParams } from 'react-router-dom';
import { useStore } from '../auth/AuthContext';
import { Empty, ErrorState, SkeletonList } from '../components/States';
import { findCategory } from '../lib/categories';
import { currentMonth, formatDayThai, formatMonthThai, shiftMonth } from '../lib/dates';
import { formatSatang } from '../lib/money';
import { groupByDay, summarize } from '../lib/summary';
import { useAsync } from '../lib/useAsync';

export function HomePage() {
  const store = useStore();
  const [params, setParams] = useSearchParams();
  const month = /^\d{4}-\d{2}$/.test(params.get('m') ?? '') ? params.get('m')! : currentMonth();
  const { state, reload } = useAsync(() => store.listByMonth(month), [store, month]);
  const setMonth = (m: string) => setParams(m === currentMonth() ? {} : { m }, { replace: true });
  const isCurrent = month === currentMonth();

  return (
    <div className="space-y-5">
      <header className="flex items-center justify-between">
        <button type="button" className="icon-btn" aria-label="เดือนก่อนหน้า" onClick={() => setMonth(shiftMonth(month, -1))}>
          ‹
        </button>
        <h1 className="text-xl font-bold text-white" aria-live="polite">
          {formatMonthThai(month)}
        </h1>
        <button
          type="button"
          className="icon-btn"
          aria-label="เดือนถัดไป"
          disabled={isCurrent}
          onClick={() => setMonth(shiftMonth(month, 1))}
        >
          ›
        </button>
      </header>

      {state.status === 'loading' && (
        <>
          <div className="h-36 animate-pulse rounded-3xl bg-neutral-800 motion-reduce:animate-none" />
          <SkeletonList />
        </>
      )}

      {state.status === 'error' && <ErrorState message={state.message} onRetry={reload} />}

      {state.status === 'success' && (
        <MonthView txs={state.data} isCurrent={isCurrent} />
      )}
    </div>
  );
}

function MonthView({ txs, isCurrent }: { txs: import('../data/types').Transaction[]; isCurrent: boolean }) {
  const s = summarize(txs);
  const days = groupByDay(txs);
  const top = s.byCategory.slice(0, 4);

  return (
    <>
      <section
        aria-label="สรุปเดือนนี้"
        className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-red-600 via-red-800 to-neutral-950 p-6 text-white shadow-2xl shadow-red-950/50 ring-1 ring-red-500/30"
      >
        <div aria-hidden className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-red-400/20 blur-2xl" />
        <div aria-hidden className="pointer-events-none absolute -bottom-20 -left-10 h-48 w-48 rounded-full bg-black/40 blur-2xl" />
        <p className="relative text-sm font-medium tracking-wide text-red-100/90">คงเหลือเดือนนี้</p>
        <p className="relative mt-1 text-4xl font-extrabold tracking-tight">{formatSatang(s.balance)}</p>
        <div className="relative mt-5 grid grid-cols-2 gap-3 text-sm">
          <div className="rounded-2xl bg-black/30 p-3 backdrop-blur-sm ring-1 ring-white/10">
            <p className="text-red-100/80">▲ รายรับ</p>
            <p className="mt-1 text-lg font-semibold">+{formatSatang(s.income)}</p>
          </div>
          <div className="rounded-2xl bg-black/30 p-3 backdrop-blur-sm ring-1 ring-white/10">
            <p className="text-red-100/80">▼ รายจ่าย</p>
            <p className="mt-1 text-lg font-semibold">-{formatSatang(s.expense)}</p>
          </div>
        </div>
      </section>

      {top.length > 0 && (
        <section aria-labelledby="top-cat" className="card">
          <h2 id="top-cat" className="mb-3 font-semibold text-neutral-100">
            ใช้จ่ายมากที่สุด
          </h2>
          <ul className="space-y-3">
            {top.map((c) => {
              const cat = findCategory(c.category);
              const pct = s.expense ? Math.round((c.total / s.expense) * 100) : 0;
              return (
                <li key={c.category}>
                  <div className="flex justify-between text-sm">
                    <span>
                      <span aria-hidden>{cat.emoji} </span>
                      {cat.label}
                    </span>
                    <span className="font-medium">
                      {formatSatang(c.total)} <span className="text-neutral-400">({pct}%)</span>
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 rounded-full bg-neutral-800" aria-hidden>
                    <div className="h-2 rounded-full bg-gradient-to-r from-red-700 to-red-500" style={{ width: `${pct}%` }} />
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {days.length === 0 ? (
        <Empty
          icon="📝"
          title={isCurrent ? 'ยังไม่มีรายการเดือนนี้' : 'ไม่มีรายการในเดือนนี้'}
          hint="กดปุ่ม + เพื่อจดรายรับหรือรายจ่ายรายการแรก"
          action={
            <Link to="/add" className="btn-primary">
              จดรายการแรก
            </Link>
          }
        />
      ) : (
        <section aria-label="รายการ" className="space-y-4">
          {days.map((d) => (
            <div key={d.date}>
              <h3 className="mb-2 px-1 text-xs font-semibold uppercase tracking-wider text-neutral-500">{formatDayThai(d.date)}</h3>
              <ul className="divide-y divide-neutral-800/80 overflow-hidden rounded-3xl border border-white/5 bg-neutral-900/80">
                {d.items.map((t) => {
                  const cat = findCategory(t.category);
                  return (
                    <li key={t.id}>
                      <Link to={`/edit/${t.id}`} className="flex min-h-16 items-center gap-3 px-4 py-3 hover:bg-neutral-800">
                        <span aria-hidden className="flex h-11 w-11 items-center justify-center rounded-2xl bg-neutral-800 text-xl ring-1 ring-white/5">
                          {cat.emoji}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate font-medium text-neutral-100">{cat.label}</span>
                          {t.note && <span className="block truncate text-sm text-neutral-400">{t.note}</span>}
                        </span>
                        <span className={`font-semibold ${t.type === 'income' ? 'text-emerald-400' : 'text-red-400'}`}>
                          <span className="sr-only">{t.type === 'income' ? 'รายรับ' : 'รายจ่าย'} </span>
                          {t.type === 'income' ? '+' : '-'}
                          {formatSatang(t.amountSatang)}
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </section>
      )}
    </>
  );
}
