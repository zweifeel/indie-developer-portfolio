# Panduan Custom Domain `sleepykoala.cv` (Ola.cv) + Cloudflare Pages

Dokumen ini mencatat konfigurasi nyata domain **`sleepykoala.cv`** yang terhubung ke proyek Cloudflare Pages **`sleepykoala`** (`https://sleepykoala.pages.dev`).

---

## 1. Status Sisi Cloudflare (Sudah Dikonfigurasi Otomatis)

- **Proyek Cloudflare Pages:** `sleepykoala` (`sleepykoala.pages.dev`)
- **Custom Domain Terikat:** `sleepykoala.cv`
- **Zone DNS Cloudflare (`Free Plan Rp 0`):** `sleepykoala.cv` (Zone ID: `dd78912e8c8e1000ee5fae2a5fc6744c`)
- **DNS Record di Cloudflare:**
  - `Type`: `CNAME`
  - `Name`: `sleepykoala.cv` (`@`)
  - `Target`: `sleepykoala.pages.dev`
  - `Proxy Status`: Proxied (`true`, HTTPS/SSL otomatis aktif begitu nameserver terpropagasi)

---

## 2. Langkah Terakhir di Dashboard `Ola.cv` (Salin–Tempel 2 Baris)

Buka tab **`https://ola.cv`** di browser Anda -> masuk ke manajemen domain **`sleepykoala.cv`** -> buka menu **Nameservers / Custom Nameservers**, lalu ganti nameserver bawaan dengan **2 alamat Cloudflare berikut**:

1. **Nameserver 1:** `remy.ns.cloudflare.com`
2. **Nameserver 2:** `tricia.ns.cloudflare.com`

Klik **Save / Update Nameservers**, lalu tunggu **5–15 menit** (propagasi DNS global maksimal 24 jam).

Setelah aktif:
- `https://sleepykoala.cv` dan `https://sleepykoala.cv/workflow` akan terbuka dengan gembok HTTPS resmi.
- Seluruh fitur (Tester Google Play, Kantor Virtual 3D, `/projects`, `/about`, `/workflow`, dan `/admin`) bekerja otomatis karena backend Cloudflare Pages Functions memakai jalur *same-origin*.

---

## 3. Kebijakan Dual-Domain & Pengingat Tahun ke-2 (Anggaran Nol)

- **Pertahankan `sleepykoala.pages.dev` tetap aktif!** Cloudflare Pages mendukung dua domain bersamaan. Jangan mengganti tautan Google Play Store (`DompetNalar`, Closed Testing `Mobile Kasir`) maupun `app-ads.txt` dari `sleepykoala.pages.dev` agar tetap permanen gratis seumur hidup.
- **Perpanjangan Tahun ke-2 (`Ola.cv`):** Promo `.cv` gratis hanya berlaku pada **Tahun ke-1**. Tahun ke-2 memiliki biaya perpanjangan standar (~$10/tahun) yang sifatnya opsional; jika suatu saat tidak diperpanjang, `https://sleepykoala.pages.dev` tetap berjalan normal tanpa gangguan.
