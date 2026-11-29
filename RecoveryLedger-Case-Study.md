# RecoveryLedger — Public-Data-Backed Human-in-the-Loop Recovery Control Tower

## 1. Identitas tim dan solusi

**Tim:** Grup Far  
**Solusi:** RecoveryLedger — Public Data Pilot v1.1  
**Peran:** Data / Business / Operations Analyst, dengan fondasi Data Engineering dan AI-assisted evidence review.

## 2. Masalah yang diangkat

Fakta procurement publik, bukti pendukung, dan jejak keputusan sering tersebar. Ketika kuantitas berubah, bukti pembatalan tidak lengkap, reviewer menolak koreksi, atau task timeout, proses manual mudah menghasilkan status yang tidak konsisten, replay ganda, atau salah tutup kasus.

RecoveryLedger membatasi masalah ini pada simulasi berbasis fakta PNCP dan overlay sintetis. Sistem **tidak** menulis stok/ERP dan tidak mengklaim dampak perusahaan nyata.

## 3. Proses sebelum otomasi

1. Reviewer mencari fakta dan dokumen secara manual.
2. Status kasus disalin antar proses tanpa validasi payload yang konsisten.
3. Perubahan data setelah analisis sulit dideteksi.
4. Replay, timeout, dan error queue berisiko membuat task ganda atau task yatim.
5. Keputusan dan alasan tidak selalu tersimpan pada ledger yang sama.

## 4. Proses sesudah otomasi

1. Python menyiapkan fakta publik, lineage, manifest/hash, dan overlay sintetis berlabel.
2. UiPath memvalidasi source, bulan, publication date, dan integritas payload.
3. Validation Gate memisahkan jalur **Validated** dan **Blocked**.
4. Queue hanya dibuat setelah validasi; blocked berhenti sebelum queue/task.
5. Human review menangani request evidence, reject correction, timeout, dan error.
6. Decision ledger dan Data Fabric merekam keputusan, status, waktu, dan guardrail.
7. `canExecuteStock=false` dipertahankan pada semua skenario.

## 5. Hasil dan bukti

- Deployment terisolasi `RecoveryLedger - Public Data Pilot v1.1 UAT R2`, version `1.2.5`, active dan successful.
- Verifikasi lokal: JavaScript 5/5, business controls 25/25, PNCP/curation/UAT/export/public-pilot 21/21.
- Dataset tersedia: 9.697 cases, 58.182 scenarios, 37 complete months, QA failures 0.
- Run #15–#18 membuktikan queue-error recovery, blocked-before-queue, normal request-evidence, dan Data Fabric reconciliation.
- Enam fixture resmi G5 telah direkonsiliasi: request-evidence, blocked-before-queue, replay HTTP 409 tanpa task kedua, reject correction, dan timeout escalation seluruhnya lulus dengan `canExecuteStock=false`.

## 6.1 Kontribusi peran

- **Data Analyst:** mendefinisikan KPI coverage, lineage, rekonsiliasi case/scenario, dan batas kualitas 9.697 case serta 58.182 scenario.
- **Business Analyst:** menerjemahkan failure mode procurement menjadi enam fixture UAT, aturan keputusan, dan kebutuhan reviewer.
- **Operations Analyst:** merancang queue/task guard, replay prevention, timeout escalation, serta bukti audit yang dapat ditelusuri.

## 7. Batasan

- Data bersumber dari public PNCP dan overlay sintetis UAT.
- 29 arsip upstream tidak tersedia; tidak boleh disebut sebagai dataset lima tahun lengkap.
- `canExecuteStock=false`; tidak ada kewenangan eksekusi stok/ERP.
- Tidak ada klaim penghematan biaya, peningkatan laba, atau dampak perusahaan.

