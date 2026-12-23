# DAMRI-2026

Aplikasi pemesanan dan penjualan tiket bus berbasis Vercel + Supabase.

## Stack
- React + Vite (deployment di Vercel)
- Supabase PostgreSQL + Auth + Row Level Security
- GitHub sebagai source control

## Project Supabase
- Project ref: `arfazwllxmmbaoimuulv`
- Project URL: `https://arfazwllxmmbaoimuulv.supabase.co`
- Wilayah database: `eu-west-1`

Skema fondasi telah diterapkan pada project ini. Riwayat migrasi:
- `20261223094349_damri_2026_core_foundation`
- `20261223094421_secure_role_helpers_and_rls`
- `20261223094433_optimize_staff_rls_policies`

## Environment Variables Vercel
Atur untuk Development, Preview, dan Production:
- `VITE_SUPABASE_URL=https://arfazwllxmmbaoimuulv.supabase.co`
- `VITE_SUPABASE_PUBLISHABLE_KEY`: ambil publishable key dari Supabase → Project Settings → API Keys.

Kode masih mendukung `VITE_SUPABASE_ANON_KEY` untuk kompatibilitas lama. Jangan pernah memasukkan `service_role` key atau secret key ke browser, GitHub, atau variabel yang diawali `VITE_`.

## Menyiapkan admin
1. Buat user admin melalui Supabase → Authentication → Users.
2. Ambil UUID user tersebut.
3. Jalankan SQL berikut di SQL Editor:

```sql
update public.profiles
set role = 'admin', active = true
where id = 'UUID_USER_ADMIN';
```

Akun baru otomatis mendapat role `customer`. Jangan memberi akses untuk mengubah role sendiri dari browser.

## Deploy ke Vercel
1. Import repository GitHub ke Vercel.
2. Pilih branch pengerjaan `rebuild/vercel-supabase-foundation` untuk Preview.
3. Build command: `npm run build`.
4. Output directory: `dist`.
5. Tambahkan environment variables di atas, lalu deploy.
6. Setelah domain Vercel tersedia, tambahkan domain itu pada Supabase → Authentication → URL Configuration (Site URL dan Redirect URLs).

## Keamanan dan status fitur
- Semua tabel inti memakai RLS. Helper otorisasi ditempatkan di schema `private` dan tidak diekspos lewat Data API.
- Pemeriksaan Supabase Security/Performance/Health Advisor setelah hardening RLS: tidak ada temuan warning atau critical.
- Modul transaksi, penguncian kursi atomik, pembayaran gateway, dan laporan masih perlu diselesaikan sebelum operasional produksi.
- Pembayaran online belum aktif sampai payment gateway, secret key server-side, callback/webhook, dan verifikasi provider dikonfigurasi.
