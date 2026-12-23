import { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
const AuthContext = createContext(null);
export function AuthProvider({children}) {
 const [session,setSession]=useState(null),[profile,setProfile]=useState(null),[loading,setLoading]=useState(true);
 async function loadProfile(userId){if(!supabase)return null;const {data,error}=await supabase.from('profiles').select('*').eq('id',userId).maybeSingle();if(error)console.error('Gagal memuat profil:',error.message);setProfile(data??null);return data??null;}
 useEffect(()=>{if(!supabase){setLoading(false);return;}let alive=true;supabase.auth.getSession().then(async({data,error})=>{if(error)console.error(error);if(!alive)return;setSession(data.session);if(data.session?.user)await loadProfile(data.session.user.id);if(alive)setLoading(false);});const {data:listener}=supabase.auth.onAuthStateChange((_event,next)=>{setSession(next);if(next?.user){setLoading(true);window.setTimeout(()=>{if(alive)loadProfile(next.user.id).finally(()=>{if(alive)setLoading(false);});},0);}else{setProfile(null);setLoading(false);}});return()=>{alive=false;listener.subscription.unsubscribe();};},[]);
 async function signIn(email,password){if(!supabase)throw new Error('Konfigurasi Supabase belum diisi.');const result=await supabase.auth.signInWithPassword({email,password});if(result.error)throw result.error;return result;}
 async function signUp({name,email,password,phone}){if(!supabase)throw new Error('Konfigurasi Supabase belum diisi.');const result=await supabase.auth.signUp({email,password,options:{data:{full_name:name,phone}}});if(result.error)throw result.error;return result;}
 async function signOut(){if(supabase){const {error}=await supabase.auth.signOut();if(error)throw error;}}
 return <AuthContext.Provider value={{session,profile,loading,signIn,signUp,signOut,refreshProfile:()=>session?.user&&loadProfile(session.user.id)}}>{children}</AuthContext.Provider>;
}
export const useAuth=()=>useContext(AuthContext);
