import { useState } from 'react';
import { Navigate, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext.jsx';

export default function Login({ staffOnly = false }) {
  const { session, profile, signInStaff, signInWithGoogle } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  if (session) {
    if (staffOnly && ['admin', 'agent'].includes(profile?.role)) {
      return <Navigate to={profile.role === 'admin' ? '/admin' : '/agen'} replace />;
    }
    if (!staffOnly && profile?.role === 'customer') return <Navigate to="/" replace />;
  }

  async function googleLogin() {
    setBusy(true); setError('');
    try { await signInWithGoogle(); }
    catch (err) { setError(err.message || 'Login Google gagal.'); setBusy(false); }
  }

  async function staffLogin(event) {
    event.preventDefault(); setBusy(true); setError('');
    try {
      await signInStaff(email.trim(), password);
      const destination = window.location.pathname === '/staff-login' ? '/admin' : '/admin';
      navigate(destination, { replace: true });
    } catch (err) {
      setError(err.message || 'Email atau password tidak valid.');
      setBusy(false);
    }
  }

  return <main className="login-wrap">
    <section className="login-card">
      <div className="brand large">DAMRI<span>2026</span></div>
      <p className="eyebrow">PORTAL {staffOnly ? 'ADMIN & AGEN' : 'PELANGGAN'}</p>
      <h1>{staffOnly ? 'Login petugas' : 'Masuk dan pesan tiket'}</h1>
      <p className="muted">{staffOnly ? 'Gunakan akun email dan password khusus yang telah didaftarkan administrator.' : 'Masuk dengan akun Google untuk mencari jadwal dan memesan tiket DAMRI.'}</p>
      {staffOnly ? <form onSubmit={staffLogin}>
        <label>Email petugas<input type="email" autoComplete="username" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="admin@damri.id"/></label>
        <label>Password<input type="password" autoComplete="current-password" required value={password} onChange={e=>setPassword(e.target.value)} placeholder="Password akun petugas"/></label>
        {error && <div className="error" role="alert">{error}</div>}
        <button className="primary" disabled={busy}>{busy ? 'Memeriksa akun…' : 'Masuk sebagai petugas'}</button>
      </form> : <>
        {error && <div className="error" role="alert">{error}</div>}
        <button className="primary google-login" type="button" disabled={busy} onClick={googleLogin}>{busy ? 'Menghubungkan ke Google…' : 'Lanjutkan dengan Google'}</button>
      </>}
      <p className="footnote">{staffOnly ? 'Akun admin dan agen dibuat terlebih dahulu melalui Supabase Auth, lalu diberi peran oleh admin. Tidak ada pendaftaran petugas mandiri.' : 'Akun pelanggan dibuat otomatis saat pertama kali masuk dengan Google. Hak admin dan agen tidak dapat dipilih melalui halaman ini.'}</p>
      <div className="login-switch">{staffOnly ? <Link to="/login">Login pelanggan</Link> : <Link to="/staff-login">Login khusus admin / agen</Link>}</div>
    </section>
  </main>;
}
