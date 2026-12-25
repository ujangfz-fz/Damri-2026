# DAMRI-2026

Aplikasi pemesanan tiket bus berbasis React + Vite dengan Supabase sebagai backend. Deployment ditunda sampai fungsi transaksi dan pengujian selesai.

## Frontend

Frontend telah dipindahkan ke React modular dengan React Router. Modul yang tersedia:

- Beranda dan pencarian rute/tanggal/jumlah penumpang.
- Daftar jadwal bus dari Supabase, filter kelas/fasilitas/harga, serta tarif berdasarkan rute, kelas, dan masa berlaku.
- Pemilihan kursi dengan susunan 2 | lorong | 2.
- Form data untuk setiap penumpang.
- Pemilihan metode pembayaran dan ringkasan e-tiket.
- Portal penjualan agen yang menggunakan data rute/jadwal/tarif yang sama.
- Login dan registrasi pelanggan melalui Supabase Auth.
- Halaman administrasi untuk bus, rute, jadwal, tarif, akun, data penumpang, dan laporan pembayaran.

## Status transaksi saat ini

- Booking dibuat melalui RPC `create_booking` dalam satu transaksi database; harga dihitung ulang dari tarif aktif di database, bukan mempercayai harga browser.
- Kursi ditahan secara atomik per jadwal/nomor kursi selama 15 menit. Constraint unik dan penguncian baris jadwal mencegah dua transaksi mengambil kursi yang sama.
- Halaman kursi membaca kursi ditahan/terjual dari Supabase dan memperbarui tampilan secara berkala.
- Data penumpang dan pembayaran disimpan di database; data identitas penumpang tidak disimpan ke localStorage.
- Panel admin memiliki daftar penumpang dan laporan transaksi; pendapatan dihitung hanya dari pembayaran berstatus lunas (500 transaksi terbaru).
- Agen hanya dapat melihat transaksi miliknya; perubahan master data dan pembayaran dibatasi untuk admin.
- Pembayaran masih berstatus menunggu. Payment gateway/webhook resmi, pengesahan pembayaran, dan QR validasi tiket belum selesai.

**Penting:** kode pemesanan yang dihasilkan saat ini adalah bukti booking sementara, bukan tiket sah untuk naik bus. Kursi tertahan maksimal 15 menit sampai pembayaran diverifikasi. Jangan menandai pembayaran lunas secara manual melalui browser.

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

`feature/booking-transactions`

Branch ini memuat pekerjaan transaksi lanjutan. Perubahan transaksi belum digabungkan ke `main`. Deployment sengaja ditunda sampai pengujian selesai.
