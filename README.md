# Heyriyz's Company — 3D Voxel AI Office

Simulasi kantor AI 3D bergaya voxel art berbasis browser yang 100% gratis, modular, dan siap dijalankan langsung di **GitHub Pages**.

## Fitur Utama
- **Kantor 3D Voxel Interaktif (Three.js):** 3 tema (**Cozy / Cyber / Clean**), mode **Siang / Malam**, jam dinding real-time, uap kopi, LED server berkedip, serta kontrol kamera orbit.
- **Karyawan Modular:** 5 gaya rambut, 4 aksesori, animasi jalan menghindari meja, duduk mengetik, ngopi, cek Kanban, dan rapat bersama.
- **Sistem Rekrut & Backup:** Tambah karyawan lewat preset peran, simpan lokal di browser, export ke `data/company.json`, serta **Backup Penuh / Restore File** (tanpa menyertakan API Key).
- **Ruang Misi Multi-Agent (`js/ai.js`):**
  - Alur **Estafet Tim (Pipeline)** dengan rangkuman final CEO, **Rapat Meja Bundar**, dan **Tugas 1 Karyawan**.
  - Mendukung **Mode Simulasi**, **Google Gemini API** (default `gemini-3.5-flash-lite`), **Groq**, **GitHub Models**, dan **Custom OpenAI-Compatible**.
  - Auto-retry otomatis untuk error sementara (`429`, `502`, `503`, `504`) dan efek suara notifikasi Web Audio API.

## Struktur File
heyriyz-company/
├── index.html          # Tampilan utama & panel HUD
├── css/style.css       # Gaya responsif desktop & mobile
├── js/ai.js            # Modul provider AI, auto-retry & riwayat misi
├── js/app.js           # Engine kantor 3D voxel, animasi & backup/restore
└── data/company.json   # Data tim default perusahaan


## Cara Pakai di GitHub Pages
1. Buka **Settings → Pages** pada repository ini.
2. Pilih Branch **`main`**, folder **`/ (root)`**, lalu klik **Save**.
3. Buka link GitHub Pages yang muncul.
4. Klik **`AI Set`** di bar atas (atau klik badge **`AI: Simulasi`**), pilih provider (disarankan **Google Gemini API**), tempel API Key, klik **`Tes Koneksi`**, lalu **`Simpan Pengaturan`**.

## Keamanan
API Key **tidak pernah** ditulis ke kode repository, tidak ikut di-export ke `company.json`, dan tidak ikut dalam file **Backup Penuh**. Kunci hanya tersimpan lokal di `localStorage` browser pengguna.
