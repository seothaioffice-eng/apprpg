import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { Session } from '@supabase/supabase-js';
import { isDemoMode, supabase } from '../lib/config';
import { clearLocalData, createLocalStore } from '../data/localStore';
import { createSupabaseStore } from '../data/supabaseStore';
import { AppError, type DataStore } from '../data/types';

interface AuthState {
  status: 'loading' | 'signedOut' | 'signedIn';
  email: string | null;
  demo: boolean;
  store: DataStore | null;
  sendCode(email: string): Promise<void>;
  verifyCode(email: string, code: string): Promise<void>;
  startDemo(): void;
  signOut(): Promise<void>;
  deleteAccount(): Promise<void>;
}

const Ctx = createContext<AuthState | null>(null);
const DEMO_FLAG = 'jotdee.demo.active';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [demoActive, setDemoActive] = useState(() => isDemoMode && localStorage.getItem(DEMO_FLAG) === '1');
  const [loading, setLoading] = useState(!isDemoMode);

  useEffect(() => {
    if (!supabase) return;
    supabase.auth
      .getSession()
      .then(({ data }) => setSession(data.session))
      .finally(() => setLoading(false));
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);

  const value = useMemo<AuthState>(() => {
    const signedIn = isDemoMode ? demoActive : !!session;
    return {
      status: loading ? 'loading' : signedIn ? 'signedIn' : 'signedOut',
      email: isDemoMode ? null : (session?.user.email ?? null),
      demo: isDemoMode,
      store: signedIn ? (supabase ? createSupabaseStore(supabase) : createLocalStore()) : null,

      async sendCode(email) {
        if (!supabase) throw new AppError('ยังไม่ได้ตั้งค่าเซิร์ฟเวอร์ กรุณาใช้โหมดทดลอง');
        const { error } = await supabase.auth.signInWithOtp({ email, options: { shouldCreateUser: true } });
        if (error) {
          throw new AppError(
            error.status === 429 ? 'ขอรหัสบ่อยเกินไป กรุณารอสักครู่แล้วลองใหม่' : 'ส่งรหัสไม่สำเร็จ กรุณาตรวจสอบอีเมลแล้วลองใหม่',
            error,
          );
        }
      },
      async verifyCode(email, code) {
        if (!supabase) return;
        const { error } = await supabase.auth.verifyOtp({ email, token: code, type: 'email' });
        if (error) throw new AppError('รหัสไม่ถูกต้องหรือหมดอายุ กรุณาตรวจสอบหรือขอรหัสใหม่', error);
      },
      startDemo() {
        localStorage.setItem(DEMO_FLAG, '1');
        setDemoActive(true);
      },
      async signOut() {
        if (supabase) await supabase.auth.signOut();
        else {
          localStorage.removeItem(DEMO_FLAG);
          setDemoActive(false);
        }
      },
      async deleteAccount() {
        if (!supabase) {
          clearLocalData();
          localStorage.removeItem(DEMO_FLAG);
          setDemoActive(false);
          return;
        }
        // การลบผู้ใช้ต้องใช้สิทธิ์ผู้ดูแล จึงทำผ่าน Edge Function ฝั่งเซิร์ฟเวอร์เท่านั้น
        const { error } = await supabase.functions.invoke('delete-account', { method: 'POST' });
        if (error) throw new AppError('ลบบัญชีไม่สำเร็จ กรุณาลองใหม่ หรือติดต่อทีมงาน', error);
        await supabase.auth.signOut({ scope: 'local' });
      },
    };
  }, [session, demoActive, loading]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAuth(): AuthState {
  const v = useContext(Ctx);
  if (!v) throw new Error('useAuth must be used inside AuthProvider');
  return v;
}

export function useStore(): DataStore {
  const { store } = useAuth();
  if (!store) throw new Error('store is only available when signed in');
  return store;
}
