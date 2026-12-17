import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined;

export const SUPPORT_EMAIL = (import.meta.env.VITE_SUPPORT_EMAIL as string | undefined) || 'support@example.com';

/** ถ้ายังไม่ได้ตั้งค่า Supabase แอปจะทำงานใน "โหมดทดลอง" เก็บข้อมูลในเครื่อง */
export const isDemoMode = !url || !key || url.includes('YOUR-PROJECT-REF');

export const supabase: SupabaseClient | null = isDemoMode
  ? null
  : createClient(url!, key!, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false, flowType: 'pkce' },
    });
