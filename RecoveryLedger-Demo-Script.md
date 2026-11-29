# Demo script — 3–5 minutes

## 0:00–0:30 — Context

“RecoveryLedger menangani review pemulihan procurement berbasis data publik. Masalahnya adalah fakta, bukti, dan keputusan tersebar sehingga replay, perubahan payload, timeout, dan salah tutup sulit diaudit.”

## 0:30–1:10 — Data and boundary

“Python mengkurasi fakta PNCP, membuat lineage dan hash, lalu menambahkan enam overlay sintetis UAT. Ini simulasi data publik; tidak ada akses stok atau ERP. Karena itu setiap skenario mempertahankan `CanExecuteStock=false`.”

## 1:10–2:10 — UiPath flow

“Di UiPath, validator memeriksa source ID, source month, publication date, dan integritas payload. Validation Gate memisahkan Validated dan Blocked. Payload termutasi berhenti sebelum queue atau task.”

## 2:10–3:15 — Human review and recovery

“Kasus yang valid masuk queue sandbox dan Action Center. Reviewer dapat meminta evidence, menolak koreksi, atau menghadapi timeout. Replay ditolak sebagai duplicate reference sehingga tidak ada task kedua. Queue error dan timeout dicatat di decision ledger dengan status yang tidak menyamar sebagai sukses.”

## 3:15–4:00 — Evidence

“Deployment UAT R2 v1.2.5 aktif, dan package RetrySafe 1.2.9 menjadi evidence resmi replay reconciliation. Verifikasi lokal lulus; bukti Run #15 sampai #18 serta enam fixture G5 menunjukkan recovery path dan Data Fabric ledger. PD-RPL-04 lulus karena replay identik ditolak HTTP 409 tanpa queue/task kedua.”

## 4:00–4:30 — Close

“RecoveryLedger bukan sistem stok produksi dan tidak mengklaim penghematan perusahaan. Nilainya adalah kontrol deterministik, human-in-the-loop, lineage, replay protection, dan audit trail yang dapat direproduksi.”

