import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth, useStore } from '../auth/AuthContext';
import { InlineError } from '../components/States';
import { useToast } from '../components/Toast';
import { userMessageOf } from '../data/types';
import { toCsv } from '../lib/csv';
import { todayISO } from '../lib/dates';

export function SettingsPage() {
  const auth = useAuth();
  const store = useStore();
  const toast = useToast();
  const [busy, setBusy] = useState<'export' | 'delete' | 'signout' | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [confirmText, setConfirmText] = useState('');
  const [showDelete, setShowDelete] = useState(false);

  async function exportCsv() {
    setBusy('export');
    setError(null);
    try {
      const txs = await store.listAll();
      if (txs.length === 0) {
        toast.show('ยังไม่มีข้อมูลให้ส่งออก');
        return;
      }
      const blob = new Blob([toCsv(txs)], { type: 'text/csv;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `jotdee-${todayISO()}.csv`;
      a.click();
      URL.revokeObjectURL(url);
      toast.show(`ส่งออก ${txs.length} รายการแล้ว`);
    } catch (e) {
      setError(userMessageOf(e));
    } finally {
      setBusy(null);
    }
  }

  async function deleteAccount() {
    setBusy('delete');
    setError(null);
    try {
      await auth.deleteAccount();
    } catch (e) {
      setError(userMessageOf(e));
      setBusy(null);
    }
  }

  return (
    <div className="space-y-5">
      <h1 className="text-xl font-bold">ตั้งค่า</h1>

      <section className="card">
        <p className="text-sm text-neutral-400">บัญชี</p>
        <p className="mt-1 font-medium">{auth.demo ? 'โหมดทดลอง (เก็บในเครื่องนี้)' : auth.email}</p>
      </section>

      <InlineError message={error} />

      <section className="card divide-y divide-neutral-800 p-0">
        <button type="button" className="row" onClick={exportCsv} disabled={!!busy}>
          <span>📤 ส่งออกข้อมูลเป็นไฟล์ CSV</span>
          {busy === 'export' && <span className="text-sm text-neutral-400">กำลังเตรียม...</span>}
        </button>
        <Link to="/privacy" className="row">
          🔒 นโยบายความเป็นส่วนตัว
        </Link>
        <button
          type="button"
          className="row"
          disabled={!!busy}
          onClick={async () => {
            setBusy('signout');
            await auth.signOut();
          }}
        >
          🚪 ออกจากระบบ
        </button>
      </section>

      <section className="card border border-red-900/60">
        <h2 className="font-semibold text-red-300">ลบบัญชีและข้อมูลทั้งหมด</h2>
        <p className="mt-1 text-sm text-neutral-400">
          ระบบจะลบบัญชีและรายการทั้งหมดของคุณออกจากเซิร์ฟเวอร์ทันที และกู้คืนไม่ได้ แนะนำให้ส่งออกข้อมูลเก็บไว้ก่อน
        </p>
        {!showDelete ? (
          <button type="button" className="btn-danger mt-3 w-full" onClick={() => setShowDelete(true)}>
            ลบบัญชี
          </button>
        ) : (
          <div className="mt-3 space-y-3">
            <label className="block">
              <span className="label">พิมพ์คำว่า “ลบบัญชี” เพื่อยืนยัน</span>
              <input className="input" value={confirmText} onChange={(e) => setConfirmText(e.target.value)} />
            </label>
            <div className="flex gap-2">
              <button
                type="button"
                className="btn-danger flex-1"
                disabled={confirmText.trim() !== 'ลบบัญชี' || !!busy}
                onClick={deleteAccount}
              >
                {busy === 'delete' ? 'กำลังลบ...' : 'ยืนยันลบถาวร'}
              </button>
              <button
                type="button"
                className="btn-secondary flex-1"
                onClick={() => {
                  setShowDelete(false);
                  setConfirmText('');
                }}
              >
                ยกเลิก
              </button>
            </div>
          </div>
        )}
      </section>

      <p className="text-center text-xs text-neutral-500">จดดี เวอร์ชัน {__APP_VERSION__}</p>
    </div>
  );
}
