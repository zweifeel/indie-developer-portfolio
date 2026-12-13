# Brief `261213-01` — Agent OS Repo Hygiene, `sleepykoala.cv` Domain Setup & Public `/workflow` Page

- **Date (WIB / Asia/Jakarta):** `2026-12-13`
- **Status:** `completed`
- **Owner Decision Required:** Approved via `/plan` (`proceed`)

## 1. Tujuan (Goal)
1. Mengadopsi pola Agent OS praktis (single-source `AGENTS.md`, `AGENTS.local.md` terpisah dari Git, dan `docs/briefs/`) ke proyek `indie-developer-portfolio` tanpa mengganggu `GEMINI.md` Protokol 1–4.
2. Menghubungkan custom domain gratis tahun pertama **`sleepykoala.cv`** (dari `ola.cv`) ke Cloudflare Pages proyek `sleepykoala` secara berdampingan dengan `sleepykoala.pages.dev`.
3. Menambahkan halaman publik bilingual (`ID / EN`) **`/workflow`** bergaya Warm Studio Anti-Slop untuk menampilkan cara kerja Agent OS & Quality Gates SleepyKoala.

## 2. Keputusan yang Ditetapkan (Locked Decisions)
- **URL / Rute:** `/workflow` (ditambahkan ke `src/App.tsx` dan `src/components/Navbar.tsx`).
- **Domain:** `https://sleepykoala.cv` sebagai custom domain pendamping; `https://sleepykoala.pages.dev` tetap aktif permanen (melindungi Google Play Store links & `app-ads.txt`).
- **Penyimpanan Data:** 100% statis terstruktur di `src/data/workflowData.ts` + `src/locales/id.ts` & `en.ts` (tidak mengubah struktur Google Sheets CMS produksi).
- **Bahasa UI (`ID / EN`):** Paritas penuh `DeepWiden<typeof id>` tanpa teks campuran.
- **Hal yang Sengaja Ditunda:** Tidak memasang aplikasi tugas eksternal tambahan (CofferSpace); memori lintas-proyek tetap menggunakan Obsidian Vault & `CURRENT_CHECKPOINT.md`.

## 3. Rancangan Teknis & Batas Keamanan (Technical & Security Scope)
- **Komponen yang Disentuh:** `AGENTS.md`, `AGENTS.local.example.md`, `.gitignore`, `scripts/check-file-policy.js`, `docs/briefs/*`, `docs/deployment/OLA_CV_CUSTOM_DOMAIN_GUIDE.md`, `src/data/workflowData.ts`, `src/locales/id.ts`, `src/locales/en.ts`, `src/pages/WorkflowPage.tsx`, `src/App.tsx`, `src/components/Navbar.tsx`, `src/test/WorkflowPage.test.tsx`.
- **Modul Kritis yang Wajib Tetap Utuh:** Tester API, Admin OTP, CMS Progress, GitHub Webhook, Security Scanners (`ARCHITECTURE_MAP.md`).
- **Batasan Privasi & Zero-Cost:** Nol rahasia, nol PII, nol path absolut Windows di file Git; biaya Rp 0 (Cloudflare Free Zone + Pages Free Tier; catatan perpanjangan `.cv` tahun ke-2 ~$10/tahun bersifat opsional).

## 4. Indikator Selesai (Verification Gates)
- [x] Cloudflare Zone `sleepykoala.cv` + Pages Custom Domain + proxied `CNAME` terkonfigurasi via Cloudflare API.
- [x] `npm run lint` (0 errors)
- [x] `npm run build` (exit 0)
- [x] `npm test -- --run --fileParallelism=false` (46/46 suites, 828/828 tests pass)
- [x] `npm run security:scan`, `security:privacy`, `security:files`, `security:test` (100% pass)
