import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';

const tab = ({ isActive }: { isActive: boolean }) =>
  `flex min-h-14 flex-1 flex-col items-center justify-center gap-0.5 text-xs font-medium ${
    isActive ? 'text-red-500' : 'text-neutral-500'
  }`;

export function Layout() {
  const { demo } = useAuth();
  return (
    <div className="mx-auto flex min-h-dvh max-w-xl flex-col">
      {demo && (
        <div className="border-b border-red-900/40 bg-neutral-950 px-4 py-2 text-center text-xs text-red-300">
          โหมดทดลอง: ข้อมูลเก็บไว้ในเครื่องนี้เท่านั้น
        </div>
      )}
      <main className="flex-1 px-4 pb-28 pt-[max(1rem,env(safe-area-inset-top))]">
        <Outlet />
      </main>
      <nav
        aria-label="เมนูหลัก"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-white/5 bg-neutral-950/90 pb-[env(safe-area-inset-bottom)] backdrop-blur"
      >
        <div className="mx-auto flex max-w-xl items-stretch">
          <NavLink to="/" end className={tab}>
            <span aria-hidden className="text-xl">🏠</span>หน้าหลัก
          </NavLink>
          <NavLink to="/add" className="flex flex-1 items-center justify-center" aria-label="เพิ่มรายการ">
            <span className="-mt-7 flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-b from-red-500 to-red-700 text-3xl text-white shadow-xl shadow-red-900/50 ring-4 ring-neutral-950">
              +
            </span>
          </NavLink>
          <NavLink to="/settings" className={tab}>
            <span aria-hidden className="text-xl">⚙️</span>ตั้งค่า
          </NavLink>
        </div>
      </nav>
    </div>
  );
}
