import { Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import { useEffect } from 'react';
import { AuthProvider, useAuth } from './auth/AuthContext.jsx';
import { supabaseConfigured } from './lib/supabase';
import Login from './pages/Login.jsx';
import Admin from './pages/Admin.jsx';
import CustomerLayout from './components/CustomerLayout.jsx';
import { BookingProvider } from './components/BookingContext.jsx';
import { HomePage, SearchPage, BusPage, SeatsPage, PassengerPage, PaymentPage, TicketPage, AgentPage } from './pages/BookingPages.jsx';

function Protected({ children, roles }) {
  const { session, profile, loading } = useAuth();
  if (loading) return <main className="center">Memuat akun…</main>;
  if (!session) return <Navigate to="/login" replace />;
  if (!profile) return <main className="center">Profil akun belum tersedia. Hubungi administrator.</main>;
  if (!profile.active) return <main className="center">Akun dinonaktifkan. Hubungi administrator.</main>;
  if (roles && !roles.includes(profile.role)) return <Navigate to="/" replace />;
  return children;
}
function LoginRoute({ staffOnly = false }) {
  const { session, loading, profile, signOut } = useAuth();
  const navigate = useNavigate();
  useEffect(() => {
    if (!staffOnly && session && profile && profile.role !== 'customer') {
      signOut().catch(error => console.error('Gagal mengakhiri sesi petugas:', error)).finally(() => navigate('/staff-login', { replace: true }));
    }
  }, [staffOnly, session?.user?.id, profile?.role]);
  if (loading) return <main className="center">Memuat akun…</main>;
  if (session && profile?.role === 'customer' && !staffOnly) return <Navigate to="/" replace />;
  if (session && profile && profile.role !== 'customer' && !staffOnly) return <main className="center">Akun petugas menggunakan halaman login khusus. Mengalihkan…</main>;
  return <Login staffOnly={staffOnly} />;
}
function AppInner() {
  return <Routes>
    <Route path="/login" element={<LoginRoute />} />
    <Route path="/staff-login" element={<LoginRoute staffOnly />} />
    <Route path="/admin" element={<Protected roles={['admin']}><Admin /></Protected>} />
    <Route path="/" element={<Protected><BookingProvider><CustomerLayout /></BookingProvider></Protected>}>
      <Route index element={<HomePage />} />
      <Route path="cari" element={<SearchPage />} />
      <Route path="bus" element={<BusPage />} />
      <Route path="kursi" element={<SeatsPage />} />
      <Route path="penumpang" element={<PassengerPage />} />
      <Route path="pembayaran" element={<PaymentPage />} />
      <Route path="tiket" element={<TicketPage />} />
      <Route path="agen" element={<Protected roles={['agent','admin']}><AgentPage /></Protected>} />
    </Route>
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>;
}
export default function App() {
  return <AuthProvider>
    {!supabaseConfigured && <div className="notice">Supabase belum dikonfigurasi. Isi VITE_SUPABASE_URL dan VITE_SUPABASE_PUBLISHABLE_KEY pada Environment Variables.</div>}
    <AppInner />
  </AuthProvider>;
}
