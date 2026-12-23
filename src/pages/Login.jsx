import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext.jsx';

export default function Login() {
  const { session, signIn } = useAuth();
  const navigate = useNavigate();
  const [email,setEmail] = useState('');
  const [password,setPassword] = useState('');
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState('');
  if (session) return <Navigate to="/" replace />;
  async function submit(e) {
    e.preventDefault(); setError(''); setBusy(true);
    try { await signIn(email.trim(), password); navigate('/', { replace:true }); }
    catch (err) { setError(err.message || 'Login gagal. Periksa email dan password.'); }
    finally { setBusy(false); }
  }
  return <main className="login-wrap"><form className="login-card" onSubmit={submit}>
    <div className="brand large">DAMRI<span>2026</span></div><p className="eyebrow">PORTAL AKSES</p><h1>Masuk ke akun</h1><p className="muted">Gunakan email dan password yang terdaftar.</p>
    <label>Email<input type="email" autoComplete="username" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="nama@email.com" /></label>
    <label>Password<input type="password" autoComplete="current-password" required minLength="6" value={password} onChange={e=>setPassword(e.target.value)} placeholder="Masukkan password" /></label>
    {error && <div className="error" role="alert">{error}</div>}
    <button className="primary" disabled={busy}>{busy ? 'Memproses…' : 'Masuk'}</button>
    <p className="footnote">Akses admin dan agen ditentukan dari peran akun di database, bukan dari pilihan pada halaman login.</p>
  </form></main>;
}