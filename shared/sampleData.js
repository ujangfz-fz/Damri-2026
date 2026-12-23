(function(){
  const buses = [
    { id: 1, namaPo: 'PO Maju Jaya', kelas: 'Executive', fasilitas: ['AC','WiFi','Reclining Seat'], harga: 1250000, jam: '08:00', tersedia: 10 },
    { id: 2, namaPo: 'PO Nusantara', kelas: 'Bisnis', fasilitas: ['AC','Bagasi Besar'], harga: 850000, jam: '12:30', tersedia: 18 },
    { id: 3, namaPo: 'PO Cahaya', kelas: 'Ekonomi', fasilitas: ['AC'], harga: 550000, jam: '16:15', tersedia: 24 },
  ];

  // seat layout per kelas
  // Format label kursi: {row}{letter} dengan letter: A,B (kiri) dan C,D (kanan)
  // Layout tampilan: 2 kiri | lorong | 2 kanan
  // Total kursi = rows * 4
  // Ekonomi: 42 kursi => rows 10 (4*10=40) + 2 kursi (demo)
  // Bisnis: 36 kursi => rows 9  (4*9=36)
  // Executive: 30 kursi => rows 8 (4*8=32) - demo disesuaikan jadi 30 (rows 8, tapi 2 kursi disediakan tidak ada)

  // Untuk demo sederhana: gunakan definisi slot kursi yang ada.
  // seatSlots: Set label kursi yang benar-benar tersedia di layout.
  // occupied: Set subset dari seatSlots.

  const seatLayout = {
    // Executive: 30 seat (demo) -> 8 baris *4 = 32 slot, tapi buang 2 slot: 8C, 8D
    Executive: {
      seatSlots: (() => {
        const rows = 8;
        const letters = ['A','B','C','D'];
        const out = new Set();
        for (let r=1; r<=rows; r++) {
          for (const L of letters) out.add(`${r}${L}`);
        }
        out.delete('8C');
        out.delete('8D');
        return out;
      })(),
      occupied: new Set(['1B','2A','2D','3C','4A','5B','6D'])
    },

    // Bisnis: 36 seat -> 9 baris *4
    Bisnis: {
      seatSlots: (() => {
        const rows = 9;
        const letters = ['A','B','C','D'];
        const out = new Set();
        for (let r=1; r<=rows; r++) {
          for (const L of letters) out.add(`${r}${L}`);
        }
        return out;
      })(),
      occupied: new Set(['1A','1C','3B','4D','5A','6C','7B','8D'])
    },

    // Ekonomi: 42 seat (demo) -> 10 baris *4 = 40 slot, tambah 2 slot ekstra: 11A,11B (atau baris 10 + 2)
    // Agar tetap mengikuti pola label, gunakan baris 11 untuk 2 kursi tambahan.
    Ekonomi: {
      seatSlots: (() => {
        const letters = ['A','B','C','D'];
        const out = new Set();
        for (let r=1; r<=10; r++) {
          for (const L of letters) out.add(`${r}${L}`);
        }
        // Tambahkan 2 kursi ekstra agar total 42
        out.add('11A');
        out.add('11B');
        return out;
      })(),
      occupied: new Set(['1B','2A','2D','3C','4A','5B','6D','7A','8C','9B','10D'])
    },
  };

  window.sampleData = { buses, seatLayout };

})();

