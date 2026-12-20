# Brief — Restyle KPI dashboard ala Grafana ("gauge")

## Permintaan klien
Klien mengirim screenshot dashboard Grafana (telemetry roket) dan minta 8 widget di
`/dashboard` ditata ulang jadi "bentuk gauge seperti contoh":
- 4 stat card atas: Total Produksi Bulan Ini, Pengiriman Bulan Ini, Rata-rata BJR Bulan Ini, PKS Aktif.
- 4 kartu pipeline: Terjadwal, Dikirim, Diterima & Ditimbang, Selesai.

## Yang sebenarnya ada di referensi
Grid kanan pada screenshot Grafana itu **bukan** gauge radial/arc — itu panel tipe
"Stat": background gelap, label abu-abu kecil di kiri atas, satu angka besar tebal
berwarna (hijau), tersusun rapat dalam satu panel gelap bergaris tipis antar sel.
Istilah "gauge" dipakai klien secara umum untuk keluarga widget KPI Grafana ini,
bukan literal setengah lingkaran. Ini penting supaya ekspektasi klien & implementasi
tidak meleset — lihat "Risiko ekspektasi" di bawah.

## Pengguna & konteks
- Operator kebun non-IT, kemungkinan besar buka dashboard ini dari ponsel di lapangan (asumsi, sudah dicatat di sesi desain sebelumnya, belum dikonfirmasi ulang).
- Dashboard saat ini sengaja dibuat "compact, no-scroll" (commit `94ef137`) — satu layar penuh tanpa scroll. Ini jadi batasan keras: widget baru tidak boleh menambah tinggi total secara signifikan.
- Header sudah gelap (`bg-slate-800`), sidebar kiri bisa di-collapse, berisi menu Kontak/Profil Perusahaan/Laporan (commit `6a8ed46`). Styling baru harus terasa satu keluarga dengan header ini, bukan tempelan baru.

## Temuan dari kode (sebelum desain, supaya tidak mengarang data)
Dicek langsung di `lib/repositories/*.ts` dan `prisma/schema.prisma`:

1. **`pengirimanRepository.countByStatus()` menghitung SEMUA WAKTU, bukan bulan ini.**
   Jadi 4 kartu pipeline (Terjadwal/Dikirim/Diterima & Ditimbang/Selesai) adalah akumulasi total sejak awal, bukan status bulan berjalan. "Selesai" akan selalu jadi angka terbesar dan terus naik. Label section perlu diperjelas ("Status Pengiriman — Seluruh Waktu") supaya tidak disalahartikan sebagai progres bulan ini.
2. **`buyerRepository.count()` menghitung semua baris `Buyer`, tidak ada kolom status aktif/nonaktif di model `Buyer`.** Label "PKS Aktif" saat ini tidak didukung data (tidak ada filter "aktif"). Saya tidak mengubah logiknya (di luar scope desain ini), tapi ini saya catat sebagai pertanyaan terbuka ke klien.
3. **`sumBeratBulanIni()` dan `rataRataBjrBulanIni()` mengembalikan `0` baik untuk "belum ada data bulan ini" maupun — secara teori — produksi yang betul-betul nol.** Tidak ada cara membedakan keduanya dari data yang ada. Untuk kasus bisnis ini (kebun yang beroperasi), `0` praktis selalu berarti "belum ada pencatatan bulan ini", jadi UI memperlakukan `0` pada dua metrik ini sebagai status "belum ada data", bukan angka yang diwarnai threshold.
4. **Tidak ada field target/kuota bulanan, dan tidak ada field umur tanam/umur blok di `ProductionRecord` atau `Buyer`.** Artinya gauge "progress menuju target" (arc yang terisi sesuai % target) **tidak bisa dibuat jujur dengan data yang ada sekarang** — akan jadi angka karangan. Ini saya tandai tegas di bagian "Tidak direkomendasikan" di bawah, sesuai instruksi untuk tidak mengarang requirement.

## Keputusan desain

### 1. Satu panel gelap, bukan 8 kartu putih terpisah
Alih-alih 8 kartu `border-gray-200 bg-white` yang berserakan di halaman terang (desain saat ini), kedua grup (4 stat + 4 pipeline) digabung jadi **satu panel gelap** bergaya Grafana: sel-sel dipisahkan garis tipis (`bg-slate-700` sebagai "grid gap", sel `bg-slate-800`), bukan card individual dengan border & shadow. Warna panel disamakan dengan header (`bg-slate-800`) supaya terasa satu sistem, bukan tempelan gaya baru.

### 2. Fase pengiriman (apa yang dikerjakan sekarang vs nanti)
- **Fase 1 (siap diimplementasikan sekarang):** Semua 8 widget jadi kartu "Stat" gelap angka-besar — ini **sudah 1:1 sesuai bentuk asli di screenshot referensi** (bukan saya kurangi scope, referensinya memang begini). Tidak perlu chart/Recharts baru, tidak ada ambiguitas data, aman untuk layout no-scroll.
- **Fase 2 (opsional, nanti, butuh konfirmasi klien):** gauge arc radial asli, HANYA untuk **Rata-rata BJR**, karena BJR adalah satu-satunya metrik di sini yang punya skala agronomis (ada rentang "baik/kurang baik") — bukan sekadar hitungan. Nilai ambang batas (threshold) di bawah ini **asumsi saya, bukan fakta agronomi terverifikasi** dan harus dikonfirmasi klien/mandor sebelum dipakai di produksi:
  - < 18 kg = kurang baik (merah)
  - 18–21 kg = sedang (kuning)
  - > 21 kg = baik (hijau), skala ditampilkan 10–30 kg
- **Tidak direkomendasikan sama sekali:** gauge "progress ke target" untuk Total Produksi / Pengiriman / PKS / pipeline, karena tidak ada field target di skema. Membuat target palsu (mis. asal pasang "target 200.000 kg") akan menyesatkan operator yang menganggapnya angka resmi perusahaan. Kalau klien mau ini, perlu field target bulanan baru dulu di model data (pertanyaan terbuka ke klien).

### 3. Warna angka = default brand, bukan threshold, kecuali BJR
Delapan angka memakai satu warna default `text-emerald-400` (sama dengan warna logo "Sawit Tracker" di header) — ini murni identitas brand, bukan kode makna, supaya tidak menyesatkan ("PKS Aktif: 6" tidak butuh makna "baik/buruk"). Hanya **BJR** (Fase 2) yang warna angkanya berubah sesuai threshold, karena itu satu-satunya angka yang memang punya arti "sehat/tidak sehat". Warna tidak pernah jadi satu-satunya penanda makna — selalu didampingi label teks ("Baik"/"Sedang"/"Kurang") untuk memenuhi WCAG 1.4.1 (jangan mengandalkan warna saja).

### 4. Identitas tahap pipeline lewat garis aksen, bukan warna angka
4 sel pipeline tetap dibedakan visual lewat **garis aksen 2px di atas tiap sel** yang mengambil warna yang sudah dipakai di badge status lain di aplikasi (`PENGIRIMAN_STATUS_BADGE_CLASS`): abu-abu/biru/kuning/hijau — supaya konsisten dengan halaman Pengiriman yang sudah ada, bukan palet baru. Angka besarnya sendiri tetap emerald netral.

### 5. Label section pipeline diperjelas
Judul "Pipeline Pengiriman" diganti/ditambah keterangan kecil "· seluruh waktu" karena temuan #1 di atas — supaya operator tidak mengira ini status bulan berjalan.

## Asumsi yang dipakai (karena tidak bisa tanya langsung ke klien saat ini)
1. Pengguna utama membuka dashboard dari ponsel di lapangan → mobile-first tetap jadi prioritas (asumsi lama, belum dikonfirmasi ulang di sesi ini).
2. Batas no-scroll dari commit `94ef137` masih berlaku sebagai requirement keras → ini alasan utama Fase 1 tidak memakai chart tinggi untuk semua 8 widget.
3. Nilai `0` pada "Total Produksi Bulan Ini" dan "Rata-rata BJR Bulan Ini" diperlakukan sebagai "belum ada data bulan ini" (bukan "produksi nol"), karena secara bisnis kebun yang aktif tidak pernah betul-betul nol di tengah bulan berjalan dan API tidak membedakan keduanya.
4. Ambang warna BJR (18/21 kg) adalah **placeholder**, bukan angka agronomi resmi.
5. Label "PKS Aktif" dipertahankan apa adanya (tidak diubah jadi "PKS Terdaftar") karena mengubah label adalah keputusan produk, bukan keputusan visual — hanya dicatat sebagai pertanyaan terbuka.

## Pertanyaan terbuka untuk klien (jangan dijawab sendiri, perlu konfirmasi)
1. Apakah "PKS Aktif" memang dimaksud "semua PKS terdaftar" (sesuai data saat ini), atau perlu field status aktif/nonaktif baru di data PKS?
2. Apakah pipeline Terjadwal/Dikirim/Diterima & Ditimbang/Selesai memang dimaksud sebagai akumulasi seluruh waktu, atau sebetulnya yang diinginkan adalah status bulan berjalan (butuh perubahan query, bukan cuma tampilan)?
3. Berapa rentang BJR yang dianggap "baik/sedang/kurang" oleh mandor/agronomis kebun ini? (dibutuhkan sebelum Fase 2 BJR gauge arc dipasang di produksi — saat ini pakai placeholder 18/21 kg).
4. Apakah akan ada target produksi/pengiriman bulanan resmi yang bisa disimpan di data (dibutuhkan kalau klien tetap mau gauge "progress ke target" yang jujur, bukan placeholder)?
5. Satuan angka: untuk total produksi besar (ratusan ribu kg), apakah boleh ditampilkan dalam ton (mis. "182,5 ton") supaya muat di kartu kecil, atau harus tetap kg?

## Alur pengguna (tidak berubah, hanya tampilan widget)
Operator login → masuk `/dashboard` → melihat panel KPI gelap di bagian atas (ringkasan bulan ini + status pipeline) sebagai titik orientasi cepat → lanjut ke chart tren & daftar di bawahnya seperti sebelumnya. Tidak ada klik/interaksi baru pada widget ini (bukan link, murni display — konsisten dengan versi saat ini).
