import { useEffect, useState, type FormEvent } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useStore } from '../auth/AuthContext';
import { ErrorState, InlineError, Loading } from '../components/States';
import { useToast } from '../components/Toast';
import { NOTE_MAX } from '../data/validate';
import { userMessageOf, type Transaction, type TxType } from '../data/types';
import { categoriesFor } from '../lib/categories';
import { todayISO } from '../lib/dates';
import { parseBahtToSatang, satangToInput } from '../lib/money';
import { useAsync } from '../lib/useAsync';

/** หน้าเพิ่มรายการ (/add) และแก้ไขรายการ (/edit/:id) */
export function TransactionPage() {
  const { id } = useParams();
  const store = useStore();
  const { state, reload } = useAsync(
    () => (id ? store.get(id) : Promise.resolve(null)),
    [store, id],
  );

  if (state.status === 'loading') return <Loading />;
  if (state.status === 'error') return <ErrorState message={state.message} onRetry={reload} />;
  if (id && !state.data) return <ErrorState message="ไม่พบรายการนี้ อาจถูกลบไปแล้ว" />;
  return <TxForm existing={state.data} />;
}

function TxForm({ existing }: { existing: Transaction | null }) {
  const store = useStore();
  const nav = useNavigate();
  const toast = useToast();
  const [type, setType] = useState<TxType>(existing?.type ?? 'expense');
  const [amount, setAmount] = useState(existing ? satangToInput(existing.amountSatang) : '');
  const [category, setCategory] = useState(existing?.category ?? '');
  const [date, setDate] = useState(existing?.occurredOn ?? todayISO());
  const [note, setNote] = useState(existing?.note ?? '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const cats = categoriesFor(type);
  useEffect(() => {
    if (category && !cats.some((c) => c.id === category)) setCategory('');
  }, [type]); // eslint-disable-line react-hooks/exhaustive-deps

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const satang = parseBahtToSatang(amount);
    if (satang === null) return setError('กรุณากรอกจำนวนเงินมากกว่า 0 (ทศนิยมไม่เกิน 2 ตำแหน่ง)');
    if (!category) return setError('กรุณาเลือกหมวดหมู่');
    if (!date) return setError('กรุณาเลือกวันที่');
    setBusy(true);
    setError(null);
    try {
      const input = { type, amountSatang: satang, category, occurredOn: date, note };
      if (existing) await store.update(existing.id, input);
      else await store.create(input);
      toast.show(existing ? 'แก้ไขรายการแล้ว' : 'บันทึกรายการแล้ว');
      nav(`/?m=${date.slice(0, 7)}`, { replace: true });
    } catch (err) {
      setError(userMessageOf(err));
      setBusy(false);
    }
  }

  async function onDelete() {
    if (!existing) return;
    setBusy(true);
    setError(null);
    try {
      await store.remove(existing.id);
      toast.show('ลบรายการแล้ว');
      nav(`/?m=${existing.occurredOn.slice(0, 7)}`, { replace: true });
    } catch (err) {
      setError(userMessageOf(err));
      setBusy(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5" noValidate>
      <header className="flex items-center gap-2">
        <button type="button" className="icon-btn" aria-label="ย้อนกลับ" onClick={() => nav(-1)}>
          ‹
        </button>
        <h1 className="text-xl font-bold">{existing ? 'แก้ไขรายการ' : 'จดรายการใหม่'}</h1>
      </header>

      <div role="radiogroup" aria-label="ประเภท" className="grid grid-cols-2 gap-1 rounded-2xl border border-white/5 bg-neutral-900 p-1">
        {(['expense', 'income'] as const).map((t) => (
          <button
            key={t}
            type="button"
            role="radio"
            aria-checked={type === t}
            onClick={() => setType(t)}
            className={`min-h-11 rounded-xl font-semibold transition ${
              type === t ? (t === 'expense' ? 'bg-gradient-to-b from-red-500 to-red-700 text-white shadow-lg shadow-red-900/40' : 'bg-neutral-100 text-neutral-950 shadow') : 'text-neutral-400'
            }`}
          >
            {t === 'expense' ? 'รายจ่าย' : 'รายรับ'}
          </button>
        ))}
      </div>

      <label className="block">
        <span className="label">จำนวนเงิน (บาท)</span>
        <input
          inputMode="decimal"
          className="input min-h-16 text-4xl font-extrabold tracking-tight"
          placeholder="0"
          value={amount}
          onChange={(e) => setAmount(e.target.value.replace(/[^\d.,]/g, ''))}
          autoFocus={!existing}
        />
      </label>

      <fieldset>
        <legend className="label">หมวดหมู่</legend>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
          {cats.map((c) => (
            <button
              key={c.id}
              type="button"
              aria-pressed={category === c.id}
              onClick={() => setCategory(c.id)}
              className={`flex min-h-20 flex-col items-center justify-center gap-1 rounded-2xl border p-2 text-center text-xs transition ${
                category === c.id ? 'border-red-500 bg-red-950/50 font-semibold text-white ring-2 ring-red-500/30' : 'border-neutral-800 bg-neutral-900 text-neutral-300 hover:border-neutral-700'
              }`}
            >
              <span aria-hidden className="text-2xl">
                {c.emoji}
              </span>
              {c.label}
            </button>
          ))}
        </div>
      </fieldset>

      <label className="block">
        <span className="label">วันที่</span>
        <input type="date" className="input" value={date} max={todayISO()} onChange={(e) => setDate(e.target.value)} />
      </label>

      <label className="block">
        <span className="label">บันทึกเพิ่มเติม (ไม่บังคับ)</span>
        <input
          className="input"
          maxLength={NOTE_MAX}
          placeholder="เช่น ข้าวมันไก่ร้านประจำ"
          value={note}
          onChange={(e) => setNote(e.target.value)}
        />
      </label>

      <InlineError message={error} />

      <button type="submit" className="btn-primary w-full" disabled={busy}>
        {busy ? 'กำลังบันทึก...' : 'บันทึก'}
      </button>

      {existing &&
        (confirmDelete ? (
          <div className="space-y-2 rounded-2xl bg-red-950/50 p-4">
            <p className="text-red-300">ลบรายการนี้ใช่ไหม? ลบแล้วกู้คืนไม่ได้</p>
            <div className="flex gap-2">
              <button type="button" className="btn-danger flex-1" onClick={onDelete} disabled={busy}>
                ยืนยันลบ
              </button>
              <button type="button" className="btn-secondary flex-1" onClick={() => setConfirmDelete(false)}>
                ยกเลิก
              </button>
            </div>
          </div>
        ) : (
          <button type="button" className="btn-ghost w-full text-red-400" onClick={() => setConfirmDelete(true)}>
            ลบรายการนี้
          </button>
        ))}
    </form>
  );
}
