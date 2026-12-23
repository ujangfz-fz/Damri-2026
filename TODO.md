# Status Pekerjaan DAMRI-2026

## Frontend React — selesai migrasi awal
- [x] Vite + React + React Router.
- [x] Login dan registrasi pelanggan melalui Supabase Auth.
- [x] Layout navigasi modular dan proteksi halaman berdasarkan role.
- [x] Beranda, pencarian, hasil bus, filter, dan pembacaan rute/jadwal/tarif Supabase.
- [x] Pemilihan kursi dengan pola 2 | lorong | 2.
- [x] Form data multi-penumpang.
- [x] Pilihan metode pembayaran dan ringkasan e-tiket dengan status menunggu.
- [x] Portal penjualan agen berbagi data rute, jadwal, dan tarif.
- [x] Admin untuk master bus, rute, jadwal, tarif, dan user.
- [x] Responsive layout desktop/mobile.
- [x] CI build workflow.

## Transaksi backend
- [x] Booking database atomik melalui RPC dan relasi passengers.
- [x] Penguncian kursi 15 menit dengan constraint unik dan pencegahan double booking.
- [x] Pembacaan status kursi dari database pada halaman pemilihan kursi.
- [x] Data penumpang tidak lagi disimpan ke localStorage.
- [x] Halaman admin untuk manajemen penumpang dan laporan pembayaran (pendapatan hanya menghitung transaksi paid).
- [x] RLS: agen hanya dapat mengakses transaksi miliknya dan tidak dapat mengubah master data atau status pembayaran.
- [ ] Uji concurrency dan end-to-end pada akun customer/agent/admin.
- [ ] Integrasi payment gateway dan webhook terverifikasi.
- [ ] Pembuatan e-ticket/QR validasi server-side.
- [ ] Laporan pendapatan berdasarkan pembayaran lunas.
- [ ] Uji end-to-end role customer, agent, admin.

## Deployment (ditunda sesuai arahan)
- [ ] Hubungkan branch kerja ke project Vercel setelah transaksi dan pengujian selesai.
- [ ] Isi VITE_SUPABASE_URL dan VITE_SUPABASE_PUBLISHABLE_KEY pada environment Vercel.
- [ ] Jalankan deployment preview dan uji browser sebelum rilis.
