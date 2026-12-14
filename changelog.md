# Changelog — Access QRIS PRD Only

## 1.0.1 — 2026-12-14

- Menerbitkan [website PRD Only di GitHub Pages](https://teguhsetia-commits.github.io/access-qris-prd-only/) dan memeriksa beranda serta akses ke QRIS simulasi.
- Menautkan website dan perbandingan kedua versi dari README.

## 1.0.0 — 2026-12-01

- Membangun website baru dari PRD: beranda, pencarian/jadwal fixture, checkout, QRIS, daftar/detail order, simulasi verifikasi, tiket demo dan bantuan.
- Memusatkan state dan validasi pada model.mjs; identitas, dua deadline dan pencegahan bayar ulang diuji. Storage terpisah dari jalur UX.
- Menambahkan server lokal port 4174, package.json dan 12 tes domain yang lulus. Tidak memerlukan dependency aplikasi.
- Memeriksa alur browser lengkap, resume/refresh, QR expired/renew, gangguan cek/retry, tiket, validasi dan pembatalan. Tidak ada klaim pengujian peserta atau semua platform.
- Source baseline ditulis baru. Sesi masih mengetahui konteks UX dan memakai panduan frontend bawaan; batas eksperimen dicatat pada PRD.
- Kode PRD + UX tidak diubah; unggah source bukan deployment publik.

## 0.1.0 — 2026-11-24

- Menyiapkan repositori terpisah `teguhsetia-commits/access-qris-prd-only` untuk input eksperimen A sesuai permintaan pengguna.
- Menyusun PRD dalam README.md dan salinan identik PRD.md; mempertahankan kebutuhan produk FR-01–FR-12 yang setara dengan jalur pembanding.
- Menyediakan tujuan, user needs/stories, scope, kebutuhan fungsional/nonfungsional, aturan produk dan kriteria penerimaan dalam satu PRD.
- Memulai riwayat terpisah dengan dokumen input; belum membuat aplikasi baseline, tes, deployment atau hasil perbandingan.
- Mendokumentasikan bahwa sesi persiapan telah mengetahui konteks UX sebelumnya; implementasi PRD Only independen belum dijalankan.
- Tidak memasukkan skill UX, spesifikasi UX terpisah, instruksi agen khusus UX, source jalur lain, atau bukti HP pribadi ke input baseline.

Catatan ini merekam tahap persiapan saat ini. Tidak ada commit/iterasi atau tanggal eksperimen yang dibuat mundur untuk menyerupai jadwal pada gambar contoh.
