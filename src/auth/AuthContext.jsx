import { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  async function loadProfile(userId) {
    if (!supabase) return null;
    const { data, error } = await supabase.from('profiles').select('*').eq('id', userId).maybeSingle();
    if (error) console.error('Gagal memuat profil:', error.message);
    setProfile(data ?? null);
    return data ?? null;
  }

  useEffect(() => {
    if (!supabase) { setLoading(false); return; }
    let alive = true;
    supabase.auth.getSession().then(async ({ data, error }) => {
      if (error) console.error(error);
      if (!alive) return;
      setSession(data.session);
      if (data.session?.user) await loadProfile(data.session.user.id);
      if (alive) setLoading(false);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, next) => {
      setSession(next);
      if (next?.user) {
        setLoading(true);
        window.setTimeout(() => {
          if (alive) loadProfile(next.user.id).finally(() => { if (alive) setLoading(false); });
        }, 0);
      } else {
        setProfile(null);
        setLoading(false);
      }
    });
    return () => { alive = false; listener.subscription.unsubscribe(); };
  }, []);

  async function signInStaff(email, password) {
    if (!supabase) throw new Error('Konfigurasi Supabase belum diisi.');
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    const { data: staff, error: profileError } = await supabase.from('profiles')
      .select('role,active').eq('id', data.user.id).maybeSingle();
    if (profileError || !staff || !staff.active || !['admin', 'agent'].includes(staff.role)) {
      await supabase.auth.signOut();
      throw new Error('Akun ini tidak terdaftar sebagai admin atau agen aktif. Gunakan login pelanggan jika Anda pelanggan.');
    }
    await loadProfile(data.user.id);
    return { ...data, staff };
  }

  async function signInWithGoogle() {
    if (!supabase) throw new Error('Konfigurasi Supabase belum diisi.');
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: window.location.origin }
    });
    if (error) throw error;
    return data;
  }

  async function signOut() {
    if (supabase) {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
    }
  }

  return <AuthContext.Provider value={{
    session, profile, loading, signInStaff, signInWithGoogle, signOut,
    refreshProfile: () => session?.user && loadProfile(session.user.id)
  }}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
