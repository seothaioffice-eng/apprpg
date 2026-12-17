import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './auth/AuthContext';
import { Layout } from './components/Layout';
import { Empty, Loading } from './components/States';
import { DeleteAccountInfoPage } from './pages/DeleteAccountInfoPage';
import { HomePage } from './pages/HomePage';
import { LoginPage } from './pages/LoginPage';
import { PrivacyPage } from './pages/PrivacyPage';
import { SettingsPage } from './pages/SettingsPage';
import { TransactionPage } from './pages/TransactionPage';

export default function App() {
  const { status } = useAuth();

  return (
    <Routes>
      {/* หน้าสาธารณะ เปิดได้โดยไม่ต้องเข้าสู่ระบบ */}
      <Route path="/privacy" element={<PrivacyPage />} />
      <Route path="/delete-account" element={<DeleteAccountInfoPage />} />

      {status === 'loading' ? (
        <Route path="*" element={<Loading label="กำลังเปิดจดดี..." />} />
      ) : status === 'signedOut' ? (
        <Route path="*" element={<LoginPage />} />
      ) : (
        <Route element={<Layout />}>
          <Route index element={<HomePage />} />
          <Route path="add" element={<TransactionPage />} />
          <Route path="edit/:id" element={<TransactionPage />} />
          <Route path="settings" element={<SettingsPage />} />
          <Route path="login" element={<Navigate to="/" replace />} />
          <Route path="*" element={<Empty icon="🧭" title="ไม่พบหน้านี้" hint="ลองกลับไปที่หน้าหลัก" />} />
        </Route>
      )}
    </Routes>
  );
}
