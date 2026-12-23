import { Navigate, Route, Routes, Link } from 'react-router-dom';
import { AuthProvider, useAuth } from './auth/AuthContext.jsx';
import { supabaseConfigured } from './lib/supabase';
import Login from './pages/Login.jsx';
import Admin from './pages/Admin.jsx';

function Home() {
  const { session, profile, loading, signOut } = useAuth();
  if (loading) return <main className="center">Memuat aplikasi…</main>;
  if (!session) return <Navigate to="/login" replace />;
  if (profile?.role === 'admin') return <Navigate to="/admin" replace />;
  return <main className="shell">
    <header className="topbar"><div className="brand">DAMRI<span>2026</span></div><button className="outline" onClick={signOut}>Keluar</button></header>
    <section className="welcome"><p className="eyebrow">SISTEM OPERASIONAL TERPADU</p><h1>Selamat datang di DAMRI-2026</h1><p>Akun Anda berhasil masuk. Modul akan ditampilkan sesuai hak akses.</p><div className="role">Peran akun: <b>{profile?.role ?? 'menunggu profil'}</b></div></section>
    {profile?.role === 'agent' ? <section className="module"><h2>Portal Agen</h2><p>Modul penjualan tiket agen sedang dalam tahap berikutnya.</p></section> : <section className="module"><h2>Akun Penumpang</h2><p>Modul pencarian dan pemesanan tiket sedang dalam tahap berikutnya.</p></section>}
  </main>;
}
function AppInner() {
  return <Routes><Route path="/login" element={<Login />} /><Route path="/admin" element={<Admin />} /><Route path="/*" element={<Home />} /></Routes>;
}
export default function App() {
  return <AuthProvider>{!supabaseConfigured && <div className="notice">Konfigurasi belum lengkap: isi VITE_SUPABASE_URL dan VITE_SUPABASE_PUBLISHABLE_KEY pada Environment Variables Vercel.</div>}<AppInner /></AuthProvider>;
}