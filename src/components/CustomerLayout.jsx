import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { BusFront, Ticket, Search, UserRound, LogOut, ShieldCheck } from 'lucide-react';
import { useAuth } from '../auth/AuthContext.jsx';
export default function CustomerLayout(){
 const {profile,signOut}=useAuth(); const nav=useNavigate();
 async function exit(){await signOut();nav('/login');}
 return <div className="app-shell"><header className="app-header"><NavLink to="/" className="brand-mark"><span className="brand-icon"><BusFront size={23}/></span><span>DAMRI<small>2026 • TICKETING</small></span></NavLink><nav className="main-nav"><NavLink to="/">Beranda</NavLink><NavLink to="/cari">Cari Tiket</NavLink><NavLink to="/tiket">E-Tiket</NavLink>{profile?.role==='agent'&&<NavLink to="/agen">Penjualan Agen</NavLink>}{profile?.role==='admin'&&<NavLink to="/admin">Admin</NavLink>}</nav><div className="header-user"><span>{profile?.full_name||'Pengguna'}</span><button className="icon-button" onClick={exit} title="Keluar"><LogOut size={17}/></button></div></header><main className="page-wrap"><Outlet/></main><footer className="app-footer">© {new Date().getFullYear()} DAMRI-2026 <span>Layanan pemesanan dan penjualan tiket</span></footer></div>
}
