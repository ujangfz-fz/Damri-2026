# DAMRI-2026

Aplikasi pemesanan tiket bus yang sedang dimigrasikan dari HTML/JavaScript statis ke React + Vite dengan Supabase sebagai backend dan Vercel sebagai target hosting.

## Frontend

Frontend telah dipindahkan ke React modular dengan React Router. Modul yang tersedia:

- Beranda dan pencarian rute/tanggal/jumlah penumpang.
- Daftar jadwal bus dari Supabase, filter kelas/fasilitas/harga, serta tarif berdasarkan rute, kelas, dan masa berlaku.
- Pemilihan kursi dengan susunan 2 | lorong | 2.
- Form data untuk setiap penumpang.
- Pemilihan metode pembayaran dan ringkasan e-tiket.
- Portal penjualan agen yang menggunakan data rute/jadwal/tarif yang sama.
- Login dan registrasi pelanggan melalui Supabase Auth.
- Halaman administrasi untuk bus, rute, jadwal, tarif, dan akun.

## Status integrasi yang perlu diperhatikan

Migrasi tampilan dan navigasi frontend selesai pada branch `rebuild/vercel-supabase-foundation`. Halaman HTML statis lama dan helper localStorage/sample data yang tidak lagi digunakan sudah dihapus dari branch migrasi. Namun beberapa fungsi transaksi masih berupa tahap frontend dan **belum boleh dianggap transaksi operasional**:

- Status kursi terisi belum dibaca dari transaksi/booking aktif dan belum memakai penguncian kursi real-time.
- Data penumpang dan draft pemesanan masih disimpan di browser, belum dibuat sebagai booking database.
- Payment gateway belum dihubungkan; konfirmasi pada frontend hanya menghasilkan ringkasan berstatus menunggu pembayaran.
- QR tiket belum menjadi QR validasi backend.
- Laporan pendapatan perlu disambungkan ke transaksi yang benar-benar lunas.

Jangan gunakan e-tiket frontend ini sebagai bukti perjalanan sampai alur booking, seat locking, verifikasi pembayaran, dan validasi tiket di backend selesai.

## Supabase

Project: `arfazwllxmmbaoimuulv`  
URL: `https://arfazwllxmmbaoimuulv.supabase.co`  
Region: `eu-west-1`

Migration SQL berada di `supabase/migrations/`. RLS diaktifkan pada tabel inti. Pembuatan admin dilakukan melalui Supabase Auth, lalu role profil diubah secara manual oleh pemilik project:

```sql
update public.profiles
set role = 'admin', active = true
where id = 'UUID_USER_ADMIN';
```

## Environment Variables

Atur pada Vercel Project Settings → Environment Variables:

```env
VITE_SUPABASE_URL=https://arfazwllxmmbaoimuulv.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=YOUR_SUPABASE_PUBLISHABLE_KEY
```

Gunakan publishable key Supabase. Jangan pernah memasukkan service role key ke frontend.

## Menjalankan lokal

```bash
npm install
npm run dev
```

Build produksi:

```bash
npm run build
npm run preview
```

Build output Vite: `dist`. Konfigurasi SPA fallback Vercel ada di `vercel.json`.

## Branch kerja

`rebuild/vercel-supabase-foundation`

Branch ini terpisah dari `main`; perubahan belum digabungkan ke branch produksi.
