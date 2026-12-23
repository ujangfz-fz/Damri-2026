import { createContext, useContext, useEffect, useMemo, useState } from 'react';
const KEY = 'damri2026_booking_v1';
const BookingContext = createContext(null);
const empty = { search: { origin:'', destination:'', date:new Date().toISOString().slice(0,10), passengers:1 }, schedule:null, bus:null, route:null, fare:0, seats:[], passengers:[], paymentMethod:'', booking:null, channel:'web' };
export function BookingProvider({children}) {
  const [draft,setDraft] = useState(() => { try { return {...empty,...JSON.parse(localStorage.getItem(KEY)||'{}')}; } catch { return empty; } });
  useEffect(()=>{ localStorage.setItem(KEY,JSON.stringify(draft)); },[draft]);
  const api = useMemo(()=>({
    draft,
    update:(patch)=>setDraft(prev=>({...prev,...patch})),
    reset:()=>setDraft({...empty,search:{...empty.search,date:new Date().toISOString().slice(0,10)}})
  }),[draft]);
  return <BookingContext.Provider value={api}>{children}</BookingContext.Provider>;
}
export const useBooking = () => useContext(BookingContext);
