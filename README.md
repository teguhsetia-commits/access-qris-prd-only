# PRD — Access QRIS Baseline PRD Only

| Identitas | Keterangan |
|---|---|
| Mahasiswa | Teguh Setia |
| NIM | 202310370311061 |
| Mata kuliah | Rekayasa Interaksi |
| Jalur | **Eksperimen A — PRD Only** |
| Produk | Prototipe website perbaikan pembayaran QRIS Access by KAI |
| Versi PRD | 1.1 — 1 Desember 2026 |
| Repositori | `teguhsetia-commits/access-qris-prd-only` |
| Tahap | Website PRD Only telah diimplementasikan; pembayaran tetap simulasi |
| Website | [Baseline PRD Only di GitHub Pages](https://teguhsetia-commits.github.io/access-qris-prd-only/) |

README ini memuat kebutuhan produk dan status implementasi. `PRD.md` pada repositori menyimpan dokumen awal yang digunakan sebagai input proyek.

## 1. Product overview

Website ini ditujukan untuk membantu pengguna melanjutkan pembayaran QRIS pada pesanan aktif yang sama, memahami status pembayaran, dan menemukan tiket setelah verifikasi. Website dipakai untuk evaluasi sebelum implementasi mobile. Seluruh jadwal, tarif, penumpang, kursi, QR dan transaksi adalah contoh; produk bukan aplikasi resmi KAI.

## 2. User problem dan target pengguna

Pada alur yang didokumentasikan dalam Worksheet 1–3, pengguna meninggalkan halaman QRIS, lalu melihat pesanan masih aktif dan countdown berjalan, tetapi akses untuk melanjutkan QRIS tidak terlihat jelas. Worksheet 5–8 menyoroti langkah screenshot/galeri, perpindahan aplikasi, tekanan waktu, penundaan status dan kepastian tiket.

Pengguna utama adalah penumpang yang menggunakan QRIS dan aplikasi pembayaran pada ponsel yang sama. Persona Raka pada worksheet berbasis R2 menggambarkan pengguna rutin Surabaya–Malang, sekitar 2–3 kali per bulan. Persona tidak dianggap identitas nyata atau profil seluruh penumpang. Temuan wawancara berasal dari tiga transkrip; rencana lima peserta pada Worksheet 4 bukan hasil pengujian yang telah selesai.

## 3. Tujuan dan user needs

1. Penumpang yang keluar dari QRIS membutuhkan cara melanjutkan pesanan aktif agar dapat membayar tanpa booking ulang.
2. Pengguna QRIS pada satu ponsel membutuhkan perpindahan instruksi yang ringkas agar langkah manual berkurang.
3. Pengguna yang kembali dari aplikasi pembayaran membutuhkan status yang jelas agar mengetahui langkah berikutnya.
4. Pengguna membutuhkan nominal dan masa berlaku yang dapat dicocokkan agar dapat menilai kondisi pembayaran.
5. Penumpang membutuhkan akses tiket setelah verifikasi agar dapat memastikan hasil pemesanan.

## 4. Scope

**In scope:** website dengan beranda, pencarian fixture lokal/antarkota, jadwal, checkout penumpang/kursi, ulasan pesanan, metode/instruksi QRIS, QR demo, Tiket Saya, detail, simulasi verifikasi, tiket digital, bantuan, dan skenario uji.

**Out of scope:** autentikasi asli, data penumpang nyata, jadwal/inventori real-time, booking KAI, payment gateway, deeplink bank nyata, refund, pesan kepada petugas, sinkronisasi akun lintas perangkat, dan aplikasi mobile. Tahap mobile menunggu persetujuan website.

Kebutuhan produk FR-01–FR-12 dipertahankan setara dengan jalur PRD + UX Skill agar perbandingan tidak mengubah fitur sasaran. Jalur ini memakai PRD sebagai input desain dan implementasi; spesifikasi UI, interaction spec, design system, skill UX dan source aplikasi jalur lain tidak dimasukkan sebagai input baseline.

## 5. Functional requirements

| ID | Prioritas | Kebutuhan dan kriteria penerimaan |
|---|---|---|
| FR-01 | Tinggi | Pencarian memvalidasi stasiun berbeda, tanggal kalender valid, dan jumlah penumpang. Kesalahan ditampilkan dekat field; nilai tidak hilang. |
| FR-02 | Tinggi | Checkout menampilkan jadwal, nominal, penumpang dan kursi. Lokal Supas memakai kursi otomatis; pilihan manual antarkota tercermin pada ulasan. |
| FR-03 | Tinggi | Pembuatan pesanan dilakukan setelah ulasan simulasi; pesanan aktif perjalanan/tanggal/jumlah penumpang yang sama tidak dibuat ulang melalui jalur ini. |
| FR-04 | Tinggi | Tiket Saya dan detail menyediakan Lanjutkan pembayaran untuk pesanan pending. Membuka ulang QR aktif mempertahankan ID, QR, nominal dan kedua deadline. |
| FR-05 | Tinggi | QR demo menampilkan nominal serta tanggal/jam berlaku. QR tidak dapat dipakai setelah kedaluwarsa; refresh tidak memperpanjang waktunya. |
| FR-06 | Tinggi | Simulasi bayar mengubah pending menjadi verifying. Selama verifying, bayar ulang dan pembatalan diblokir; deadline pending tidak menetapkan gagal bayar. |
| FR-07 | Tinggi | Cek status memberi feedback busy, mencegah pemanggilan bersamaan, dan mempertahankan ketidakpastian jika pemeriksaan demo gagal. Retry tersedia. |
| FR-08 | Tinggi | Verifikasi sukses menerbitkan satu tiket demo dan menampilkan akses tiket. Status paid tidak kembali ke pending. |
| FR-09 | Menengah | Pending dapat dibatalkan melalui dialog konfirmasi. Pesanan cancelled/expired tidak menampilkan aksi bayar. |
| FR-10 | Menengah | QR expired dengan pesanan masih pending dapat diperbarui melalui pemeriksaan simulasi; ID/deadline pesanan tetap, versi QR meningkat. Ini usulan desain, bukan kemampuan API KAI yang terverifikasi. |
| FR-11 | Menengah | Bantuan menjelaskan status tertunda dan mengarahkan cek status sebelum mencoba pembayaran lagi. Tidak mengklaim saldo sungguhan terpotong atau diterima. |
| FR-12 | Menengah | Penyimpanan lokal divalidasi. Data rusak dipulihkan sebagai data demo dengan pemberitahuan; kegagalan penyimpanan memberi batasan yang terlihat. |

## 6. Business rules

- Pesanan memiliki ID tetap, tanggal perjalanan, penumpang, kursi, status dan timestamp absolut. Memuat ulang, berpindah halaman atau mengunduh QR tidak memperpanjang waktu.
- Masa pesanan contoh 15 menit dan masa QR contoh 9 menit sejak dibuat. Masa QR dibatasi deadline pesanan. Durasi ini parameter demo, bukan SLA KAI.
- Pending dapat menuju verifying melalui simulasi bayar dengan QR aktif; dapat cancelled melalui konfirmasi; menjadi expired menurut waktu absolut.
- QR dapat expired ketika pesanan masih pending. Pembaruan QR demo mempertahankan ID/deadline pesanan, menaikkan versi QR dan membatasi deadline QR yang baru pada deadline pesanan.
- Verifying tidak menawarkan bayar ulang atau pembatalan. Timer pending tidak menetapkan hasil pembayaran gagal. Gangguan cek status berarti hasil belum diketahui, bukan dana pasti gagal.
- Hasil verifikasi demo normal dapat menjadi paid; skenario tertunda memerlukan pemeriksaan lanjutan; skenario gangguan memberi retry. Paid bersifat terminal pada simulasi.
- Paid menampilkan tiket DEMO yang tidak berlaku untuk perjalanan/check-in. Cancelled dan expired tidak menerima pembayaran.
- Profil penumpang sintetis digunakan. Kursi lokal Supas otomatis; contoh antarkota dapat dipilih manual. Maksimum empat penumpang per pesanan dan sepuluh order lokal merupakan batas demo.
- State order disimpan dan divalidasi di browser. Draft checkout tidak harus persisten lintas refresh. Tidak ada jaminan konsistensi finansial atau lintas perangkat dari penyimpanan lokal.

## 7. Nonfunctional requirements

| ID | Kebutuhan |
|---|---|
| NFR-01 Responsif | Dapat digunakan pada ponsel dan desktop; tidak ada overflow horizontal yang mengganggu, aksi utama tetap dapat dijangkau. |
| NFR-02 Bahasa | Bahasa Indonesia, nominal IDR, jam perjalanan WIB; format tanggal dapat mengikuti kontrol OS/browser. |
| NFR-03 Aksesibilitas | Label form, error terkait input, fokus keyboard terlihat, status selain warna, dialog dapat ditutup dan fokus dipulihkan. |
| NFR-04 Privasi | Data sintetis; tanpa NIK, PIN, OTP, rekening, QR asli, telemetry atau layanan eksternal yang tidak diperlukan. |
| NFR-05 Keandalan | Identitas/deadline bertahan setelah akses ulang; storage rusak/tidak tersedia mendapat pemulihan yang jujur. |
| NFR-06 Tampilan | Struktur utama mendekati aplikasi asli sesuai permintaan pengguna; aset padanan dan label prototipe diperbolehkan. Detail layout/warna/komponen menjadi keputusan implementasi dari PRD ini. |
| NFR-07 Keterujian | Status pending, verifying, paid, QR/order expired, gangguan cek dan daftar kosong dapat diperiksa tanpa transaksi nyata. |

## 8. User stories

| ID | Sebagai penumpang, saya ingin… | Agar… |
|---|---|---|
| US-01 | Memilih rute dan tanggal serta meninjau rincian. | Perjalanan dan nominal sesuai pilihan. |
| US-02 | Melanjutkan pembayaran dari pesanan aktif. | Tidak perlu memesan ulang setelah keluar dari QRIS. |
| US-03 | Melihat nominal dan masa QR/pesanan. | Bisa membedakan kode tidak aktif dari order yang sudah berakhir. |
| US-04 | Mengecek status yang belum pasti. | Dapat mengambil langkah aman tanpa bayar ulang. |
| US-05 | Menemukan tiket sesudah verifikasi. | Dapat memastikan hasil pemesanan simulasi. |
| US-06 | Membatalkan pending dengan konfirmasi. | Menghindari perubahan yang tidak disengaja. |

## 9. Product acceptance dan success metrics

Penerimaan teknis minimum: pencarian memvalidasi input; checkout membuat satu order pada jalur submit yang sama; resume/refresh menjaga ID, QR aktif dan deadline; expired/terminal menolak PAY; verifying menolak bayar ulang, mendukung cek/retry; paid menampilkan tiket demo; nominal konsisten; storage divalidasi; seluruh transaksi tetap simulasi.

Keberhasilan UX diukur melalui penyelesaian tugas, pemahaman status dan batas waktu, keberhasilan menemukan tiket, waktu, kesalahan, bantuan moderator, dan kemudahan. Dua belas tes domain baseline lulus. Hasil sesi peserta dan ukuran peningkatan UX masih belum tersedia.

## 10. Asumsi dan dependencies

Tahap ini memerlukan browser dan sarana pengembangan website yang dapat berjalan lokal. Implementasi menggunakan HTML, CSS, JavaScript ES modules dan Node.js untuk server/tes, tanpa dependency aplikasi atau build. Pilihan ini memudahkan menjalankan source lokal. Profil, jadwal, tarif dan ketersediaan bukan data produksi. Dukungan deeplink atau pembaruan QR provider nyata belum diketahui.

Integrasi produksi kelak memerlukan autentikasi, provider resmi, API status, inventori, invalidasi QR lama dan idempotensi. Dependency tersebut tidak diasumsikan tersedia pada baseline. Bukti asli dan tangkapan layar yang mengandung data pribadi tetap berada di luar repo.

## 11. Ketentuan eksperimen dan pencatatan

Input produk untuk implementasi tersedia sebagai `PRD.md`. README merangkum kebutuhan dan status proyek. Changelog mencatat perubahan implementasi dan hasil pemeriksaan teknis.

Gunakan platform/model yang sama dengan eksperimen pembanding bila tersedia dan catat identitasnya saat pelaksanaan. Catat waktu mulai/selesai aktual, prompt/iterasi, keputusan dan revisi. Label Minggu 16–21/23–28 pada contoh adalah ilustrasi jadwal; bukan tanggal pelaksanaan yang otomatis berlaku untuk proyek ini.

Sesi persiapan repo ini telah mengetahui dokumen UX dari pekerjaan sebelumnya. Karena itu pembuatan repo ini tidak membuktikan eksperimen terkontrol PRD Only telah dilaksanakan. Implementasi pada 1 Desember 2026 dikerjakan sebagai source baru dari PRD ini dalam percakapan yang sama, dengan panduan frontend bawaan lingkungan. Karena konteks dan panduan tersebut, hasil ini tidak diklaim sebagai eksperimen terkontrol yang terisolasi. Skill UX dan source aplikasi jalur pembanding tidak disalin ke implementasi ini. Jangan melabeli source salinan versi UX sebagai hasil baseline independen.

[Perbandingan dengan PRD + UX Skill](https://github.com/teguhsetia-commits/access-qris-prd-ux-skill/blob/main/PERBANDINGAN.md) mencatat perbedaan dokumentasi, implementasi, dan pemeriksaan teknis.

## 12. Status deliverables

| Deliverable | Status pengumpulan |
|---|---|
| PRD dalam README.md dan PRD.md | Kebutuhan dan status terkini tersedia pada README. PRD.md memuat dokumen input awal. |
| changelog.md | Mencatat persiapan dan perubahan nyata. |
| Source aplikasi baseline | Tersedia: index.html, styles.css, app.js dan model.mjs. |
| Tes dan hasil baseline | 12 tes domain baseline lulus; alur browser resume/refresh, checkout, verifikasi/retry, QR expired, tiket dan pembatalan diperiksa. |
| Deployment | [Baseline PRD Only di GitHub Pages](https://teguhsetia-commits.github.io/access-qris-prd-only/). Beranda dan QRIS simulasi terverifikasi. |

Server lokal digunakan sementara untuk pengujian pada 1 Desember. Versi publik disajikan sebagai situs statis.


## 13. Menjalankan website

Memerlukan Node.js. Dari folder repo, jalankan:

```sh
npm start
```

Buka http://127.0.0.1:4174/ (berbeda dari port versi PRD + UX). Hentikan dengan Ctrl+C. Tanpa instalasi dependency aplikasi.

Untuk pengujian:

```sh
npm test
```

Storage baseline memakai namespace `access-prd-only-orders-v1`, terpisah dari versi PRD + UX. Pesanan simulasi tersimpan di browser melalui localStorage. Stack prototipe menggunakan HTML, CSS, JavaScript, dan server lokal Node.js, tanpa PHP atau basis data server. Semua akun, kursi, jadwal, kode QR dan tiket adalah contoh.

Pemeriksaan browser 1 Desember: akses ulang dan refresh mempertahankan QR/deadline, verifikasi meniadakan bayar ulang, retry berhasil, pembaruan QR mempertahankan deadline order, pencarian invalid ditolak, checkout hingga QR berjalan, pembatalan dapat dibatalkan/dikonfirmasi, dan tiket digital tampil. Console yang diperiksa tidak memiliki error JavaScript. Regresi lintas browser, pengujian peserta dan audit aksesibilitas menyeluruh belum dilakukan.
