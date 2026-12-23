import { Navigate, Route, Routes, Link } from 'react-router-dom';
import { AuthProvider, useAuth } from './auth/AuthContext.jsx';
import { supabaseConfigured } from './lib/supabase';
import Login from './pages/Login.jsx';

function Home() {
  const { session, profile, loading, signOut } = useAuth();
  if (loading) return <main className="center">Memuat aplikasi…</main>;
  if (!session) return <Navigate to="/login" replace />;
  return <main className="shell">
    <header className="topbar"><div className="brand">DAMRI<span>2026</span></div><button className="outline" onClick={signOut}>Keluar</button></header>
    <section className="welcome"><p className="eyebrow">SISTEM OPERASIONAL TERPADU</p><h1>Selamat datang di DAMRI-2026</h1><p>Login berhasil. Modul operasional akan diaktifkan setelah database Supabase disiapkan.</p><div className="role">Peran akun: <b>{profile?.role ?? 'menunggu profil'}</b></div></section>
    <section className="module-grid">{[['Armada & Bus','Kelola data armada'],['Rute & Tarif','Satu sumber data untuk semua kanal'],['Penjualan Agen','Transaksi tiket oleh agen'],['Pemesanan','Jadwal, kursi, dan penumpang'],['Pembayaran','Status pembayaran dan verifikasi'],['Laporan','Rekap transaksi dan pendapatan']].map(([a,b])=><article className="module" key={a}><h2>{a}</h2><p>{b}</p><span>Dalam tahap pembangunan</span></article>)}</section>
  </main>;
}
function AppInner() {
  return <Routes><Route path="/login" element={<Login />} /><Route path="/*" element={<Home />} /></Routes>;
}
export default function App() {
  return <AuthProvider>{!supabaseConfigured && <div className="notice">Konfigurasi belum lengkap: isi VITE_SUPABASE_URL dan VITE_SUPABASE_ANON_KEY pada Environment Variables Vercel.</div>}<AppInner /></AuthProvider>;
}