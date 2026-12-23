import { createContext, useContext, useEffect, useMemo, useState } from 'react';
const KEY = 'damri2026_booking_v1';
const BookingContext = createContext(null);
const empty = { search: { origin:'', destination:'', date:new Date().toISOString().slice(0,10), passengers:1 }, schedule:null, bus:null, route:null, fare:0, seats:[], passengers:[], paymentMethod:'', booking:null, bookingId:null, channel:'web' };
export function BookingProvider({children}) {
  const [draft,setDraft] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY)||'{}');
      return {...empty,...saved,passengers:[],booking:null};
    } catch { return empty; }
  });
  // Keep only non-sensitive trip selections in browser storage. Passenger identity/contact data
  // and booking details stay in memory and are reloaded from Supabase when needed.
  useEffect(()=>{
    const {passengers,booking,...safeDraft}=draft;
    localStorage.setItem(KEY,JSON.stringify({...safeDraft,passengers:[],booking:null}));
  },[draft]);
  const api = useMemo(()=>({
    draft,
    update:(patch)=>setDraft(prev=>({...prev,...patch})),
    reset:()=>setDraft({...empty,search:{...empty.search,date:new Date().toISOString().slice(0,10)}})
  }),[draft]);
  return <BookingContext.Provider value={api}>{children}</BookingContext.Provider>;
}
export const useBooking = () => useContext(BookingContext);
