# TODO - Kursi Layout 1A/1B/1C/1D

## Plan
- Update seat layout + occupancy by class (Ekonomi 42 seat, Bisnis 36 seat, Executive 30 seat)
- Render kursi jadi: 2 kiri | lorong | 2 kanan
- Rubah penomoran jadi: baris bernomor 1..N dan kolom A-D (kiri A,B; kanan C,D)
- Pastikan state.selectedSeats menyimpan label kursi (string) dan tetap konsisten ke halaman penumpang / pembayaran / eticket.

## Steps
1) Cek & revisi `shared/sampleData.js` agar seatLayout per kelas (ekonomi/bisnis/executive) tersedia termasuk occupied.
2) Ubah `pages/kursi.html`:
   - Ambil seatLayout sesuai `state.selectedBus.kelas`
   - Render grid per baris dengan 2 kiri + 2 kanan, sisipkan lorong (spacer)
   - Label kursi: `${rowIndex}${letter}` (A,B kiri; C,D kanan)
   - Occupied check & selectedSeatsText pakai label string.
3) (Opsional) Pastikan tidak ada parsing angka seat di halaman lain (cek cepat via search manual/grep bila tool tersedia).
4) Test flow:
   - pilih bus -> kursi -> select kursi -> lanjut penumpang -> pembayaran -> eticket (tampilkan kursi).

