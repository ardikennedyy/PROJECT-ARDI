import { Language } from '../types'

export const COPY: Record<
  Language,
  {
    brandSub: string
    steps: { gallery: string; camera: string; editor: string; result: string }
    gallery: {
      badge: string
      title: string
      subtitle: string
      useTemplate: string
      poses: string
      categories: {
        all: string
        canva: string
        'korean-4cut': string
        'retro-film': string
        y2k: string
        minimalis: string
        'acara-spesial': string
        custom: string
      }
    }
    prep: {
      badge: string
      title: string
      subtitle: string
      poseTitle: string
      poseDesc: string
      required: string
      printTitle: string
      printDesc: string
      featuresTitle: string
      featuresDesc: string
      timerTitle: string
      timerDesc: string
      retakeTitle: string
      retakeDesc: string
      boomerangTitle: string
      boomerangDesc: string
      lightingTitle: string
      lightingDesc: string
      summaryTitle: string
      readyPrint: string
      selectedTemplate: string
      poseCount: string
      printPackage: string
      cameraTimer: string
      kioskPayment: string
      totalPayment: string
      freeDemoNote: string
      guideTitle: string
      guide1: string
      guide2: string
      guide3: string
      startBtn: string
      backBtn: string
    }
    camera: {
      poseOf: string
      liveStudio: string
      colorFilter: string
      timer: string
      mirror: string
      beauty: string
      retake: string
      retakeLeft: string
      capture: string
      capturing: string
      uploadFallback: string
      previewTitle: string
      previewSub: string
      takingNow: string
      photoLabel: string
      sessionProgress: string
      photosDone: string
      goToEditor: string
      cameraDeniedTitle: string
      cameraDeniedDesc: string
      retryCamera: string
      useSample: string
    }
    editor: {
      canvasTitle: string
      canvasSub: string
      resolution: string
      reset: string
      studioTitle: string
      studioSub: string
      finishBtn: string
      frameSection: string
      choices: string
      customColor: string
      uploadBg: string
      stickerSection: string
      stickerHint: string
      doodleBtn: string
      doodleActive: string
      clearDoodle: string
      selectedSticker: string
      active: string
      stickerSize: string
      stickerRotate: string
      deleteSticker: string
      captionSection: string
      footerTitleLabel: string
      footerDateLabel: string
      patterns: {
        solid: string
        gingham: string
        holographic: string
        marble: string
        'classic-black': string
      }
    }
    result: {
      badge: string
      title: string
      subtitle: string
      playGif: string
      stopGif: string
      gifHint: string
      instantAccess: string
      scanTitle: string
      scanDesc: string
      copy: string
      copied: string
      downloadTitle: string
      downloadPng: string
      downloadGif: string
      exporting: string
      printTitle: string
      glossyBadge: string
      print2Strip: string
      print2StripDesc: string
      print1Sheet: string
      print1SheetDesc: string
      printNow: string
      takeAgain: string
      backToEditor: string
    }
  }
> = {
  id: {
    brandSub: 'SELFIE BOOTH',
    steps: {
      gallery: 'Galeri Template',
      camera: 'Sesi Foto',
      editor: 'Editor',
      result: 'Hasil & Cetak',
    },
    gallery: {
      badge: '24 Koleksi Frame Studio & Canva',
      title: 'Pilih Template Photobooth Favoritmu',
      subtitle:
        'Mulai dari koleksi Canva eksklusif, Korean 4-Cut klasik, hingga strip film analog 35mm. Pilih bingkai yang paling pas dengan gayamu sebelum masuk ke sesi foto.',
      useTemplate: 'Gunakan Template',
      poses: 'Pose',
      categories: {
        all: 'Semua',
        canva: 'Koleksi Canva',
        'korean-4cut': 'Korean 4-Cut',
        'retro-film': 'Retro & Film',
        y2k: 'Y2K',
        minimalis: 'Minimalis',
        'acara-spesial': 'Acara Spesial',
        custom: 'Frame Saya',
      },
    },
    prep: {
      badge: 'Gaya Selfie Time • Langkah Sebelum Kamera',
      title: 'Persiapan Sesi Foto',
      subtitle:
        'Atur jumlah pose, paket cetak, dan fitur kamera favoritmu sebelum hitungan mundur dimulai.',
      poseTitle: 'Pilih Jumlah Pose',
      poseDesc: 'Tentukan berapa kali kamera akan memotret',
      required: 'Wajib Pilih',
      printTitle: 'Pilih Jumlah Cetak',
      printDesc: 'Cetak instan kertas foto premium anti-air',
      featuresTitle: 'Mode & Fitur Tambahan',
      featuresDesc: 'Sesuaikan kenyamanan saat sesi pemotretan',
      timerTitle: 'Timer Otomatis (3s / 5s / 10s)',
      timerDesc: 'Jeda hitungan mundur sebelum jepretan',
      retakeTitle: 'Kesempatan Ulang (Retake 1x)',
      retakeDesc: 'Ulangi 1 pose jika kurang puas',
      boomerangTitle: 'Simpan Video Boomerang / GIF',
      boomerangDesc: 'Dapatkan file gerak lucu di layar hasil',
      lightingTitle: 'Mode Pencahayaan Booth',
      lightingDesc: 'Atur karakter cahaya kamera',
      summaryTitle: 'Ringkasan Pilihan',
      readyPrint: 'Siap Cetak',
      selectedTemplate: 'Template Terpilih',
      poseCount: 'Jumlah Pose',
      printPackage: 'Paket Cetak',
      cameraTimer: 'Timer Kamera',
      kioskPayment: 'Metode Pembayaran Kiosk',
      totalPayment: 'Total Pembayaran',
      freeDemoNote: 'Mode Personal: Gratis langsung mulai tanpa bayar',
      guideTitle: 'Panduan Singkat Selfie Time',
      guide1: 'Siapkan pose terbaikmu',
      guide2: 'Ikuti hitungan mundur di layar',
      guide3: 'Edit stiker & cetak instan',
      startBtn: 'Mulai Sesi Foto Sekarang',
      backBtn: 'Kembali ke Galeri',
    },
    camera: {
      poseOf: 'dari',
      liveStudio: 'LIVE STUDIO',
      colorFilter: 'Filter Warna:',
      timer: 'Timer:',
      mirror: 'Mirror Kamera',
      beauty: 'Efek Beauty (Skin Smooth)',
      retake: 'Ulangi',
      retakeLeft: 'Retake Tersisa:',
      capture: 'Ambil Foto',
      capturing: 'Bersiap...',
      uploadFallback: 'Upload Foto',
      previewTitle: 'Pratinjau Strip',
      previewSub: 'Terisi otomatis secara real-time',
      takingNow: 'Sedang Diambil...',
      photoLabel: 'Foto',
      sessionProgress: 'Progres Sesi',
      photosDone: 'Foto Selesai',
      goToEditor: 'Lanjut ke Editor',
      cameraDeniedTitle: 'Kamera Belum Tersedia',
      cameraDeniedDesc:
        'Izinkan akses kamera browser, atau pakai tombol Upload Foto / Mode Demo Studio di bawah.',
      retryCamera: 'Coba Akses Kamera',
      useSample: 'Isi Pose Demo Studio',
    },
    editor: {
      canvasTitle: 'Kanvas Preview',
      canvasSub: 'Klik & seret stiker untuk memindahkan atau atur ukuran di sebelah kanan',
      resolution: 'Resolusi Cetak: 1200 × 3600 px (300 DPI)',
      reset: 'Reset Kustomisasi',
      studioTitle: 'Studio Kustomisasi',
      studioSub: 'Atur frame, stiker & teks',
      finishBtn: 'Selesai & Simpan Hasil',
      frameSection: '1. Warna & Pola Frame',
      choices: '5 Pilihan',
      customColor: 'Warna Kustom',
      uploadBg: 'Upload Background Sendiri',
      stickerSection: '2. Koleksi Stiker Lucu & Estetik',
      stickerHint: 'Klik untuk tempel • Seret untuk atur posisi',
      doodleBtn: 'Doodle Pen (Tanda Tangan)',
      doodleActive: 'Mode Coretan Aktif (Klik lagi untuk selesai)',
      clearDoodle: 'Hapus Coretan',
      selectedSticker: 'Kontrol Stiker Terpilih',
      active: 'Aktif',
      stickerSize: 'Ukuran Stiker',
      stickerRotate: 'Rotasi',
      deleteSticker: 'Hapus Stiker',
      captionSection: '3. Teks & Tanggal Bawah',
      footerTitleLabel: 'Judul Strip',
      footerDateLabel: 'Tanggal / Catatan',
      patterns: {
        solid: 'Polos Pastel',
        gingham: 'Gingham',
        holographic: 'Holografik',
        marble: 'Marmer',
        'classic-black': 'Hitam Klasik',
      },
    },
    result: {
      badge: 'Sesi Selesai • Resolusi Penuh Siap',
      title: 'Hasil Akhir & Cetak Studio',
      subtitle: 'Simpan salinan digital HD atau cetak langsung ke kertas foto studio 4R.',
      playGif: 'Putar Animasi GIF',
      stopGif: 'Hentikan Animasi',
      gifHint: 'Lihat rekaman proses pose',
      instantAccess: 'AKSES INSTAN',
      scanTitle: 'Scan untuk Download ke HP',
      scanDesc: 'Bagikan tautan sesi atau simpan foto HD & animasi langsung dari perangkatmu.',
      copy: 'Salin',
      copied: 'Tersalin!',
      downloadTitle: 'Download File Digital',
      downloadPng: 'Download Foto PNG HD',
      downloadGif: 'Download Video Boomerang',
      exporting: 'Memproses...',
      printTitle: 'Opsi Cetak Fisik',
      glossyBadge: 'Kertas 4R Glossy',
      print2Strip: 'Cetak 2 Strip (4R)',
      print2StripDesc: '2 salinan strip potong',
      print1Sheet: 'Cetak 1 Lembar',
      print1SheetDesc: '1 lembar penuh 4R',
      printNow: 'Cetak Sekarang',
      takeAgain: 'Foto Lagi',
      backToEditor: 'Kembali Edit',
    },
  },
  en: {
    brandSub: 'SELFIE BOOTH',
    steps: {
      gallery: 'Template Gallery',
      camera: 'Photo Session',
      editor: 'Editor',
      result: 'Result & Print',
    },
    gallery: {
      badge: '24 Curated Studio & Canva Frames',
      title: 'Pick Your Favorite Photobooth Template',
      subtitle:
        'From exclusive Canva designs and classic Korean 4-Cut to authentic 35mm analog film strips. Choose your vibe before stepping into the booth.',
      useTemplate: 'Use Template',
      poses: 'Poses',
      categories: {
        all: 'All',
        canva: 'Canva Collection',
        'korean-4cut': 'Korean 4-Cut',
        'retro-film': 'Retro & Film',
        y2k: 'Y2K',
        minimalis: 'Minimalist',
        'acara-spesial': 'Special Event',
        custom: 'My Frames',
      },
    },
    prep: {
      badge: 'Selfie Time Style • Pre-Camera Setup',
      title: 'Session Preparation',
      subtitle:
        'Set your pose count, print package, and favorite camera features before the countdown begins.',
      poseTitle: 'Choose Pose Count',
      poseDesc: 'Decide how many shots the camera will take',
      required: 'Required',
      printTitle: 'Choose Print Package',
      printDesc: 'Instant waterproof studio-grade glossy prints',
      featuresTitle: 'Modes & Extra Features',
      featuresDesc: 'Customize your shooting comfort',
      timerTitle: 'Auto Timer (3s / 5s / 10s)',
      timerDesc: 'Countdown delay before each shot',
      retakeTitle: 'Retake Chance (1x)',
      retakeDesc: 'Retake 1 pose if you want a better shot',
      boomerangTitle: 'Save Boomerang Video / GIF',
      boomerangDesc: 'Get a fun animated loop on the result screen',
      lightingTitle: 'Booth Lighting Mode',
      lightingDesc: 'Adjust studio camera lighting mood',
      summaryTitle: 'Selection Summary',
      readyPrint: 'Ready to Print',
      selectedTemplate: 'Selected Template',
      poseCount: 'Pose Count',
      printPackage: 'Print Package',
      cameraTimer: 'Camera Timer',
      kioskPayment: 'Kiosk Payment Method',
      totalPayment: 'Total Payment',
      freeDemoNote: 'Personal Mode: Free instant start, no payment required',
      guideTitle: 'Quick Selfie Time Guide',
      guide1: 'Strike your best pose',
      guide2: 'Follow the on-screen countdown',
      guide3: 'Decorate with stickers & print',
      startBtn: 'Start Photo Session Now',
      backBtn: 'Back to Gallery',
    },
    camera: {
      poseOf: 'of',
      liveStudio: 'LIVE STUDIO',
      colorFilter: 'Color Filter:',
      timer: 'Timer:',
      mirror: 'Mirror Camera',
      beauty: 'Beauty Glow (Skin Smooth)',
      retake: 'Retake',
      retakeLeft: 'Retakes Left:',
      capture: 'Take Photo',
      capturing: 'Get Ready...',
      uploadFallback: 'Upload Photo',
      previewTitle: 'Strip Preview',
      previewSub: 'Auto-filled in real-time',
      takingNow: 'Capturing...',
      photoLabel: 'Photo',
      sessionProgress: 'Session Progress',
      photosDone: 'Photos Done',
      goToEditor: 'Continue to Editor',
      cameraDeniedTitle: 'Camera Not Available',
      cameraDeniedDesc:
        'Allow browser camera access, or use Upload Photo / Studio Demo Mode below.',
      retryCamera: 'Retry Camera',
      useSample: 'Fill Studio Demo Pose',
    },
    editor: {
      canvasTitle: 'Preview Canvas',
      canvasSub: 'Click & drag stickers to reposition or resize them on the right',
      resolution: 'Print Resolution: 1200 × 3600 px (300 DPI)',
      reset: 'Reset Customization',
      studioTitle: 'Customization Studio',
      studioSub: 'Tune frame, stickers & text',
      finishBtn: 'Finish & Save Result',
      frameSection: '1. Frame Color & Pattern',
      choices: '5 Options',
      customColor: 'Custom Color',
      uploadBg: 'Upload Custom Background',
      stickerSection: '2. Cute & Aesthetic Stickers',
      stickerHint: 'Click to place • Drag to position',
      doodleBtn: 'Doodle Pen (Signature)',
      doodleActive: 'Doodle Mode Active (Click again to exit)',
      clearDoodle: 'Clear Doodles',
      selectedSticker: 'Selected Sticker Controls',
      active: 'Active',
      stickerSize: 'Sticker Size',
      stickerRotate: 'Rotation',
      deleteSticker: 'Remove Sticker',
      captionSection: '3. Footer Text & Date',
      footerTitleLabel: 'Strip Title',
      footerDateLabel: 'Date / Note',
      patterns: {
        solid: 'Solid Pastel',
        gingham: 'Gingham',
        holographic: 'Holographic',
        marble: 'Marble',
        'classic-black': 'Classic Black',
      },
    },
    result: {
      badge: 'Session Complete • Full Resolution Ready',
      title: 'Final Result & Studio Print',
      subtitle: 'Download your HD digital copy or print directly to 4R studio photo paper.',
      playGif: 'Play GIF Animation',
      stopGif: 'Stop Animation',
      gifHint: 'Watch your pose sequence replay',
      instantAccess: 'INSTANT ACCESS',
      scanTitle: 'Scan to Download to Phone',
      scanDesc: 'Share your session link or download the HD photo & boomerang directly.',
      copy: 'Copy',
      copied: 'Copied!',
      downloadTitle: 'Download Digital Files',
      downloadPng: 'Download HD PNG Photo',
      downloadGif: 'Download Boomerang Video',
      exporting: 'Exporting...',
      printTitle: 'Physical Print Options',
      glossyBadge: '4R Glossy Paper',
      print2Strip: 'Print 2 Strips (4R)',
      print2StripDesc: '2 cuttable strip copies',
      print1Sheet: 'Print 1 Full Sheet',
      print1SheetDesc: '1 full 4R print',
      printNow: 'Print Now',
      takeAgain: 'Take Another Photo',
      backToEditor: 'Back to Editor',
    },
  },
}
