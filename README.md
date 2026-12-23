# DAMRI-2026

Aplikasi pemesanan dan penjualan tiket bus berbasis Vercel + Supabase.

## Stack
- React + Vite (deployment di Vercel)
- Supabase PostgreSQL + Auth + Row Level Security
- GitHub sebagai source control

## Menyiapkan Supabase
1. Buat project di Supabase.
2. Buka SQL Editor dan jalankan seluruh file `supabase/migrations/202612230001_initial_schema.sql`.
3. Buka Authentication → URL Configuration dan tambahkan domain Vercel ke Site URL / Redirect URLs.
4. Buat user admin melalui Authentication → Users (atau registrasi aplikasi setelah modul registrasi tersedia).
5. Setelah user admin dibuat, jalankan SQL berikut dengan UUID user yang benar:

```sql
update public.profiles
set role = 'admin', active = true
where id = 'UUID_USER_ADMIN';
```

## Environment Variables Vercel
Tambahkan:
- `VITE_SUPABASE_URL`: Project URL
- `VITE_SUPABASE_ANON_KEY`: publishable/anon key

Jangan pernah memasukkan `service_role` key ke browser, GitHub, atau variabel yang diawali `VITE_`.

## Deploy
1. Import repository GitHub ke Vercel.
2. Build command: `npm run build`
3. Output directory: `dist`
4. Tambahkan environment variables, lalu deploy.

## Catatan keamanan dan operasional
- RLS adalah lapisan otorisasi database; UI bukan pengaman.
- Akun baru otomatis mendapat role `customer`.
- Pembayaran online belum dianggap aktif sampai payment gateway, secret key, callback/webhook server-side, dan verifikasi provider dikonfigurasi.
- Pemesanan kursi perlu transaksi atomik/seat-hold RPC sebelum dipakai untuk penjualan nyata. Modul berikutnya akan menambahkan alur ini.
