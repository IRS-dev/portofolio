// Paste URL Web App dari Google Apps Script (akhiran /exec) agar pesan langsung masuk ke Google Sheet:
// https://docs.google.com/spreadsheets/d/1YFnmkAOMuK4JpzKL63XxxTq9WQvv6EuGz0MPiSsXae8/edit?gid=0#gid=0
export const CONTACT_SHEET_WEBAPP_URL =
  'https://script.google.com/macros/s/AKfycbxmX2AQFJ2T30U86R0oHrFYogl5xD8zD9vHoYJTnw829QOELM4o0J-19cuab0vON_LizQ/exec';

export const PROFILE = {
  brand: 'Irsdev',
  fullName: 'Irsdev',
  role: 'Fullstack Developer',
  status: 'Mahasiswa UT · Fullstack Developer',
  university: 'Universitas Terbuka (UT)',
  location: 'Indonesia',
  availability: 'AVAILABLE FOR WORK',
  github: 'https://github.com/irs-dev',
  email: 'irsdev.contact@gmail.com',
  bioShort:
    'Mahasiswa Universitas Terbuka sekaligus Fullstack Developer yang fokus membangun aplikasi web interaktif, arsitektur frontend-backend yang rapi, serta pengalaman antarmuka yang responsif dan berkesan.',
  bioExtended:
    'Menggabungkan disiplin akademik di Universitas Terbuka dengan praktik rekayasa perangkat lunak modern. Terbiasa mengerjakan siklus penuh produk web — mulai dari perancangan antarmuka, komponen frontend interaktif, integrasi API, manajemen data, hingga deployment produksi.',
  highlights: [
    { label: 'Status', value: 'Mahasiswa Universitas Terbuka' },
    { label: 'Role', value: 'Fullstack Developer' },
    { label: 'Focus', value: 'Web Apps, UI Engineering, Fullstack Architecture' },
    { label: 'GitHub', value: 'github.com/irs-dev' }
  ]
};

export const PROJECTS = [
  {
    id: 'hijrahin',
    title: 'HijrahIn',
    shortName: 'HijrahIn',
    category: 'Community Web App',
    year: '2026',
    folderColor: '#10b981',
    accentColor: '#34d399',
    bgGradient: ['#064e3b', '#047857', '#022c22'],
    url: 'https://irs-dev.github.io/HijrahIn/',
    repoUrl: 'https://github.com/irs-dev/HijrahIn',
    headline: 'Direktori event kajian, majelis ilmu, dan circle komunitas Muslim Indonesia',
    description:
      'Platform web komunitas untuk menemukan jadwal kajian terdekat, menjelajahi 100+ circle aktif, mengelola tiket kehadiran, dan membangun lingkungan hijrah yang positif secara terstruktur.',
    info: {
      linkLabel: 'irs-dev.github.io/HijrahIn',
      platform: 'Responsive Web Application',
      stack: 'Fullstack Web · Modern JS · REST / Community Data',
      timeline: '2026',
      focus: 'Event Discovery & Circle Directory'
    },
    tags: ['Community Platform', 'Event Directory', 'Responsive UI', 'GitHub Pages'],
    previewBadge: 'Kajian & Circle',
    previewStats: ['100+ Circle Aktif', 'Jelajah Events', 'Tiket & Jadwal']
  },
  {
    id: 'undangan-nikah',
    title: 'Sakinah Digital',
    shortName: 'Undangan Nikah',
    category: 'Digital Invitation Builder',
    year: '2026',
    folderColor: '#f43f5e',
    accentColor: '#fb7185',
    bgGradient: ['#4c0519', '#881337', '#1f0912'],
    url: 'https://irs-dev.github.io/undangan-nikah/',
    repoUrl: 'https://github.com/irs-dev/undangan-nikah',
    headline: 'Platform pembuat undangan pernikahan digital elegan berbasis Vue 3',
    description:
      'Aplikasi web modern untuk menyusun, mengkustomisasi, dan membagikan undangan pernikahan digital yang responsif di perangkat mobile, lengkap dengan tata letak estetis, amplop digital, dan RSVP tamu.',
    info: {
      linkLabel: 'irs-dev.github.io/undangan-nikah',
      platform: 'SPA Web Application',
      stack: 'Vue 3 · Vite · Modern CSS · GitHub Pages',
      timeline: '2026',
      focus: 'Custom Invitation & Mobile Experience'
    },
    tags: ['Vue 3', 'Digital Invitation', 'Mobile-First', 'Interactive UI'],
    previewBadge: 'Vue 3 App',
    previewStats: ['Tema Elegan', 'RSVP & Ucapan', 'Mobile Ready']
  },
  {
    id: 'krillion-clone',
    title: 'KRILLION Indonesia',
    shortName: 'KRILLION Quiz',
    category: 'Interactive Web Game',
    year: '2026',
    folderColor: '#38bdf8',
    accentColor: '#7dd3fc',
    bgGradient: ['#082f49', '#0369a1', '#020617'],
    url: 'https://irs-dev.github.io/krillion-clone/',
    repoUrl: 'https://github.com/irs-dev/krillion-clone',
    headline: 'Game kuis jawaban langka bertema penyelaman laut dalam dengan audio ambien',
    description:
      'Permainan trivia interaktif berbahasa Indonesia dengan atmosfer bawah laut imersif, mode Harian, Tanpa Batas, dan Duel 1v1, efek suara sonar, serta pengaturan aksesibilitas keterbacaan penuh.',
    info: {
      linkLabel: 'irs-dev.github.io/krillion-clone',
      platform: 'Interactive Browser Game',
      stack: 'JavaScript · Web Audio · Game Loop & Accessibility',
      timeline: '2026',
      focus: 'Gamification, Audio & Accessibility'
    },
    tags: ['Trivia Game', 'Web Audio', 'Duel 1v1', 'Accessibility'],
    previewBadge: 'Zona Cahaya · 0m',
    previewStats: ['Mode Harian', 'Duel 1v1', 'Audio Bawah Laut']
  },
  {
    id: 'netflix-clone',
    title: 'Netflix Clone',
    shortName: 'Netflix Clone',
    category: 'Streaming Web App',
    year: '2026',
    folderColor: '#e50914',
    accentColor: '#f87171',
    bgGradient: ['#450a0a', '#991b1b', '#09090b'],
    url: 'https://irs-dev.github.io/netflix-clone/',
    repoUrl: 'https://github.com/IRS-dev/netflix-clone',
    headline: 'Kloning antarmuka Netflix responsif bertenaga TMDB API v3 dengan pemutar trailer YouTube',
    description:
      'Aplikasi web streaming modern yang dibangun menggunakan React, Vite, dan Tailwind CSS terintegrasi TMDB API v3 — menampilkan pencarian film & serial, modal sinema pemutar trailer YouTube resmi, tombol Watch Now ke Netflix, serta desain mobile-first.',
    info: {
      linkLabel: 'irs-dev.github.io/netflix-clone',
      platform: 'Responsive Web Application',
      stack: 'React · Vite · Tailwind CSS · TMDB API v3',
      timeline: '2026',
      focus: 'API Integration, Cinema Modal & Mobile UX'
    },
    tags: ['React', 'Tailwind CSS', 'TMDB API', 'YouTube Trailers'],
    previewBadge: 'React · TMDB API',
    previewStats: ['Cinema Trailers', 'TMDB v3 Live', 'Mobile Responsive']
  },
  {
    id: 'spotify-clone',
    title: 'Spotify Clone',
    shortName: 'Spotify Clone',
    category: 'Music Web Player',
    year: '2026',
    folderColor: '#1db954',
    accentColor: '#4ade80',
    bgGradient: ['#052e16', '#15803d', '#09090b'],
    url: 'https://irs-dev.github.io/spotify-clone/',
    repoUrl: 'https://github.com/IRS-dev/spotify-clone',
    headline: 'Kloning pemutar musik desktop Spotify dengan Next.js 15 dan AudioMeta Music Intelligence API',
    description:
      'Web player bergaya Spotify bertenaga Next.js 15, TypeScript, dan Tailwind CSS terintegrasi AudioMeta API — dilengkapi Home Feed dinamis, Live Search, AudioMeta Inspector (BPM, Musical Key, ISRC & playcount global), pemutar preview 30 detik lengkap dengan Queue/Shuffle/Repeat, serta Liked Songs & Custom Playlists di localStorage.',
    info: {
      linkLabel: 'irs-dev.github.io/spotify-clone',
      platform: 'Desktop & Web Music Player',
      stack: 'Next.js 15 · TypeScript · Tailwind CSS · AudioMeta API',
      timeline: '2026',
      focus: 'Audio Player State, Music Metadata & Live Search'
    },
    tags: ['Next.js 15', 'TypeScript', 'Tailwind CSS', 'AudioMeta API'],
    previewBadge: 'Next.js 15 · AudioMeta',
    previewStats: ['BPM & Key Inspector', '30s Preview Player', 'Custom Playlists']
  }
];

export const EXPLORATIONS = [
  {
    id: 'exp-1',
    title: 'HIJRAHIN DIRECTORY',
    subtitle: 'Community & Kajian Discovery UI',
    tag: 'PROJECT 01',
    accent: '#10b981',
    bg: ['#06281e', '#0d4f3c'],
    url: 'https://irs-dev.github.io/HijrahIn/',
    summary: 'Filter kajian, eksplorasi 100+ circle aktif, dan manajemen tiket event jamaah.'
  },
  {
    id: 'exp-2',
    title: 'SAKINAH DIGITAL',
    subtitle: 'Vue 3 Wedding Invitation Studio',
    tag: 'PROJECT 02',
    accent: '#fb7185',
    bg: ['#2e0b16', '#5e172c'],
    url: 'https://irs-dev.github.io/undangan-nikah/',
    summary: 'Builder undangan nikah digital responsif dengan tipografi romantis & RSVP.'
  },
  {
    id: 'exp-3',
    title: 'KRILLION DEEP SEA',
    subtitle: 'Rare-Answer Trivia & Sonar Audio',
    tag: 'PROJECT 03',
    accent: '#38bdf8',
    bg: ['#071e30', '#0c4a6e'],
    url: 'https://irs-dev.github.io/krillion-clone/',
    summary: 'Zona Cahaya 0m, mode Duel 1v1, serta opsi font Piksel / Baca Mudah.'
  },
  {
    id: 'exp-4',
    title: 'NETFLIX CLONE',
    subtitle: 'React · Tailwind · TMDB API v3',
    tag: 'PROJECT 04',
    accent: '#e50914',
    bg: ['#2b0709', '#6e0d14'],
    url: 'https://irs-dev.github.io/netflix-clone/',
    summary: 'Eksplorasi film & serial TMDB, pemutar trailer YouTube sinema, dan tampilan responsif HP.'
  },
  {
    id: 'exp-5',
    title: 'SPOTIFY CLONE',
    subtitle: 'Next.js 15 · TypeScript · AudioMeta API',
    tag: 'PROJECT 05',
    accent: '#1db954',
    bg: ['#052412', '#14532d'],
    url: 'https://irs-dev.github.io/spotify-clone/',
    summary: 'Web player Spotify dengan inspektor BPM/Key, pencarian live, pemutar preview 30 detik & playlist lokal.'
  },
  {
    id: 'exp-6',
    title: 'FULLSTACK ARCHITECTURE',
    subtitle: 'REST API · Auth · Database Design',
    tag: 'ENGINEERING',
    accent: '#a78bfa',
    bg: ['#1b1236', '#3b2470'],
    url: 'https://github.com/irs-dev',
    summary: 'Node.js, Express, PostgreSQL/MySQL, integrasi frontend modern & CI/CD.'
  }
];

export const RESUME = {
  education: [
    {
      institution: 'Universitas Terbuka (UT)',
      degree: 'Mahasiswa Aktif — Pengembangan Perangkat Lunak & Sistem Web',
      period: 'Sekarang',
      detail:
        'Menjalankan studi fleksibel berbasis kemandirian tinggi sembari aktif membangun proyek fullstack, UI interaktif, dan aplikasi web siap pakai.'
    }
  ],
  skills: [
    {
      group: 'Frontend Engineering',
      items: ['JavaScript (ES6+)', 'TypeScript', 'Next.js 15', 'React', 'Vue 3', 'Three.js / WebGL', 'Tailwind CSS', 'HTML5 & CSS3']
    },
    {
      group: 'Backend & Database',
      items: ['Node.js', 'Express.js', 'REST API Design', 'PostgreSQL', 'MySQL', 'MongoDB', 'Auth & Security']
    },
    {
      group: 'Tools & Deployment',
      items: ['Git & GitHub', 'Vite', 'GitHub Pages', 'Docker Basics', 'Figma to Code', 'Responsive Optimization']
    }
  ],
  experience: [
    {
      role: 'Fullstack Web Developer (Independent & Project-Based)',
      period: '2024 — Sekarang',
      bullets: [
        'Merancang dan meluncurkan HijrahIn — direktori kajian & 100+ circle komunitas Muslim dengan antarmuka responsif.',
        'Membangun Sakinah Digital menggunakan Vue 3 untuk pembuatan undangan pernikahan digital yang cepat dan mobile-friendly.',
        'Mengembangkan KRILLION Indonesia — game trivia kuis jawaban langka dengan mode Duel 1v1, audio ambien bawah laut, dan kontrol aksesibilitas.',
        'Membangun Netflix Clone berbasis React, Vite, Tailwind CSS, dan TMDB API v3 lengkap dengan pemutar trailer YouTube resmi dan tampilan responsif mobile.',
        'Merancang Spotify Clone dengan Next.js 15, TypeScript, dan AudioMeta API — mencakup inspektor BPM/Key/ISRC, live search, pemutar audio preview 30 detik, dan pustaka playlist lokal.'
      ]
    }
  ]
};
