# Rencana Revisi v3: Optimalisasi Total Toolchain Laptop (Blender, PhotoCraft, Inkscape, SoX/FFmpeg), Penghapusan Total Sisa Neon, 100% i18n Dinamis ID/EN, VFX 4-Layer & Upgrade 3D Crew AI

> [!NOTE]
> **Status:** Disetujui Owner untuk eksekusi bertahap 100% tanpa fake-pass.

---

## 1. Hasil Audit Aplikasi Terpasang di Laptop Owner (Terverifikasi Nyata)

| Kategori | Aplikasi Terverifikasi di Laptop | Lokasi / Kanal | Peran pada Eksekusi v3 |
| :--- | :--- | :--- | :--- |
| **3D Studio** | **Blender `5.2.2 LTS`** + MCP Live GUI | `E:\Blender\` (`127.0.0.1:9876`) | Upgrade model pekerja kantor & furnitur, serta render ikon transparan (`film_transparent=True`). |
| **Raster & VFX** | **PhotoCraft CLI** (`photocraft-cli.exe`) | `E:\Antigravity_Global\Apps\PhotoCraft\` | Finishing ikon studio & generasi/polesan tekstur VFX 4-layer `#000000`. |
| **Vector & Emblem** | **Inkscape** (`inkscape.com`) | `E:\Inkscape\bin\inkscape.com` | Ekspor vektor SVG $\rightarrow$ PNG resolusi tinggi 512×512 untuk frame/emblem ikon studio. |
| **Procedural VFX** | **`procedural_flipbook_generator.py`** | `E:\Antigravity_Global\VFX_Library\Scripts\` | Generasi sprite tekstur partikel 4-layer `#FFFFFF` on `#000000` (G6 `vfx-section-breakdown`). |
| **Audio / SFX** | **SoX** + **FFmpeg / FFprobe** | `E:\Antigravity_Global\Apps\SoX\` & `FFmpeg\` | Sintesis & normalisasi (`-18 LUFS`) micro-SFX taktil (`.ogg`, mute-by-default). |
| **Live Browser QA** | **Chrome DevTools MCP** + `vite preview` | `chrome-devtools-mcp` | Uji E2E interaktif SPA (`/`, `/projects`, `/about`), klik toggle `ID / EN`, cek `scrollWidth <= innerWidth` di `390×844` & `1440×900`, dan Vision QA. |

---

## 2. Fase Eksekusi (Fase 0 – Fase 6)
1. **Fase 0:** Simpan & mirror `plan_v3_studio_toolchain_antislop_i18n_vfx.md` dan `learning_proposal.md`.
2. **Fase 1 (`/learn`):** Update `anti-slop-ui` & `sakuga-vfx-ui`, buat `laptop-foss-studio-pipeline` & `bilingual-i18n-react`, update `GEMINI.md`, dan audit via `nvidia-skillspector`.
3. **Fase 2:** Perbaiki cascade CSS `--sk-*` & `const P` pada `sakuga-button.js`, bersihkan seluruh sisa neon/cyan/emerald/animate-pulse di seluruh komponen publik.
4. **Fase 3:** Render ulang ikon Blender transparan + finishing PhotoCraft/Inkscape, serta buat tekstur partikel VFX G6 4-layer `#000000` untuk `InteractiveStudioBackground.tsx` + evolusi skill G6 & sync Obsidian Vault.
5. **Fase 4:** Upgrade pekerja kantor (`office_worker_male.glb` & `office_worker_female.glb`) dan furnitur detail di Blender `5.2.2 LTS`, perbaiki kontrol kamera & animasi gerak Crew AI, serta tambahkan micro-SFX opt-in dari SoX/FFmpeg.
6. **Fase 5:** 100% Dynamic i18n (`ID / EN`) di semua komponen & halaman + unit test toggle + perbaikan mobile `390×844` zero horizontal overflow.
7. **Fase 6:** Verifikasi penuh (`lint`, `build`, `security:scan`, `security:privacy`, `security:test`, `npm test`), Live SPA QA via `npx vite preview` + Chrome DevTools MCP, Vision QA screenshot, serta pembaruan `CURRENT_CHECKPOINT.md`, `END_TO_END_PROOF.md`, `walkthrough.md`, & Obsidian Vault.
