import { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

const AuthContext = createContext(null);
export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!supabase) { setLoading(false); return; }
    let alive = true;
    supabase.auth.getSession().then(async ({ data }) => {
      if (!alive) return;
      setSession(data.session);
      if (data.session?.user) await loadProfile(data.session.user.id);
      if (alive) setLoading(false);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, next) => {
      setSession(next);
      if (next?.user) {
        window.setTimeout(() => { if (alive) loadProfile(next.user.id); }, 0);
      } else setProfile(null);
      setLoading(false);
    });
    return () => { alive = false; listener.subscription.unsubscribe(); };
  }, []);

  async function loadProfile(userId) {
    const { data, error } = await supabase.from('profiles').select('*').eq('id', userId).maybeSingle();
    if (error) console.error('Gagal memuat profil:', error.message);
    setProfile(data ?? null);
  }
  async function signIn(email, password) {
    if (!supabase) throw new Error('Konfigurasi Supabase belum diisi.');
    const result = await supabase.auth.signInWithPassword({ email, password });
    if (result.error) throw result.error;
    return result;
  }
  async function signOut() {
    if (supabase) await supabase.auth.signOut();
  }
  return <AuthContext.Provider value={{ session, profile, loading, signIn, signOut, refreshProfile: () => session?.user && loadProfile(session.user.id) }}>{children}</AuthContext.Provider>;
}
export const useAuth = () => useContext(AuthContext);