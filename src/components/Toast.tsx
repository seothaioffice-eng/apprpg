import { createContext, useCallback, useContext, useState, type ReactNode } from 'react';

interface ToastCtx {
  show(message: string): void;
}
const Ctx = createContext<ToastCtx>({ show: () => {} });

/** แสดงข้อความ "สำเร็จ" สั้น ๆ ด้านล่างจอ และอ่านออกเสียงผ่าน screen reader */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [msg, setMsg] = useState<string | null>(null);
  const show = useCallback((m: string) => {
    setMsg(m);
    window.setTimeout(() => setMsg((cur) => (cur === m ? null : cur)), 2500);
  }, []);
  return (
    <Ctx.Provider value={{ show }}>
      {children}
      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-24 z-50 flex justify-center px-4">
        {msg && (
          <div className="rounded-full bg-slate-900 px-5 py-3 text-white shadow-lg">
            <span aria-hidden>✅ </span>
            {msg}
          </div>
        )}
      </div>
    </Ctx.Provider>
  );
}

export const useToast = () => useContext(Ctx);
