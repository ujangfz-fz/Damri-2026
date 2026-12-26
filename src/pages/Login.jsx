import { useState } from 'react';
import { Navigate, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext.jsx';

export default function Login({ staffRole = null }) {
  const { session, profile, signInStaff, signInWithGoogle, signOut } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const isStaffLogin = staffRole === 'admin' || staffRole === 'agent';
  const roleLabel = staffRole === 'admin' ? 'administrator' : 'agen';

  if (session && profile) {
    if (isStaffLogin && profile.role === staffRole) {
      return <Navigate to={staffRole === 'admin' ? '/admin' : '/agen'} replace />;
    }
    if (!isStaffLogin && profile.role === 'customer') return <Navigate to="/" replace />;
    if (isStaffLogin && ['admin', 'agent'].includes(profile.role) && profile.role !== staffRole) {
      return <Navigate to={profile.role === 'admin' ? '/admin/login' : '/agen/login'} replace />;
    }
  }

  async function googleLogin() {
    setBusy(true); setError('');
    try { await signInWithGoogle(); }
    catch (err) { setError(err.message || 'Login Google gagal.'); setBusy(false); }
  }

  async function staffLogin(event) {
    event.preventDefault(); setBusy(true); setError('');
    try {
      const result = await signInStaff(email.trim(), password);
      if (result.staff.role !== staffRole) {
        await signOut();
        throw new Error(staffRole === 'admin'
          ? 'Akun ini bukan admin. Silakan gunakan halaman login agen.'
          : 'Akun ini bukan agen. Silakan gunakan halaman login admin.');
      }
      navigate(staffRole === 'admin' ? '/admin' : '/agen', { replace: true });
    } catch (err) {
      setError(err.message || 'Email atau password tidak valid.');
      setBusy(false);
    }
  }

  return <main className="login-wrap">
    <section className="login-card">
      <div className="brand large">DAMRI<span>2026</span></div>
      <p className="eyebrow">PORTAL {isStaffLogin ? staffRole.toUpperCase() : 'PELANGGAN'}</p>
      <h1>{staffRole === 'admin' ? 'Login administrator' : staffRole === 'agent' ? 'Login agen' : 'Masuk dan pesan tiket'}</h1>
      <p className="muted">{isStaffLogin
        ? 'Gunakan email dan password akun petugas yang telah didaftarkan dan diberi role yang sesuai oleh administrator.'
        : 'Masuk dengan akun Google untuk mencari jadwal dan memesan tiket DAMRI.'}</p>
      {isStaffLogin ? <form onSubmit={staffLogin}>
        <label>Email {roleLabel}<input type="email" autoComplete="username" required value={email} onChange={e=>setEmail(e.target.value)} placeholder={staffRole === 'admin' ? 'admin@damri.id' : 'agen@damri.id'}/></label>
        <label>Password<input type="password" autoComplete="current-password" required value={password} onChange={e=>setPassword(e.target.value)} placeholder="Password akun"/></label>
        {error && <div className="error" role="alert">{error}</div>}
        <button className="primary" disabled={busy}>{busy ? 'Memeriksa akun…' : staffRole === 'admin' ? 'Masuk sebagai admin' : 'Masuk sebagai agen'}</button>
      </form> : <>
        {error && <div className="error" role="alert">{error}</div>}
        <button className="primary google-login" type="button" disabled={busy} onClick={googleLogin}>{busy ? 'Menghubungkan ke Google…' : 'Lanjutkan dengan Google'}</button>
      </>}
      <p className="footnote">{isStaffLogin
        ? 'Akun petugas dibuat melalui Supabase Authentication. Role admin dan agen ditetapkan oleh administrator, bukan dipilih melalui halaman login.'
        : 'Akun pelanggan dibuat otomatis saat pertama kali masuk dengan Google. Halaman ini khusus untuk pelanggan.'}</p>
      {isStaffLogin && <div className="login-switch">
        {staffRole === 'admin' ? <Link to="/agen/login">Login khusus agen</Link> : <Link to="/admin/login">Login khusus admin</Link>}
      </div>}
    </section>
  </main>;
}
