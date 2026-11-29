# RecoveryLedger Project Documentation

Folder ini adalah pusat konteks dan tata kelola RecoveryLedger. Dokumen di sini tidak menggantikan artefak bukti; dokumen mengarahkan pekerjaan menuju rilis portofolio v1.1 yang dapat diuji.

## Mulai dari sini

| Dokumen | Fungsi |
|---|---|
| [`PRD.md`](PRD.md) | Tujuan produk, pengguna, use case, fitur, dan acceptance criteria |
| [`RULES.md`](RULES.md) | Aturan engineering, data, keamanan, klaim, dan perubahan cloud |
| [`ARCHITECTURE.md`](ARCHITECTURE.md) | Komponen, aliran data, batas sistem, dan struktur folder |
| [`DESIGN.md`](DESIGN.md) | Identitas visual dashboard, demo, dan materi lomba |
| [`PHASES.md`](PHASES.md) | Gate rilis dan definisi selesai |
| [`PROGRESS.md`](PROGRESS.md) | Status aktual dan pekerjaan berikutnya |
| [`LESSONS.md`](LESSONS.md) | Pelajaran dari kegagalan berulang agar tidak diulangi |
| [`PORTFOLIO.md`](PORTFOLIO.md) | Paket presentasi, scorecard juri/recruiter, dan batas klaim |

## Status singkat per 22 November 2026

- Pipeline lokal: lulus untuk dataset yang tersedia.
- PNCP: 189 target arsip, 160 tervalidasi, 29 kegagalan upstream tercatat.
- Curated release: 9.697 case, 58.182 skenario, 37 complete-month triplets, 6 UAT cases, QA failures 0.
- UiPath v1.1: sedang diperbaiki; human-review flow belum boleh dianggap deployable sebelum duplicate Quick Form dan stale outcome connection dibersihkan lalu health analyzer lulus.
- Cloud UAT: replay lulus; lima skenario lainnya belum ditutup dengan bukti lengkap.
- Power BI: ekspor final tersedia dan direkonsiliasi; refresh PBIX v1.1 terbaru belum diverifikasi ulang.
- Pilot perusahaan: belum ada mitra; dampak nyata belum diukur.

Sumber status rinci tetap [`RecoveryLedger-Completion-Tracker.md`](../../RecoveryLedger-Completion-Tracker.md) dan bukti uji [`RecoveryLedger-v1.1-Test-Evidence.md`](../../RecoveryLedger-v1.1-Test-Evidence.md).

