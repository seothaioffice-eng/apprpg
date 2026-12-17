import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { InlineError } from '../components/States';
import { userMessageOf } from '../data/types';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function LoginPage() {
  const auth = useAuth();
  const [step, setStep] = useState<'email' | 'code'>('email');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  async function run(fn: () => Promise<void>) {
    setBusy(true);
    setError(null);
    try {
      await fn();
    } catch (e) {
      setError(userMessageOf(e));
    } finally {
      setBusy(false);
    }
  }

  function onSendCode(e: FormEvent) {
    e.preventDefault();
    const clean = email.trim().toLowerCase();
    if (!EMAIL_RE.test(clean)) return setError('กรุณากรอกอีเมลให้ถูกต้อง เช่น name@example.com');
    run(async () => {
      await auth.sendCode(clean);
      setEmail(clean);
      setStep('code');
      setInfo(`ส่งรหัสไปที่ ${clean} แล้ว กรุณาเช็กกล่องจดหมาย (และโฟลเดอร์สแปม)`);
    });
  }

  function onVerify(e: FormEvent) {
    e.preventDefault();
    if (!/^\d{6,10}$/.test(code.trim())) return setError('กรุณากรอกรหัสตัวเลขจากอีเมล');
    run(() => auth.verifyCode(email, code.trim()));
  }

  return (
    <div className="mx-auto flex min-h-dvh max-w-md flex-col justify-center gap-8 px-6 py-10">
      <header className="text-center">
        <img src="/icon.svg" alt="" className="mx-auto h-24 w-24 rounded-[1.6rem] shadow-2xl shadow-red-900/60" />
        <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-white">
          จด<span className="text-red-500">ดี</span>
        </h1>
        <p className="mt-2 text-neutral-400">จดรายรับรายจ่ายง่าย ๆ รู้ว่าเงินไปไหนทุกเดือน</p>
      </header>

      {auth.demo ? (
        <section className="card space-y-4">
          <p className="text-neutral-300">
            แอปนี้ยังไม่ได้เชื่อมต่อเซิร์ฟเวอร์ คุณใช้งานใน <b>โหมดทดลอง</b> ได้ ข้อมูลจะเก็บไว้ในเครื่องนี้เท่านั้น
          </p>
          <button type="button" className="btn-primary w-full" onClick={auth.startDemo}>
            เริ่มใช้งานโหมดทดลอง
          </button>
        </section>
      ) : step === 'email' ? (
        <form onSubmit={onSendCode} className="card space-y-4" noValidate>
          <label className="block">
            <span className="label">อีเมล</span>
            <input
              type="email"
              inputMode="email"
              autoComplete="email"
              className="input"
              placeholder="name@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </label>
          <InlineError message={error} />
          <button type="submit" className="btn-primary w-full" disabled={busy}>
            {busy ? 'กำลังส่งรหัส...' : 'รับรหัสเข้าสู่ระบบทางอีเมล'}
          </button>
          <p className="text-center text-sm text-neutral-400">ไม่ต้องจำรหัสผ่าน เราจะส่งรหัสใช้ครั้งเดียวให้ทางอีเมล</p>
        </form>
      ) : (
        <form onSubmit={onVerify} className="card space-y-4" noValidate>
          {info && (
            <p role="status" className="rounded-xl bg-red-950/40 px-4 py-3 text-sm text-red-100">
              {info}
            </p>
          )}
          <label className="block">
            <span className="label">รหัสจากอีเมล</span>
            <input
              inputMode="numeric"
              autoComplete="one-time-code"
              className="input text-center text-2xl tracking-[0.4em]"
              maxLength={10}
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
              autoFocus
            />
          </label>
          <InlineError message={error} />
          <button type="submit" className="btn-primary w-full" disabled={busy}>
            {busy ? 'กำลังตรวจสอบ...' : 'เข้าสู่ระบบ'}
          </button>
          <button
            type="button"
            className="btn-ghost w-full"
            onClick={() => {
              setStep('email');
              setCode('');
              setError(null);
            }}
          >
            เปลี่ยนอีเมล / ขอรหัสใหม่
          </button>
        </form>
      )}

      <p className="text-center text-sm text-neutral-400">
        การใช้งานถือว่ายอมรับ{' '}
        <Link to="/privacy" className="text-red-500 underline">
          นโยบายความเป็นส่วนตัว
        </Link>
      </p>
    </div>
  );
}
