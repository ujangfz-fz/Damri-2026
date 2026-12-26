import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, ArrowLeftRight, BusFront, CalendarDays, Users, MapPin, Wifi, Snowflake, Armchair, Luggage, CheckCircle2, CreditCard, Ticket, Search, Clock3, ShieldCheck } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useBooking } from '../components/BookingContext.jsx';
import { useAuth } from '../auth/AuthContext.jsx';

const money=n=>new Intl.NumberFormat('id-ID',{style:'currency',currency:'IDR',maximumFractionDigits:0}).format(Number(n||0));
const dateText=d=>d?new Date(d+'T00:00:00').toLocaleDateString('id-ID',{day:'2-digit',month:'long',year:'numeric'}):'-';
const fallbackBuses=[
 {id:'demo-1',code:'DMR-001',name:'DAMRI Executive',operator_name:'DAMRI',bus_class:'Executive',seat_capacity:30,facilities:['AC','WiFi','Reclining Seat']},
 {id:'demo-2',code:'DMR-002',name:'DAMRI Bisnis',operator_name:'DAMRI',bus_class:'Bisnis',seat_capacity:36,facilities:['AC','Bagasi Besar']},
 {id:'demo-3',code:'DMR-003',name:'DAMRI Ekonomi',operator_name:'DAMRI',bus_class:'Ekonomi',seat_capacity:42,facilities:['AC']}
];
function PageTitle({eyebrow,title,description}){return <div className="page-title"><div><span className="eyebrow">{eyebrow}</span><h1>{title}</h1><p>{description}</p></div></div>}
function Notice({children,tone='info'}){return <div className={'notice-box '+tone}>{children}</div>}
function SearchFields({value,onChange,submit,label='Cari Bus'}) {
 const [routes,setRoutes]=useState([]),[routeLoading,setRouteLoading]=useState(!!supabase),[routeError,setRouteError]=useState('');
 useEffect(()=>{let active=true;(async()=>{if(!supabase){setRouteLoading(false);return;}setRouteLoading(true);setRouteError('');const{data,error}=await supabase.from('routes').select('origin,destination').eq('active',true).order('origin');if(!active)return;if(error)setRouteError(error.message);else setRoutes(data||[]);setRouteLoading(false);})();return()=>{active=false}},[]);
 const demoCities=['Jakarta','Bandung','Purwokerto','Yogyakarta','Semarang','Surabaya'];
 const origins=supabase?[...new Set(routes.map(r=>r.origin))]:demoCities;
 const destinations=supabase?[...new Set(routes.filter(r=>r.origin===value.origin).map(r=>r.destination))]:demoCities.filter(x=>x!==value.origin);
 return <form className="search-panel" onSubmit={submit}>
 <label>Kota Asal<div className="field-icon"><MapPin size={17}/><select required disabled={routeLoading||!!supabase&&!origins.length} value={value.origin} onChange={e=>onChange({...value,origin:e.target.value,destination:''})}><option value="">{routeLoading?'Memuat rute…':origins.length?'Pilih kota asal':'Belum ada rute aktif'}</option>{origins.map(x=><option key={x}>{x}</option>)}</select></div>{routeError&&<small className="error">{routeError}</small>}</label>
 <button className="swap-button" type="button" title="Tukar kota" disabled={!value.origin||!value.destination} onClick={()=>onChange({...value,origin:value.destination,destination:value.origin})}><ArrowLeftRight size={18}/></button>
 <label>Kota Tujuan<div className="field-icon"><MapPin size={17}/><select required disabled={routeLoading||!value.origin||!!supabase&&!destinations.length} value={value.destination} onChange={e=>onChange({...value,destination:e.target.value})}><option value="">{!value.origin?'Pilih asal dahulu':routeLoading?'Memuat rute…':destinations.length?'Pilih kota tujuan':'Tujuan belum tersedia'}</option>{destinations.map(x=><option key={x}>{x}</option>)}</select></div></label>
 <label>Tanggal Berangkat<div className="field-icon"><CalendarDays size={17}/><input type="date" min={new Date().toISOString().slice(0,10)} required value={value.date} onChange={e=>onChange({...value,date:e.target.value})}/></div></label>
 <label>Penumpang<div className="field-icon"><Users size={17}/><select value={value.passengers} onChange={e=>onChange({...value,passengers:Number(e.target.value)})}>{[1,2,3,4,5,6].map(n=><option value={n} key={n}>{n} orang</option>)}</select></div></label>
 <button className="primary-button search-submit" type="submit" disabled={routeLoading||!!supabase&&(!origins.length||!value.destination)}><Search size={18}/>{label}</button>
 </form>
}
export function HomePage(){const {draft,update}=useBooking();const nav=useNavigate();const [search,setSearch]=useState(draft.search);function go(e){e.preventDefault();update({search,schedule:null,bus:null,route:null,seats:[],passengers:[],booking:null,bookingId:null,channel:'web'});nav('/bus');}return <><section className="hero"><div className="hero-copy"><span className="eyebrow light">PERJALANAN LEBIH MUDAH</span><h1>Temukan perjalanan<br/><em>terbaik bersama DAMRI.</em></h1><p>Pesan tiket bus antarkota dengan proses yang praktis, nyaman, dan terencana.</p><div className="hero-points"><span><ShieldCheck size={17}/> Pemesanan terarah</span><span><Ticket size={17}/> E-tiket tersimpan</span></div></div><div className="hero-art"><div className="hero-orbit"></div><div className="hero-bus"><BusFront size={112}/></div><div className="hero-route"><span>JAKARTA</span><ArrowRight size={22}/><span>INDONESIA</span></div></div></section><section className="search-section"><div className="section-heading"><div><span className="eyebrow">MULAI PERJALANAN</span><h2>Cari tiket bus</h2></div><span className="muted">Pilih rute dan tanggal keberangkatan</span></div><SearchFields value={search} onChange={setSearch} submit={go}/></section><section className="feature-grid"><article><span className="feature-icon"><Search/></span><h3>Pencarian rute</h3><p>Temukan jadwal dan tarif berdasarkan kota asal, tujuan, serta tanggal.</p></article><article><span className="feature-icon"><Armchair/></span><h3>Pilih tempat duduk</h3><p>Atur kursi sesuai kebutuhan dengan tata letak 2 | lorong | 2.</p></article><article><span className="feature-icon"><Ticket/></span><h3>E-tiket digital</h3><p>Ringkasan perjalanan tersimpan setelah proses pemesanan.</p></article></section></>}
export function SearchPage(){const {draft,update}=useBooking();const [search,setSearch]=useState(draft.search);const nav=useNavigate();function go(e){e.preventDefault();update({search,schedule:null,bus:null,route:null,seats:[],passengers:[],booking:null,bookingId:null,channel:'web'});nav('/bus');}return <><PageTitle eyebrow="PENCARIAN" title="Cari tiket bus" description="Masukkan kota asal, tujuan, tanggal, dan jumlah penumpang."/><SearchFields value={search} onChange={setSearch} submit={go}/></>}
export function BusPage(){const {draft,update}=useBooking();const nav=useNavigate();const [items,setItems]=useState([]),[loading,setLoading]=useState(true),[error,setError]=useState(''),[maxPrice,setMaxPrice]=useState(2000000),[classFilter,setClassFilter]=useState(''),[facility,setFacility]=useState('');useEffect(()=>{let active=true;(async()=>{setLoading(true);setError('');if(!draft.search.origin||!draft.search.destination||!draft.search.date){setLoading(false);return;}if(!supabase){setItems(fallbackBuses.map((b,i)=>({...b,price:[1250000,850000,550000][i],time:['08:00','12:30','16:15'][i],schedule:null,route:null})));setLoading(false);return;}const {data:routes,error:rErr}=await supabase.from('routes').select('*').eq('origin',draft.search.origin).eq('destination',draft.search.destination).eq('active',true);if(rErr){if(active)setError(rErr.message);setLoading(false);return;}const route=routes?.[0];if(!route){setItems([]);setLoading(false);return;}const start=draft.search.date+'T00:00:00';const end=new Date(new Date(start).getTime()+86400000).toISOString();const {data:schedules,error:sErr}=await supabase.from('schedules').select('*').eq('route_id',route.id).eq('status','open').gte('departure_at',start).lt('departure_at',end).order('departure_at');if(sErr){if(active)setError(sErr.message);setLoading(false);return;}const busIds=[...new Set((schedules||[]).map(s=>s.bus_id))];const {data:buses}=busIds.length?await supabase.from('buses').select('*').in('id',busIds).eq('active',true):{data:[]};const {data:fares}=await supabase.from('fares').select('*').eq('route_id',route.id).eq('active',true);const list=(schedules||[]).map(s=>{const bus=(buses||[]).find(b=>b.id===s.bus_id);if(!bus)return null;const fare=(fares||[]).filter(f=>f.bus_class===bus.bus_class&&f.valid_from<=draft.search.date&&(!f.valid_until||f.valid_until>=draft.search.date)).sort((a,b)=>b.valid_from.localeCompare(a.valid_from))[0];return {...s,bus,route,price:Number(fare?.amount||0),time:new Date(s.departure_at).toLocaleTimeString('id-ID',{hour:'2-digit',minute:'2-digit'})};}).filter(Boolean);if(active)setItems(list);setLoading(false);})();return()=>{active=false}},[draft.search]);const filtered=items.filter(x=>(!classFilter||x.bus.bus_class===classFilter)&&(!facility||(x.bus.facilities||[]).includes(facility))&&x.price<=maxPrice);function choose(item){update({schedule:item.id==='demo-1'?null:item,bus:item.bus,route:item.route||null,fare:item.price,seats:[],passengers:[],booking:null});nav('/kursi');}return <><PageTitle eyebrow="HASIL PENCARIAN" title="Pilih bus Anda" description={<>{draft.search.origin||'Asal'} → {draft.search.destination||'Tujuan'} · {dateText(draft.search.date)} · {draft.search.passengers} penumpang</>}/><div className="result-toolbar"><Link to="/cari" className="text-link">Ubah pencarian</Link><span>{filtered.length} pilihan perjalanan</span></div><div className="results-layout"><aside className="filter-card"><h3>Filter perjalanan</h3><label>Harga maksimal <strong>{money(maxPrice)}</strong><input type="range" min="0" max="2000000" step="50000" value={maxPrice} onChange={e=>setMaxPrice(Number(e.target.value))}/></label><label>Kelas bus<select value={classFilter} onChange={e=>setClassFilter(e.target.value)}><option value="">Semua kelas</option>{['Ekonomi','Bisnis','Executive'].map(x=><option key={x}>{x}</option>)}</select></label><label>Fasilitas<select value={facility} onChange={e=>setFacility(e.target.value)}><option value="">Semua fasilitas</option>{['AC','WiFi','Reclining Seat','Bagasi Besar'].map(x=><option key={x}>{x}</option>)}</select></label></aside><div className="bus-results">{loading?<Notice>Memuat jadwal dan tarif...</Notice>:error?<Notice tone="error">{error}</Notice>:!filtered.length?<Notice>Tidak ada jadwal aktif untuk rute dan tanggal ini. Pastikan admin sudah mengisi rute, jadwal, dan tarif.</Notice>:filtered.map(item=><article className="bus-card" key={item.id}><div className="bus-symbol"><BusFront size={30}/></div><div className="bus-info"><div className="bus-heading"><h3>{item.bus.operator_name||'DAMRI'} · {item.bus.name}</h3><span className="class-pill">{item.bus.bus_class}</span></div><div className="route-time"><strong>{item.time}</strong><span>{draft.search.origin} → {draft.search.destination}</span></div><div className="facility-list">{(item.bus.facilities||[]).map(x=><span key={x}>{x}</span>)}<span>{item.bus.seat_capacity} kursi</span></div></div><div className="bus-price"><span>Mulai dari</span><strong>{item.price?money(item.price):'Tarif belum tersedia'}</strong><button className="primary-button" disabled={!item.price} onClick={()=>choose(item)}>Pilih kursi <ArrowRight size={16}/></button></div></article>)}</div></div></>}
function requireDraft(draft,nav,step){useEffect(()=>{if(!draft.bus)nav('/bus',{replace:true});},[]);}
export function SeatsPage(){
 const {draft,update}=useBooking();const nav=useNavigate();const capacity=draft.bus?.seat_capacity||30;
 const [seats,setSeats]=useState(draft.seats||[]),[reserved,setReserved]=useState([]),[seatError,setSeatError]=useState('');
 useEffect(()=>{if(!draft.bus)nav('/bus',{replace:true});},[]);
 useEffect(()=>{if(!supabase||!draft.schedule?.id)return;let active=true;
  const load=async()=>{const{data,error}=await supabase.rpc('get_schedule_reserved_seats',{p_schedule_id:draft.schedule.id});if(!active)return;if(error)setSeatError(error.message);else{setReserved(data||[]);setSeatError('');}};
  load();const timer=window.setInterval(load,8000);return()=>{active=false;window.clearInterval(timer)};
 },[draft.schedule?.id]);
 const occupied=useMemo(()=>new Set(reserved),[reserved]);const rows=Math.ceil(capacity/4);
 const seatNames=Array.from({length:capacity},(_,i)=>(Math.floor(i/4)+1)+['A','B','C','D'][i%4]);
 function toggle(name){if(occupied.has(name))return;setSeats(old=>old.includes(name)?old.filter(x=>x!==name):old.length>=Number(draft.search.passengers)?old:[...old,name]);}
 function proceed(){if(seats.length!==Number(draft.search.passengers)){alert('Pilih '+draft.search.passengers+' kursi terlebih dahulu.');return;}update({seats,passengers:[]});nav('/penumpang');}
 return <><PageTitle eyebrow="PEMILIHAN KURSI" title="Pilih tempat duduk" description="Tata letak bus 2 kursi di kiri, lorong, dan 2 kursi di kanan."/>
 <div className="seat-layout"><div className="seat-bus"><div className="driver">DEPAN BUS <span>SUPIR</span></div><div className="seat-grid">
 {Array.from({length:rows},(_,r)=><div className="seat-row" key={r}><div className="seat-pair">{['A','B'].map(l=>{const name=(r+1)+l;return seatNames.includes(name)?<button key={name} disabled={occupied.has(name)} className={'seat '+(occupied.has(name)?'taken':seats.includes(name)?'selected':'')} onClick={()=>toggle(name)}>{name}</button>:null})}</div><div className="aisle">{r+1}</div><div className="seat-pair">{['C','D'].map(l=>{const name=(r+1)+l;return seatNames.includes(name)?<button key={name} disabled={occupied.has(name)} className={'seat '+(occupied.has(name)?'taken':seats.includes(name)?'selected':'')} onClick={()=>toggle(name)}>{name}</button>:null})}</div></div>)}
 </div><div className="seat-legend"><span><i/> Tersedia</span><span><i className="chosen"/> Dipilih</span><span><i className="taken"/> Ditahan / terjual</span></div></div>
 <aside className="seat-summary"><h3>Ringkasan kursi</h3><p>{draft.bus?.name} · {draft.bus?.bus_class}</p><strong>{seats.length} / {draft.search.passengers} kursi dipilih</strong><div className="selected-seat-list">{seats.length?seats.join(', '):'Belum ada kursi dipilih'}</div><div className="summary-price">{money((draft.fare||0)*draft.search.passengers)}</div>
 {seatError&&<Notice tone="warning">Status kursi belum dapat dimuat: {seatError}</Notice>}
 <button className="primary-button full" onClick={proceed}>Lanjut data penumpang</button>
 <Notice tone="info">Status kursi diperbarui berkala. Kursi baru benar-benar terkunci setelah transaksi dibuat; sistem akan menolak kursi yang lebih dulu dipesan pengguna lain.</Notice></aside></div></>}
export function PassengerPage(){const {draft,update}=useBooking();const nav=useNavigate();const [forms,setForms]=useState(draft.passengers?.length?draft.passengers:draft.seats.map(seat=>({seat,name:'',identity:'',phone:'',email:''})));useEffect(()=>{if(!draft.bus||draft.seats.length!==Number(draft.search.passengers))nav('/kursi',{replace:true});},[]);function change(i,key,value){setForms(old=>old.map((x,j)=>i===j?{...x,[key]:value}:x));}function submit(e){e.preventDefault();update({passengers:forms,paymentMethod:'',booking:null});nav('/pembayaran');}return <><PageTitle eyebrow="DATA PENUMPANG" title="Lengkapi data penumpang" description="Isi data sesuai identitas untuk setiap kursi yang dipilih."/><form className="form-stack" onSubmit={submit}>{forms.map((p,i)=><section className="passenger-card" key={p.seat}><div className="card-heading"><h3>Penumpang {i+1}</h3><span className="class-pill">Kursi {p.seat}</span></div><div className="form-grid"><label>Nama lengkap<input required value={p.name} onChange={e=>change(i,'name',e.target.value)} placeholder="Nama sesuai identitas"/></label><label>NIK / Identitas<input value={p.identity} onChange={e=>change(i,'identity',e.target.value)} placeholder="Nomor identitas"/></label><label>Nomor HP<input required value={p.phone} onChange={e=>change(i,'phone',e.target.value)} placeholder="08xxxxxxxxxx"/></label><label>Email<input type="email" required value={p.email} onChange={e=>change(i,'email',e.target.value)} placeholder="nama@email.com"/></label></div></section>)}<div className="checkout-bar"><div><span>Total sementara</span><strong>{money((draft.fare||0)*forms.length)}</strong></div><button className="primary-button" type="submit">Lanjut pembayaran <ArrowRight size={17}/></button></div></form></>}
export function PaymentPage() {
  const { draft, update } = useBooking();
  const nav = useNavigate();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => { if (!draft.bus || !draft.passengers?.length) nav('/penumpang', { replace: true }); }, []);

  async function confirm() {
    if (!supabase || !draft.schedule?.id) {
      setError('Jadwal belum terhubung ke database. Pesanan demo tidak dapat diterbitkan sebagai tiket.');
      return;
    }
    if (busy) return;
    setBusy(true); setError('');
    try {
      const p_passengers = draft.passengers.map(p => ({
        seat: p.seat, name: p.name, identity: p.identity, phone: p.phone, email: p.email
      }));
      const { data, error: rpcError } = await supabase.rpc('create_booking', {
        p_schedule_id: draft.schedule.id,
        p_passengers,
        p_payment_method: 'WhatsApp Manual',
        p_sales_channel: draft.channel || 'web'
      });
      if (rpcError) throw rpcError;
      update({
        paymentMethod: 'Konfirmasi manual via WhatsApp',
        bookingId: data.id,
        booking: { ...data, code: data.booking_code, status: 'pending', createdAt: new Date().toISOString(), demo: false }
      });
      nav('/tiket');
    } catch (e) {
      setError(e.message || 'Pembuatan pesanan gagal. Periksa kembali kursi dan jadwal.');
    } finally { setBusy(false); }
  }

  return <>
    <PageTitle eyebrow="KONFIRMASI PESANAN" title="Lanjutkan melalui WhatsApp" description="Buat booking terlebih dahulu, lalu hubungi petugas DAMRI untuk instruksi pembayaran dan konfirmasi manual." />
    <div className="payment-grid">
      <section className="payment-card">
        <h3>Alur pembayaran</h3>
        <ol className="payment-steps">
          <li><b>Buat pesanan</b><span>Kursi ditahan maksimal 15 menit setelah booking dibuat.</span></li>
          <li><b>Buka WhatsApp resmi DAMRI</b><span>Pesan otomatis berisi kode booking, rute, kursi, dan jumlah pembayaran.</span></li>
          <li><b>Ikuti instruksi petugas</b><span>Petugas akan memberi arahan pembayaran dan meminta bukti transfer melalui percakapan.</span></li>
          <li><b>Tunggu verifikasi admin</b><span>Status lunas dan tiket berlaku hanya setelah admin memeriksa pembayaran.</span></li>
        </ol>
        <div className="notice-box warning">Jangan transfer ke rekening yang tidak dikonfirmasi petugas melalui kanal resmi. Membuka WhatsApp tidak berarti pembayaran telah diterima.</div>
      </section>
      <aside className="payment-card">
        <h3>Ringkasan pesanan</h3>
        <div className="summary-line"><span>Rute</span><strong>{draft.search.origin} → {draft.search.destination}</strong></div>
        <div className="summary-line"><span>Tanggal</span><strong>{dateText(draft.search.date)}</strong></div>
        <div className="summary-line"><span>Bus</span><strong>{draft.bus?.name}</strong></div>
        <div className="summary-line"><span>Kursi</span><strong>{draft.seats.join(', ')}</strong></div>
        <div className="summary-line"><span>Penumpang</span><strong>{draft.passengers.length}</strong></div>
        <div className="summary-line"><span>Metode</span><strong>WhatsApp · Konfirmasi manual</strong></div>
        <div className="total-line"><span>Total</span><strong>{money((draft.fare || 0) * draft.passengers.length)}</strong></div>
        {error && <Notice tone="error">{error}</Notice>}
        <button type="button" className="primary-button full" disabled={busy} onClick={confirm}>{busy ? 'Membuat pesanan…' : 'Buat pesanan & tahan kursi'}</button>
        <Notice tone="warning">Pesanan belum dibayar dan belum menjadi tiket sah. Penahanan kursi berakhir dalam 15 menit kecuali diverifikasi dan dikonfirmasi admin.</Notice>
      </aside>
    </div>
  </>;
}

export function TicketPage() {
  const { draft, reset } = useBooking();
  const nav = useNavigate();
  const [remote, setRemote] = useState(null), [loading, setLoading] = useState(false), [error, setError] = useState('');
  useEffect(() => {
    if (!draft.bookingId || !supabase) return;
    let active = true;
    setLoading(true);
    supabase.from('bookings')
      .select('*,passengers(*),payments(*),schedules(departure_at,routes(origin,destination),buses(name,code))')
      .eq('id', draft.bookingId).maybeSingle()
      .then(({ data, error }) => { if (!active) return; if (error) setError(error.message); else setRemote(data); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [draft.booking, draft.bookingId]);
  const booking = remote || draft.booking;
  if (loading && !booking) return <PageTitle eyebrow="REFERENSI BOOKING" title="Memuat booking" description="Mengambil data pesanan dari database." />;
  if (!booking) return <><PageTitle eyebrow="REFERENSI BOOKING" title="Belum ada pesanan" description="Selesaikan alur pemesanan untuk membuat booking." /><Link className="primary-button inline" to="/cari">Cari perjalanan</Link></>;

  const passengers = draft.passengers?.length ? draft.passengers : (remote?.passengers || []);
  const payment = remote?.payments?.[0];
  const schedule = draft.schedule || remote?.schedules;
  const route = draft.route || schedule?.routes;
  const bus = draft.bus || schedule?.buses;
  const code = booking.code || booking.booking_code;
  const total = Number(booking.total_amount ?? ((draft.fare || 0) * passengers.length));
  const paid = booking.payment_status === 'paid' || payment?.status === 'paid';
  const rawWaNumber = (import.meta.env.VITE_WHATSAPP_NUMBER || '85227760289').replace(/[^0-9]/g, '');
  const waNumber = rawWaNumber.startsWith('62') ? rawWaNumber : rawWaNumber.startsWith('0') ? '62' + rawWaNumber.slice(1) : '62' + rawWaNumber;
  const message = [
    'Halo Admin DAMRI, saya ingin konfirmasi pemesanan tiket.',
    'Kode booking: ' + code,
    'Nama pemesan: ' + (passengers[0]?.name || passengers[0]?.full_name || '—'),
    'Rute: ' + (route?.origin || draft.search.origin || '—') + ' → ' + (route?.destination || draft.search.destination || '—'),
    'Keberangkatan: ' + (schedule?.departure_at ? new Date(schedule.departure_at).toLocaleString('id-ID') : dateText(draft.search.date)),
    'Bus: ' + (bus?.name || '—'),
    'Kursi: ' + (passengers.map(p => p.seat || p.seat_number).join(', ') || draft.seats.join(', ')),
    'Jumlah penumpang: ' + passengers.length,
    'Total: ' + money(total),
    'Mohon informasi instruksi pembayaran resmi. Terima kasih.'
  ].join('\\n');
  const whatsappUrl = 'https://wa.me/' + waNumber + '?text=' + encodeURIComponent(message);
  const status = paid ? 'PEMBAYARAN LUNAS' : booking.status === 'expired' ? 'KEDALUWARSA' : booking.status === 'cancelled' ? 'DIBATALKAN' : 'MENUNGGU KONFIRMASI';

  return <>
    <PageTitle eyebrow="REFERENSI BOOKING" title="Ringkasan pesanan" description="Gunakan kode booking ini saat berbicara dengan petugas DAMRI melalui WhatsApp." />
    {error && <Notice tone="warning">Data booking belum dapat dimuat ulang: {error}</Notice>}
    <div className="ticket-paper">
      <div className="ticket-top"><div className="brand-mark"><span className="brand-icon"><BusFront /></span><span>DAMRI<small>BOOKING</small></span></div><span className="status-pill">{status}</span></div>
      <div className="ticket-code"><span>KODE BOOKING</span><strong>{code}</strong></div>
      <div className="ticket-route"><div><small>ASAL</small><strong>{route?.origin || draft.search.origin || '—'}</strong></div><ArrowRight /><div><small>TUJUAN</small><strong>{route?.destination || draft.search.destination || '—'}</strong></div></div>
      <div className="ticket-details">
        <div><small>Tanggal</small><strong>{schedule?.departure_at ? new Date(schedule.departure_at).toLocaleDateString('id-ID') : dateText(draft.search.date)}</strong></div>
        <div><small>Bus</small><strong>{bus?.name || '—'}</strong></div>
        <div><small>Jam</small><strong>{schedule?.departure_at ? new Date(schedule.departure_at).toLocaleTimeString('id-ID',{hour:'2-digit',minute:'2-digit'}) : '—'}</strong></div>
        <div><small>Kursi</small><strong>{passengers.map(p => p.seat_number || p.seat).join(', ') || draft.seats.join(', ')}</strong></div>
        <div><small>Penumpang</small><strong>{passengers.map(p => p.name || p.full_name).join(', ') || '—'}</strong></div>
        <div><small>Pembayaran</small><strong>{paid ? 'Terverifikasi admin' : 'WhatsApp · Manual'}</strong></div>
      </div>
      <div className="ticket-bottom"><strong>{money(total)}</strong><span>{paid ? 'Pembayaran telah diverifikasi. Ikuti ketentuan pemeriksaan tiket.' : booking.expires_at ? 'Batas penahanan kursi: ' + new Date(booking.expires_at).toLocaleString('id-ID') : 'Menunggu konfirmasi petugas.'}</span></div>
    </div>
    <div className="ticket-actions">
      {!paid && booking.status !== 'expired' && booking.status !== 'cancelled' && <a className="primary-button" href={whatsappUrl} target="_blank" rel="noopener noreferrer">Lanjutkan konfirmasi via WhatsApp</a>}
      <button className="secondary-button" onClick={() => window.print()}>Cetak / Simpan PDF</button>
      <button className="primary-button" onClick={() => { reset(); nav('/cari'); }}>Pesan perjalanan lain</button>
    </div>
    <Notice tone={paid ? 'info' : 'warning'}>{paid ? 'Pembayaran telah disetujui admin. Gunakan kode booking ini saat pemeriksaan keberangkatan.' : 'Ini masih referensi booking, bukan tiket naik bus. Jangan menganggap pembayaran lunas sebelum admin mengubah status menjadi paid.'}</Notice>
  </>;
}

export function AgentPage() {
  const { draft, update } = useBooking();
  const { session, profile } = useAuth();
  const [search, setSearch] = useState({ ...draft.search });
  const [sales, setSales] = useState([]);
  const [salesLoading, setSalesLoading] = useState(true);
  const [salesError, setSalesError] = useState('');
  const nav = useNavigate();

  async function loadSales() {
    if (!supabase || !session?.user?.id) { setSalesLoading(false); return; }
    setSalesLoading(true); setSalesError('');
    const { data, error } = await supabase
      .from('bookings')
      .select('id,booking_code,status,payment_status,total_amount,created_at,expires_at,schedules(departure_at,routes(origin,destination),buses(name,code)),passengers(full_name,seat_number)')
      .eq('agent_id', session.user.id)
      .eq('sales_channel', 'agent')
      .order('created_at', { ascending: false })
      .limit(100);
    if (error) setSalesError(error.message);
    else setSales(data || []);
    setSalesLoading(false);
  }

  useEffect(() => { loadSales(); }, [session?.user?.id]);

  function go(event) {
    event.preventDefault();
    update({ search, seats: [], passengers: [], booking: null, bookingId: null, channel: 'agent' });
    nav('/bus');
  }

  const paidTotal = sales.filter(x => x.payment_status === 'paid').reduce((sum, x) => sum + Number(x.total_amount || 0), 0);
  const pendingCount = sales.filter(x => ['pending', 'unpaid'].includes(x.payment_status)).length;
  const agentName = profile?.full_name || session?.user?.email || 'Petugas agen';

  return <section className="admin-shell agent-shell">
    <header className="admin-head">
      <div><span className="eyebrow">PORTAL PENJUALAN</span><h1>Halo, {agentName}</h1><p className="muted">Penjualan tiket terhubung langsung dengan jadwal, armada, rute, dan tarif dari admin.</p></div>
      <div className="admin-user"><b>{profile?.agent_code || (profile?.role === 'admin' ? 'ADMIN' : 'AGEN')}</b><small>{profile?.role === 'admin' ? 'Akses penjualan admin' : 'Akun agen aktif'}</small></div>
    </header>

    <section className="admin-banner">
      <small>LAYANAN PENJUALAN TIKET</small>
      <h1>Mulai transaksi penumpang</h1>
      <p>Pilih rute dan jadwal yang tersedia. Tarif serta ketersediaan kursi mengikuti data operasional DAMRI.</p>
    </section>
    <div className="stat-grid">
      <article><small>Total penjualan tercatat</small><strong>{sales.length}</strong></article>
      <article><small>Nilai transaksi lunas</small><strong>{money(paidTotal)}</strong></article>
      <article><small>Menunggu konfirmasi</small><strong>{pendingCount}</strong></article>
    </div>

    <div className="admin-panel">
      <h2>Jual tiket</h2>
      <p>Masukkan rute dan tanggal perjalanan untuk mencari jadwal aktif.</p>
      <SearchFields value={search} onChange={setSearch} submit={go} label="Cari jadwal untuk penumpang" />
    </div>

    <div className="admin-panel">
      <div className="admin-head"><div><h2>Riwayat penjualan saya</h2><p className="muted">Menampilkan maksimal 100 transaksi terbaru yang dibuat melalui akun ini.</p></div><button className="outline" type="button" onClick={loadSales} disabled={salesLoading}>{salesLoading ? 'Memuat…' : 'Muat ulang'}</button></div>
      {salesError && <div className="admin-alert error" role="alert">{salesError}</div>}
      {salesLoading ? <p className="muted">Memuat riwayat transaksi…</p> : !sales.length ? <div className="notice-box">Belum ada penjualan dari akun ini. Transaksi baru akan muncul setelah booking dibuat.</div> :
        <div className="table-wrap"><table><thead><tr><th>Tanggal</th><th>Kode booking</th><th>Perjalanan</th><th>Penumpang / Kursi</th><th>Total</th><th>Status</th></tr></thead><tbody>
          {sales.map(item => <tr key={item.id}>
            <td>{new Date(item.created_at).toLocaleString('id-ID')}</td>
            <td><b>{item.booking_code}</b></td>
            <td>{item.schedules?.routes?.origin || '—'} → {item.schedules?.routes?.destination || '—'}<small>{item.schedules?.buses?.name || 'Bus'} · {item.schedules?.departure_at ? new Date(item.schedules.departure_at).toLocaleString('id-ID') : 'Jadwal tidak tersedia'}</small></td>
            <td>{(item.passengers || []).map(p => p.full_name + ' (' + p.seat_number + ')').join(', ') || '—'}</td>
            <td><b>{money(item.total_amount)}</b></td>
            <td><b>{item.payment_status}</b><small>Booking: {item.status}</small></td>
          </tr>)}
        </tbody></table></div>}
    </div>
  </section>;
}
