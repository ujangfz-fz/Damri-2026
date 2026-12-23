import { useCallback, useEffect, useState } from 'react';
import { Navigate, Link } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { useAuth } from '../auth/AuthContext.jsx';

const tabs = ['Ringkasan','Armada','Rute','Tarif','Jadwal','Pengguna'];
const money = value => new Intl.NumberFormat('id-ID',{style:'currency',currency:'IDR',maximumFractionDigits:0}).format(Number(value||0));
const field = (label, name, value, onChange, type='text', extra={}) => <label className="field">{label}<input name={name} type={type} value={value} onChange={e=>onChange(e.target.value)} required={extra.required!==false} min={extra.min} max={extra.max} placeholder={extra.placeholder||''}/></label>;

export default function Admin() {
  const { session, profile, loading: authLoading } = useAuth();
  const [tab,setTab] = useState('Ringkasan');
  const [data,setData] = useState({routes:[],buses:[],fares:[],schedules:[],profiles:[]});
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState('');
  const [notice,setNotice] = useState('');
  const [route,setRoute] = useState({origin:'',destination:'',via:''});
  const [bus,setBus] = useState({code:'',name:'',operator_name:'DAMRI',bus_class:'Ekonomi',seat_capacity:'40',facilities:'AC, Reclining Seat'});
  const [fare,setFare] = useState({route_id:'',bus_class:'Ekonomi',amount:'',valid_from:new Date().toISOString().slice(0,10),valid_until:''});
  const [schedule,setSchedule] = useState({bus_id:'',route_id:'',departure_at:'',arrival_at:''});

  const load = useCallback(async()=>{
    if(!supabase)return;
    setBusy(true);setError('');
    const queries=await Promise.all([
      supabase.from('routes').select('*').order('origin'),
      supabase.from('buses').select('*').order('name'),
      supabase.from('fares').select('*,routes(origin,destination)').order('created_at',{ascending:false}),
      supabase.from('schedules').select('*,routes(origin,destination),buses(name,code)').order('departure_at',{ascending:false}).limit(100),
      supabase.from('profiles').select('id,full_name,phone,role,agent_code,active,created_at').order('created_at',{ascending:false})
    ]);
    const failed=queries.find(x=>x.error);
    if(failed)setError(failed.error.message);
    else setData({routes:queries[0].data||[],buses:queries[1].data||[],fares:queries[2].data||[],schedules:queries[3].data||[],profiles:queries[4].data||[]});
    setBusy(false);
  },[]);
  useEffect(()=>{if(profile?.role==='admin')load()},[profile,load]);

  if(authLoading)return <main className="center">Memeriksa akses…</main>;
  if(!session)return <Navigate to="/login" replace/>;
  if(profile?.role!=='admin')return <main className="center"><section><h2>Akses admin diperlukan</h2><p>Akun ini tidak memiliki hak administrator.</p><Link to="/">Kembali</Link></section></main>;

  async function run(action,success) {
    setError('');setNotice('');setBusy(true);
    try { await action();setNotice(success);await load(); }
    catch(e){setError(e.message||'Operasi gagal.');}
    finally{setBusy(false);}
  }
  async function addRoute(e){e.preventDefault();await run(async()=>{const{error}=await supabase.from('routes').insert({origin:route.origin.trim(),destination:route.destination.trim(),via:route.via.split(',').map(x=>x.trim()).filter(Boolean)});if(error)throw error;setRoute({origin:'',destination:'',via:''})},'Rute berhasil ditambahkan. Rute ini langsung tersedia untuk penjadwalan dan tarif.')}
  async function addBus(e){e.preventDefault();await run(async()=>{const{error}=await supabase.from('buses').insert({...bus,seat_capacity:Number(bus.seat_capacity),facilities:bus.facilities.split(',').map(x=>x.trim()).filter(Boolean)});if(error)throw error;setBus({code:'',name:'',operator_name:'DAMRI',bus_class:'Ekonomi',seat_capacity:'40',facilities:'AC, Reclining Seat'})},'Armada berhasil ditambahkan.')}
  async function addFare(e){e.preventDefault();await run(async()=>{const{error}=await supabase.from('fares').insert({route_id:fare.route_id,bus_class:fare.bus_class,amount:Number(fare.amount),valid_from:fare.valid_from,valid_until:fare.valid_until||null});if(error)throw error;setFare({...fare,amount:'',valid_until:''})},'Tarif berhasil disimpan dan terhubung ke rute.')}
  async function addSchedule(e){e.preventDefault();await run(async()=>{const{error}=await supabase.from('schedules').insert({bus_id:schedule.bus_id,route_id:schedule.route_id,departure_at:new Date(schedule.departure_at).toISOString(),arrival_at:schedule.arrival_at?new Date(schedule.arrival_at).toISOString():null});if(error)throw error;setSchedule({bus_id:'',route_id:'',departure_at:'',arrival_at:''})},'Jadwal berhasil dibuat.')}
  async function toggleActive(table,row){await run(async()=>{const{error}=await supabase.from(table).update({active:!row.active}).eq('id',row.id);if(error)throw error},'Status data berhasil diperbarui.')}
  async function changeRole(row,role){await run(async()=>{const{error}=await supabase.from('profiles').update({role}).eq('id',row.id);if(error)throw error},'Peran pengguna berhasil diperbarui.')}
  async function remove(table,row){if(!window.confirm('Hapus data ini? Data yang sudah dipakai transaksi mungkin tidak dapat dihapus.'))return;await run(async()=>{const{error}=await supabase.from(table).delete().eq('id',row.id);if(error)throw error},'Data berhasil dihapus.')}
  const counts=[['Armada',data.buses.length],['Rute',data.routes.length],['Tarif',data.fares.length],['Jadwal',data.schedules.length],['Pengguna',data.profiles.length]];
  return <main className="admin-shell">
    <header className="admin-head"><div><Link to="/" className="back-link">← Beranda</Link><div className="brand">DAMRI<span>2026</span></div></div><div className="admin-user"><b>Administrator</b><small>{profile.full_name||session.user.email}</small></div></header>
    <section className="admin-banner"><small>PANEL PENGELOLAAN</small><h1>Administrasi Operasional</h1><p>Kelola armada, rute, tarif, jadwal, dan akun dalam satu database.</p></section>
    <nav className="admin-tabs">{tabs.map(x=><button key={x} className={tab===x?'active':''} onClick={()=>setTab(x)}>{x}</button>)}</nav>
    {error&&<div className="admin-alert error">{error}</div>}{notice&&<div className="admin-alert success">{notice}</div>}
    {tab==='Ringkasan'&&<><div className="stat-grid">{counts.map(([a,b])=><article key={a}><small>{a}</small><strong>{b}</strong></article>)}</div><section className="admin-panel"><h2>Alur pengelolaan data</h2><p>1. Tambahkan rute asal dan tujuan. 2. Tambahkan armada dan kapasitas kursi. 3. Tetapkan tarif berdasarkan rute dan kelas bus. 4. Buat jadwal dengan memilih armada serta rute yang sudah tersedia.</p><p className="muted">Data ini menjadi satu sumber untuk modul penjualan agen dan pencarian tiket.</p><button className="outline" onClick={load} disabled={busy}>{busy?'Memuat…':'Muat ulang data'}</button></section></>}
    {tab==='Armada'&&<><form className="admin-panel form-grid" onSubmit={addBus}><h2 className="wide">Tambah armada bus</h2>{field('Kode armada','code',bus.code,v=>setBus({...bus,code:v}))}{field('Nama bus','name',bus.name,v=>setBus({...bus,name:v}))}{field('Nama operator','operator_name',bus.operator_name,v=>setBus({...bus,operator_name:v}))}<label className="field">Kelas bus<select value={bus.bus_class} onChange={e=>setBus({...bus,bus_class:e.target.value})}><option>Ekonomi</option><option>Bisnis</option><option>Executive</option><option>Royal</option></select></label>{field('Kapasitas kursi','seat_capacity',bus.seat_capacity,v=>setBus({...bus,seat_capacity:v}),'number',{min:1,max:100})}<label className="field wide">Fasilitas (pisahkan dengan koma)<input value={bus.facilities} onChange={e=>setBus({...bus,facilities:e.target.value})}/></label><button className="primary wide" disabled={busy}>Simpan armada</button></form><div className="admin-panel"><h2>Daftar armada</h2><div className="table-wrap"><table><thead><tr><th>Kode / Nama</th><th>Kelas</th><th>Kapasitas</th><th>Status</th><th>Aksi</th></tr></thead><tbody>{data.buses.map(x=><tr key={x.id}><td><b>{x.code}</b><small>{x.name} · {x.operator_name}</small></td><td>{x.bus_class}</td><td>{x.seat_capacity} kursi</td><td>{x.active?'Aktif':'Nonaktif'}</td><td><button className="text-btn" onClick={()=>toggleActive('buses',x)}>{x.active?'Nonaktifkan':'Aktifkan'}</button> <button className="text-btn danger-text" onClick={()=>remove('buses',x)}>Hapus</button></td></tr>)}</tbody></table></div></div></>}
    {tab==='Rute'&&<><form className="admin-panel form-grid" onSubmit={addRoute}><h2 className="wide">Tambah rute perjalanan</h2>{field('Kota asal','origin',route.origin,v=>setRoute({...route,origin:v}))}{field('Kota tujuan','destination',route.destination,v=>setRoute({...route,destination:v}))}<label className="field wide">Kota yang dilewati (opsional, pisahkan koma)<input value={route.via} onChange={e=>setRoute({...route,via:e.target.value})}/></label><button className="primary wide" disabled={busy}>Simpan rute</button></form><div className="admin-panel"><h2>Daftar rute</h2><div className="table-wrap"><table><thead><tr><th>Asal</th><th>Tujuan</th><th>Via</th><th>Status</th><th>Aksi</th></tr></thead><tbody>{data.routes.map(x=><tr key={x.id}><td>{x.origin}</td><td>{x.destination}</td><td>{(x.via||[]).join(', ')||'—'}</td><td>{x.active?'Aktif':'Nonaktif'}</td><td><button className="text-btn" onClick={()=>toggleActive('routes',x)}>{x.active?'Nonaktifkan':'Aktifkan'}</button> <button className="text-btn danger-text" onClick={()=>remove('routes',x)}>Hapus</button></td></tr>)}</tbody></table></div></div></>}
    {tab==='Tarif'&&<><form className="admin-panel form-grid" onSubmit={addFare}><h2 className="wide">Tetapkan tarif rute</h2><label className="field wide">Rute<select required value={fare.route_id} onChange={e=>setFare({...fare,route_id:e.target.value})}><option value="">Pilih rute</option>{data.routes.filter(x=>x.active).map(x=><option key={x.id} value={x.id}>{x.origin} → {x.destination}</option>)}</select></label><label className="field">Kelas bus<select value={fare.bus_class} onChange={e=>setFare({...fare,bus_class:e.target.value})}><option>Ekonomi</option><option>Bisnis</option><option>Executive</option><option>Royal</option></select></label>{field('Harga tiket (Rp)','amount',fare.amount,v=>setFare({...fare,amount:v}),'number',{min:0})}{field('Berlaku mulai','valid_from',fare.valid_from,v=>setFare({...fare,valid_from:v}),'date')}{field('Berlaku sampai (opsional)','valid_until',fare.valid_until,v=>setFare({...fare,valid_until:v}),'date',{required:false})}<button className="primary wide" disabled={busy||!data.routes.length}>Simpan tarif</button></form><div className="admin-panel"><h2>Daftar tarif</h2><div className="table-wrap"><table><thead><tr><th>Rute</th><th>Kelas</th><th>Tarif</th><th>Masa berlaku</th><th>Status</th></tr></thead><tbody>{data.fares.map(x=><tr key={x.id}><td>{x.routes?.origin} → {x.routes?.destination}</td><td>{x.bus_class}</td><td><b>{money(x.amount)}</b></td><td>{x.valid_from} – {x.valid_until||'seterusnya'}</td><td>{x.active?'Aktif':'Nonaktif'}</td></tr>)}</tbody></table></div></div></>}
    {tab==='Jadwal'&&<><form className="admin-panel form-grid" onSubmit={addSchedule}><h2 className="wide">Buat jadwal keberangkatan</h2><label className="field">Armada<select required value={schedule.bus_id} onChange={e=>setSchedule({...schedule,bus_id:e.target.value})}><option value="">Pilih bus</option>{data.buses.filter(x=>x.active).map(x=><option key={x.id} value={x.id}>{x.code} · {x.name} ({x.seat_capacity} kursi)</option>)}</select></label><label className="field">Rute<select required value={schedule.route_id} onChange={e=>setSchedule({...schedule,route_id:e.target.value})}><option value="">Pilih rute</option>{data.routes.filter(x=>x.active).map(x=><option key={x.id} value={x.id}>{x.origin} → {x.destination}</option>)}</select></label>{field('Waktu berangkat','departure_at',schedule.departure_at,v=>setSchedule({...schedule,departure_at:v}),'datetime-local')}{field('Waktu tiba (opsional)','arrival_at',schedule.arrival_at,v=>setSchedule({...schedule,arrival_at:v}),'datetime-local',{required:false})}<button className="primary wide" disabled={busy||!data.buses.length||!data.routes.length}>Simpan jadwal</button></form><div className="admin-panel"><h2>Jadwal perjalanan</h2><div className="table-wrap"><table><thead><tr><th>Waktu</th><th>Bus</th><th>Rute</th><th>Status</th></tr></thead><tbody>{data.schedules.map(x=><tr key={x.id}><td>{new Date(x.departure_at).toLocaleString('id-ID')}</td><td>{x.buses?.code} · {x.buses?.name}</td><td>{x.routes?.origin} → {x.routes?.destination}</td><td>{x.status}</td></tr>)}</tbody></table></div></div></>}
    {tab==='Pengguna'&&<div className="admin-panel"><h2>Manajemen pengguna</h2><p className="muted">Buat akun melalui Supabase Authentication. Setelah akun terdaftar, atur peran di sini.</p><div className="table-wrap"><table><thead><tr><th>Nama</th><th>Telepon</th><th>Peran</th><th>Status</th></tr></thead><tbody>{data.profiles.map(x=><tr key={x.id}><td><b>{x.full_name||'Belum diisi'}</b><small>{x.id}</small></td><td>{x.phone||'—'}</td><td><select value={x.role} onChange={e=>changeRole(x,e.target.value)}><option value="customer">Customer</option><option value="agent">Agen</option><option value="admin">Admin</option></select></td><td>{x.active?'Aktif':'Nonaktif'}</td></tr>)}</tbody></table></div></div>}
    <footer className="admin-foot">DAMRI-2026 · Panel Admin · {busy?'Memproses data…':'Data tersimpan di Supabase'}</footer>
  </main>;
}