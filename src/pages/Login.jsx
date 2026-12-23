import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext.jsx';
export default function Login(){
 const {session,signIn,signUp}=useAuth(),navigate=useNavigate();
 const [mode,setMode]=useState('login'),[name,setName]=useState(''),[phone,setPhone]=useState(''),[email,setEmail]=useState(''),[password,setPassword]=useState(''),[busy,setBusy]=useState(false),[error,setError]=useState(''),[success,setSuccess]=useState('');
 if(session)return <Navigate to="/" replace/>;
 async function submit(e){e.preventDefault();setError('');setSuccess('');setBusy(true);try{if(mode==='login'){await signIn(email.trim(),password);navigate('/',{replace:true});}else{const result=await signUp({name:name.trim(),phone:phone.trim(),email:email.trim(),password});if(result.data.session)navigate('/',{replace:true});else setSuccess('Pendaftaran berhasil. Periksa email untuk verifikasi sebelum masuk.');}}catch(err){setError(err.message||'Proses gagal. Periksa kembali data Anda.');}finally{setBusy(false);}}
 return <main className="login-wrap"><form className="login-card" onSubmit={submit}><div className="brand large">DAMRI<span>2026</span></div><p className="eyebrow">PORTAL AKSES</p><h1>{mode==='login'?'Masuk ke akun':'Buat akun baru'}</h1><p className="muted">{mode==='login'?'Gunakan email dan password yang terdaftar.':'Daftar sebagai pelanggan untuk memulai pemesanan.'}</p>
 {mode==='register'&&<><label>Nama lengkap<input required value={name} onChange={e=>setName(e.target.value)} autoComplete="name" placeholder="Nama sesuai identitas"/></label><label>Nomor HP<input value={phone} onChange={e=>setPhone(e.target.value)} autoComplete="tel" placeholder="08xxxxxxxxxx"/></label></>}
 <label>Email<input type="email" autoComplete="username" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="nama@email.com"/></label>
 <label>Password<input type="password" autoComplete={mode==='login'?'current-password':'new-password'} required minLength="6" value={password} onChange={e=>setPassword(e.target.value)} placeholder="Minimal 6 karakter"/></label>
 {error&&<div className="error" role="alert">{error}</div>}{success&&<div className="admin-alert success" role="status">{success}</div>}
 <button className="primary" disabled={busy}>{busy?'Memproses…':mode==='login'?'Masuk':'Daftar akun'}</button>
 <button type="button" className="auth-switch" onClick={()=>{setMode(mode==='login'?'register':'login');setError('');setSuccess('');}}>{mode==='login'?'Belum punya akun? Daftar sekarang':'Sudah punya akun? Masuk'}</button>
 <p className="footnote">Akses admin dan agen ditentukan oleh peran akun di database. Pendaftaran mandiri hanya membuat akun pelanggan.</p></form></main>;
}
