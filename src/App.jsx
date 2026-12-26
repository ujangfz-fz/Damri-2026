import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './auth/AuthContext.jsx';
import { supabaseConfigured } from './lib/supabase';
import Login from './pages/Login.jsx';
import Admin from './pages/Admin.jsx';
import CustomerLayout from './components/CustomerLayout.jsx';
import { BookingProvider } from './components/BookingContext.jsx';
import { HomePage, SearchPage, BusPage, SeatsPage, PassengerPage, PaymentPage, TicketPage, AgentPage } from './pages/BookingPages.jsx';

function roleHome(role) {
  if (role === 'admin') return '/admin';
  if (role === 'agent') return '/agen';
  return '/';
}

function roleLogin(role) {
  if (role === 'admin') return '/admin/login';
  if (role === 'agent') return '/agen/login';
  return '/login';
}

function Protected({ children, roles }) {
  const { session, profile, loading } = useAuth();
  const location = useLocation();
  if (loading) return <main className="center">Memuat akun…</main>;
  if (!session) {
    const loginPath = location.pathname.startsWith('/agen') ? '/agen/login' : roles?.length === 1 ? roleLogin(roles[0]) : '/login';
    return <Navigate to={loginPath} replace />;
  }
  if (!profile) return <main className="center">Profil akun belum tersedia. Hubungi administrator.</main>;
  if (!profile.active) return <main className="center">Akun dinonaktifkan. Hubungi administrator.</main>;
  if (roles && !roles.includes(profile.role)) return <Navigate to={roleHome(profile.role)} replace />;
  return children;
}

function LoginRoute({ staffRole = null }) {
  const { session, loading, profile } = useAuth();
  if (loading) return <main className="center">Memuat akun…</main>;
  if (session && profile) {
    if (staffRole && profile.role === staffRole) return <Navigate to={roleHome(profile.role)} replace />;
    if (staffRole && profile.role !== staffRole && profile.role !== 'customer') {
      return <Navigate to={roleLogin(profile.role)} replace />;
    }
    if (!staffRole && profile.role !== 'customer') return <Navigate to={roleLogin(profile.role)} replace />;
    if (!staffRole && profile.role === 'customer') return <Navigate to="/" replace />;
  }
  return <Login staffRole={staffRole} />;
}

function AppInner() {
  return <Routes>
    <Route path="/login" element={<LoginRoute />} />
    <Route path="/admin/login" element={<LoginRoute staffRole="admin" />} />
    <Route path="/agen/login" element={<LoginRoute staffRole="agent" />} />
    <Route path="/staff-login" element={<Navigate to="/admin/login" replace />} />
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
