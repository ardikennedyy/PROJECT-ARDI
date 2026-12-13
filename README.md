<div align="center">
  <img src="public/icons/icon-192.png" alt="KilatStudio Logo" width="84" height="84" />
  <h1>KilatStudio — Selfie Booth</h1>
  <p>
    <strong>Studio photobooth online modern bergaya boutique studio — langsung dari browser, 100% gratis, privat, dan siap cetak HD.</strong>
  </p>

  <p>
    <a href="https://kilatstudio-booth.vercel.app" target="_blank">
      <img src="https://img.shields.io/badge/Live_Demo-Vercel-1e1b19?style=for-the-badge&logo=vercel&logoColor=white" alt="Live Demo" />
    </a>
    <img src="https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=1e1b19" alt="React 19" />
    <img src="https://img.shields.io/badge/TypeScript-5.7-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
    <img src="https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS" />
    <img src="https://img.shields.io/badge/Vite-6-646CFF?style=for-the-badge&logo=vite&logoColor=white" alt="Vite" />
    <img src="https://img.shields.io/badge/PWA-Ready-ff5a5f?style=for-the-badge&logo=pwa&logoColor=white" alt="PWA Ready" />
  </p>
</div>

---

## ✨ Tentang Project

**KilatStudio — Selfie Booth** adalah aplikasi web photobooth interaktif yang menghadirkan pengalaman *self-portrait studio* (ala Life4Cuts & Selfie Time) langsung di browser desktop maupun HP—tanpa backend dan tanpa login. Semua pemrosesan kamera, filter, stiker, coretan, hingga export resolusi tinggi berjalan 100% lokal di perangkat pengguna sehingga foto tetap aman dan privat.

🔗 **Live Website:** [https://kilatstudio-booth.vercel.app](https://kilatstudio-booth.vercel.app)

---

## 🎯 Fitur Utama

### 1. 🖼️ 24+ Koleksi Frame Studio & Canva Eksklusif
- **8 Template Canva Eksklusif** dengan pemetaan slot presisi per piksel: *About You (The 1975)*, *Yellow (Coldplay)*, *Glue Song (Beabadoobee)* dengan polaroid miring, *Golden Hour (JVKE)*, *Birds of a Feather (Billie)*, serta seri *RS Panasea* (DNA Blue zig-zag, Pop Yellow, & Navy Mint).
- **16 Template Studio Terkurasi** dengan ornamen vektor khas: *Life4Cuts Classic Pink*, *Kodak 35mm Film Strip* (lubang sproket), *Y2K Cyber Chrome*, *Wedding Floral Gold*, *Birthday Confetti Pop*, *Scrapbook Paper Collage*, *Classic Blue Denim*, *Cyberpunk Neon Grid*, dan lainnya.
- **Custom Frame Builder:** Rancang template frame buatanmu sendiri (gradasi warna, bentuk lubang foto *Kotak / Rounded / Arch / Soft Pill*, header & footer) dan simpan langsung ke galeri.

### 2. 📸 Sesi Kamera Live & Auto-Capture
- **Live Webcam (`getUserMedia`)** lengkap dengan efek flash shutter, suara beep countdown (`3... 2... 1`), *Mirror Kamera*, *Beauty Glow*, *Retake*, serta **Mode Kolase Bareng** (upload foto langsung ke slot mana saja).
- **Auto-Capture Hands-Free:** Sekali klik, kamera otomatis memotret seluruh pose secara berurutan dengan jeda ganti pose.
- **Pose Guide:** Ide pose acak langsung di layar viewfinder supaya tidak mati gaya.
- **6 Filter & Efek Analog 35mm:** *Natural*, *Soft Glow*, *B&W*, *Warm Film*, *Cool Seoul*, *Vintage 98*, plus *35mm Film Grain*, *Date Stamp (`'26`)*, dan *Soft Vignette*.

### 3. 🎨 Studio Editor Interaktif
- **Atur Foto per Slot:** Zoom (`70%–240%`), geser posisi (X/Y), dan tombol cepat **Putar 90°** + rotasi bebas.
- **Tukar Posisi Foto:** Tukar urutan antar pose dengan 1 klik (lengkap dengan sinkronisasi zoom & rotasi).
- **Kustomisasi Frame & Stiker:** Pola frame (*Asli, Gingham, Holografik, Marmer, Hitam Klasik*), warna kustom, *Upload Background Sendiri*, 14 stiker estetik (drag, resize, rotate), **Stiker Teks Bebas**, serta **Doodle Pen** untuk tanda tangan langsung di strip.

### 4. 📥 Multi-Format HD Export, Musik Booth & Album Lokal
- **Export Lengkap:** Download **PNG HD (300 DPI)**, **IG Story / TikTok (9:16 — 1080×1920)** dengan 4 tema latar, **Video Boomerang (`.webm`)**, dan **Cetak Fisik 4R** (2 Strip / 1 Lembar).
- **Musik Booth Vinyl Player:** Dilengkapi piringan vinyl berputar, equalizer animasi, seek bar, lagu bawaan *About You — The 1975*, **Upload Lagu MP3 Sendiri** (tersimpan permanen di IndexedDB), serta *auto-pause* saat keluar tab & *auto-resume* saat kembali.
- **Album Saya:** Carousel riwayat hasil photobooth yang tersimpan otomatis di browser lengkap dengan *lightbox zoom* & download ulang.
- **Desktop & Mobile Native Feel:** Floating glass navbar dengan **Liquid Drag Navigation**, Bottom Navigation Dock khusus HP, Dark/Light Studio Mode, dwibahasa (**ID / EN**), serta **PWA / APK Ready**.

---

## 🛠️ Tech Stack

| Kategori | Teknologi |
| :--- | :--- |
| **Framework** | React 19 + TypeScript |
| **Build Tool** | Vite 6 |
| **Styling** | Tailwind CSS v4 |
| **Icons** | Lucide React |
| **Media & Export** | WebRTC (`getUserMedia`), HTML5 Canvas 2D, MediaRecorder, Web Audio API |
| **Penyimpanan Lokal** | `localStorage` (Album & Custom Frame) + `IndexedDB` (Custom MP3) |
| **Deployment & PWA** | Vercel + Web App Manifest + Service Worker |

---

## 📁 Struktur Project

```text
PROJECT ARDI/
├── public/
│   ├── icons/                 # Ikon PWA & Android (192px & 512px)
│   ├── music/                 # Soundtrack bawaan (about-you.mp3)
│   ├── templates/             # 8 desain template Canva (PNG)
│   ├── creator-ardi.jpg       # Foto profil pembuat
│   ├── favicon.svg            # Ikon tab browser KilatStudio
│   ├── manifest.webmanifest   # Konfigurasi PWA
│   ├── sw.js                  # Service Worker
│   └── _redirects             # SPA routing fallback
├── src/
│   ├── components/
│   │   ├── HomeScreen.tsx
│   │   ├── GalleryScreen.tsx
│   │   ├── SessionPrepScreen.tsx
│   │   ├── LiveCameraScreen.tsx
│   │   ├── EditorScreen.tsx
│   │   ├── ResultScreen.tsx
│   │   ├── Header.tsx
│   │   ├── PhotoStrip.tsx
│   │   ├── TemplateDecorations.tsx
│   │   ├── StudioMusicPill.tsx
│   │   ├── AlbumModal.tsx
│   │   ├── CustomFrameModal.tsx
│   │   ├── CreatorProfileModal.tsx
│   │   └── ScrollReveal.tsx
│   ├── data/
│   │   ├── templates.ts       # Definisi 24 template, filter, stiker & pose
│   │   └── i18n.ts            # Kamus Bahasa Indonesia & English
│   ├── hooks/
│   │   └── useSmoothScroll.ts # Inertial smooth scroll
│   ├── utils/
│   │   ├── canvasExport.ts    # Render PNG HD, IG Story 9:16 & Boomerang
│   │   ├── music.ts           # Audio engine pemutar musik booth
│   │   ├── musicStorage.ts    # Penyimpanan MP3 kustom di IndexedDB
│   │   ├── sound.ts           # Efek suara countdown & shutter kamera
│   │   └── storage.ts         # Penyimpanan Album Saya & Custom Frame
│   ├── App.tsx
│   ├── types.ts
│   └── index.css
├── index.html
├── package.json
└── vite.config.ts
```

---

## 🚀 Cara Menjalankan Secara Lokal

Pastikan **Node.js** (v18+) sudah terpasang di perangkatmu:

```bash
# 1. Clone repository
git clone https://github.com/ardikennedyy/PROJECT-ARDI.git
cd PROJECT-ARDI

# 2. Install dependencies
npm install

# 3. Jalankan development server
npm run dev

# 4. Build untuk produksi
npm run build
```

---

## 👨‍💻 Pembuat

<div align="left">
  <strong>Mochamad Ardiansyah (Ardi)</strong><br />
  Mahasiswa — <em>Universitas Esa Unggul</em><br />
  Hobi: Membuat Website & Bermain Game
</div>

<br />

[![GitHub](https://img.shields.io/badge/GitHub-@ardikennedyy-181717?style=flat-square&logo=github)](https://github.com/ardikennedyy)
[![Instagram](https://img.shields.io/badge/Instagram-@ardikennedy__-E4405F?style=flat-square&logo=instagram&logoColor=white)](https://instagram.com/ardikennedy_)
[![TikTok](https://img.shields.io/badge/TikTok-@ardi.navarrette-000000?style=flat-square&logo=tiktok&logoColor=white)](https://www.tiktok.com/@ardi.navarrette)
