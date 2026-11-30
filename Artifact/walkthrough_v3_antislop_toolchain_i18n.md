# Walkthrough Plan v3 — Warm Studio Anti-Slop, 3D Blender Toolchain, i18n ID/EN & Live QA

Dokumen ini merangkum seluruh pekerjaan nyata dan hasil verifikasi **Plan v3 + `/learn`** untuk portofolio **SleepyKoala Studio (Alaric Yusaful Ilmi)** pada workspace `E:\Antigravity Project\indie-developer-portfolio`.

---

## 1. Perbaikan Identitas Visual (Zero Neon & Zero AI Slop)
- **Palet Warm Studio (`#111317`, `#181B21`, `#F2F0EB`, `#D97757`, `#6B9E78`, `#7FA1C3`, `#D4A359`):** Menghapus seluruh gradien neon cyan/ungu/pink dan teks klise *"Crafting Digital Experiences That Delight"* dari halaman publik (`HomePage`, `ProjectsPage`, `ProjectDetailPage`, `AboutPage`, `FeedbackPage`, `PrivacyPolicyPage`, `DeleteAccountPage`, `Navbar`, `Footer`, `ThreeCampusCanvas`, `VisitorCommandConsole`, `RegistrationModal`).
- **Harmoni `<sakuga-button>` & CSS Cascade:** Token `--sk-*` diletakkan di `:root` luar `@layer base` di [src/index.css](file:///E:/Antigravity%20Project/indie-developer-portfolio/src/index.css) serta `const P` / `VARS` di [src/lib/sakuga-button.js](file:///E:/Antigravity%20Project/indie-developer-portfolio/src/lib/sakuga-button.js) dan [public/assets/sakuga-button.js](file:///E:/Antigravity%20Project/indie-developer-portfolio/public/assets/sakuga-button.js) disesuaikan ke Warm Studio (`#D97757` border, `#1C2029` fill, `#F2F0EB` text).

## 2. Profil CV, Foto Asli, Game Roblox Rilis & YouTube
- **Halaman `/about` & Unduhan PDF CV ([src/pages/AboutPage.tsx](file:///E:/Antigravity%20Project/indie-developer-portfolio/src/pages/AboutPage.tsx), [src/data/developer.ts](file:///E:/Antigravity%20Project/indie-developer-portfolio/src/data/developer.ts)):** Menampilkan foto `alaric-photo.jpg`, riwayat kerja IT Support/CCTV/Jaringan sejak 2018, keahlian Roblox/Blender/Python/AI Orchestration, serta dua berkas CV siap unduh: `Alaric_Yusaful_Ilmi_CV_2026_EN.pdf` dan `Alaric_Yusaful_Ilmi_CV_2026_ID.pdf` (nomor HP/NIK dipisahkan dari repo publik agar `security:privacy` tetap lulus 100%).
- **Showcase Proyek Nyata ([src/data/showcaseCatalog.ts](file:///E:/Antigravity%20Project/indie-developer-portfolio/src/data/showcaseCatalog.ts)):** Menampilkan 2 game Roblox rilis publik (*Clear The Desert* & *Lavaland Escape Obby* `https://www.roblox.com/games/89959303391972/Lavaland-Escape-Obby`), galeri screenshot nyata proyek, dan 2 channel YouTube (`@BlockhewnGames` & `@IfParadoxSci`), dengan menjaga `src/data/projects.json` tepat pada 6 proyek kanonikal.

## 3. Pipeline 3D Blender 5.2.2 LTS, Ikon Anti-Slop, VFX G6 & Audio Micro-SFX
- **3 Ikon 3D Blender + Inkscape (`512×512`):** Ikon `dompetnalar`, `mobile-kasir`, dan `worklume` dirender transparan di Blender 5.2.2 LTS lalu dikomposisikan ke frame SVG Warm Studio via Inkscape.
- **Latar Three.js Interaktif + Tekstur VFX G6 (`[src/components/InteractiveStudioBackground.tsx](file:///E:/Antigravity%20Project/indie-developer-portfolio/src/components/InteractiveStudioBackground.tsx)`):** Menggunakan tekstur 4-lapis putih di atas hitam murni `studio_mote_4layer.png` (`256×256`) dengan `THREE.AdditiveBlending` non-neon.
- **Kru Kantor & Furnitur Orisinil Blender (`[src/components/virtual-office/ThreeCampusCanvas.tsx](file:///E:/Antigravity%20Project/indie-developer-portfolio/src/components/virtual-office/ThreeCampusCanvas.tsx)` & `[src/components/virtual-office/three/kayKitModelLoader.ts](file:///E:/Antigravity%20Project/indie-developer-portfolio/src/components/virtual-office/three/kayKitModelLoader.ts)`):** Memuat `office_worker_male.glb` & `office_worker_female.glb` bergantian, menempatkan `office_lounge_sofa.glb` di tengah lounge tanpa tumpang tindih serta `office_desk_setup.glb` di tiap ruang proyek, menambahkan animasi jalan/duduk aman terhadap pivot limb GLB, dan menghentikan `isAutoTransitioning` saat user menggeser atau melakukan scroll.
- **Micro-SFX 100% FOSS (`[src/services/studioAudioService.ts](file:///E:/Antigravity%20Project/indie-developer-portfolio/src/services/studioAudioService.ts)`):** Klip `.ogg` (`ui-tap.ogg` dan `room-focus.ogg`) disintesis dengan SoX + FFmpeg (`-18 LUFS`), nonaktif/mute secara bawaan dengan tombol speaker di Navbar.

## 4. Sistem Bahasa Dinamis (`ID / EN`) & Keamanan
- **Paritas Lengkap `id.ts` / `en.ts` & `LanguageContext.tsx`:** Tipe `DeepWiden<typeof id>` memvalidasi kelengkapan kunci ID & EN; seluruh halaman publik dan komponen menggunakan `useLanguage()`, dan diuji otomatis lewat [src/test/i18nLanguageToggle.test.tsx](file:///E:/Antigravity%20Project/indie-developer-portfolio/src/test/i18nLanguageToggle.test.tsx).
- **Security Headers & Local Preview Middleware:** Menambahkan CSP ketat, HSTS, dan COOP di [public/_headers](file:///E:/Antigravity%20Project/indie-developer-portfolio/public/_headers) serta `configurePreviewServer` di [vite.config.ts](file:///E:/Antigravity%20Project/indie-developer-portfolio/vite.config.ts) agar `vite preview` melayani `/api/projects` & `/api/settings` secara lokal tanpa mengubah aturan fail-closed produksi.

## 5. Hasil Verifikasi Akhir & Bukti Visual
| Pemeriksaan | Hasil Aktual |
| :--- | :--- |
| `npm run lint` (`oxlint`) | **0 errors** (31 warnings) |
| `npm run build` (`tsc -b && vite build`) | **PASS** — `2110 modules transformed` |
| `npm run security:scan` | **PASS** — Zero actionable secrets/PII |
| `npm run security:privacy` | **PASS** — Zero HP/NIK leak (`2540` tracked files checked) |
| `npm run security:test` | **PASS** — `2/2` files, `31/31` tests |
| `npm test` (`vitest run`) | **PASS** — `43/43` files, `808/808` tests (0 failed) |
| Live SPA QA Desktop (`1440×900`, `vite preview`) | **PASS** — `0` console errors pada `/`, `/projects`, `/about`; `ID -> EN` live terverifikasi; 6 ikon & foto termuat (`naturalWidth > 0`) |
| Live SPA QA Mobile (`390×844` emulate) | **PASS** — `/` (`scrollWidth: 390 <= 390`), `/about` (`scrollWidth: 390 <= 390`), `0` console errors |

### Tangkapan Layar Verifikasi (`Artifact/`)
- [v3_home_id.png](file:///E:/Antigravity%20Project/indie-developer-portfolio/Artifact/v3_home_id.png) — Beranda Desktop (ID, 6 Proyek Live)
- [v3_home_en.png](file:///E:/Antigravity%20Project/indie-developer-portfolio/Artifact/v3_home_en.png) — Beranda Desktop (Mode EN + Ruang Kerja 3D)
- [v3_campus_3d.png](file:///E:/Antigravity%20Project/indie-developer-portfolio/Artifact/v3_campus_3d.png) — Kampus Kantor Virtual 3D Blender & Lounge
- [v3_projects.png](file:///E:/Antigravity%20Project/indie-developer-portfolio/Artifact/v3_projects.png) — Katalog Proyek + Ikon 3D Blender
- [v3_about.png](file:///E:/Antigravity%20Project/indie-developer-portfolio/Artifact/v3_about.png) — Halaman Tentang Pengembang & CV
- [v3_home_mobile.png](file:///E:/Antigravity%20Project/indie-developer-portfolio/Artifact/v3_home_mobile.png) — Tampilan Mobile `390×844` (Beranda)
- [v3_about_mobile.png](file:///E:/Antigravity%20Project/indie-developer-portfolio/Artifact/v3_about_mobile.png) — Tampilan Mobile `390×844` (About & CV)
