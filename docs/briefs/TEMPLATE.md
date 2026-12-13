# Brief `yymmdd-NN` — `<Short Feature Title>`

- **Date (WIB / Asia/Jakarta):** `YYYY-MM-DD`
- **Status:** `briefed` | `in_progress` | `completed`
- **Owner Decision Required:** Yes / No

## 1. Tujuan (Goal)
Jelaskan masalah yang ingin diselesaikan dan hasil nyata yang diharapkan oleh pengguna.

## 2. Keputusan yang Ditetapkan (Locked Decisions)
- **URL / Rute:**
- **Penyimpanan Data / Skema:**
- **Bahasa UI (`ID / EN`):**
- **Hal yang Sengaja Ditunda:**

## 3. Rancangan Teknis & Batas Keamanan (Technical & Security Scope)
- **Komponen yang Disentuh:**
- **Modul Kritis yang Wajib Tetap Utuh (`ARCHITECTURE_MAP.md`):**
- **Batasan Privasi & Zero-Cost:**

## 4. Indikator Selesai (Verification Gates)
- [ ] `npm run lint` (0 errors)
- [ ] `npm run build` (exit 0)
- [ ] `npm test -- --run --fileParallelism=false` (100% pass)
- [ ] `npm run security:scan`, `security:privacy`, `security:files`, `security:test` (100% pass)
- [ ] Verifikasi SPA & Mobile `390x844` (jika menyentuh UI)
