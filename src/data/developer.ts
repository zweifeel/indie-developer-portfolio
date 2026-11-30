export interface WorkExperienceItem {
  readonly company: string;
  readonly role: string;
  readonly period: string;
  readonly location: string;
  readonly highlights: readonly string[];
}

export interface EducationItem {
  readonly institution: string;
  readonly program: string;
  readonly status: string;
}

export interface DeveloperProfile {
  readonly name: string;
  readonly role: string;
  readonly location: string;
  readonly photoUrl: string;
  readonly publicEmail: string;
  readonly englishLevel: string;
  readonly bio: string;
  readonly contactNote: string;
  readonly philosophy: readonly string[];
  readonly coreInterests: readonly string[];
  readonly techStack: readonly {
    readonly category: string;
    readonly items: readonly string[];
  }[];
  readonly experience: readonly WorkExperienceItem[];
  readonly education: readonly EducationItem[];
  readonly socialLinks: readonly {
    readonly label: string;
    readonly url: string;
    readonly icon: string;
  }[];
}

export const developerProfile: DeveloperProfile = {
  name: 'Alaric Yusaful Ilmi',
  role: 'Technical Support & Network Specialist • AI Workflow Architect • Indie Game & App Developer',
  location: 'Gresik, Jawa Timur, Indonesia',
  photoUrl: '/assets/branding/alaric-photo.jpg',
  publicEmail: 'yuuclay@gmail.com',
  englishLevel: 'Indonesian (Native) • English B2 Upper-Intermediate (British Council CEFR)',
  bio: 'Profesional teknologi dengan pengalaman lebih dari 7 tahun di bidang troubleshooting hardware/software PC & laptop, jaringan komputer, dan sistem CCTV Hikvision (sejak 2018). Di balik SleepyKoala Studio, saya membangun game Roblox 3D (Clear The Desert & Lavaland Escape Obby), aplikasi Android UMKM/keuangan (Mobile Kasir, DompetNalar, FinSmart), serta sistem otomasi Python dan orkestrasi AI multi-agen dengan prinsip Data-First, Headless Logic, dan UI-Last.',
  contactNote:
    'Untuk kerja sama teknis, peluang kerja remote/on-site, atau masukan proyek, silakan hubungi melalui email publik atau formulir Feedback proyek.',
  philosophy: [
    'Data-First & Zero Bloatware: Skema data dan logika diuji di terminal terlebih dahulu sebelum membangun tampilan visual.',
    'Offline-First & Responsif: Aplikasi dirancang ringan, hemat memori, dan nyaman digunakan di ponsel maupun desktop.',
    'Privasi & Keamanan Terjaga: Bebas pelacakan invasif dan melewati pemindaian keamanan otomatis sebelum rilis.',
    '100% FOSS Craftsmanship: Memanfaatkan Blender 5.2.2 LTS, Godot 4, Three.js, Python, dan Rojo/Lune secara mandiri.',
  ],
  coreInterests: [
    'Roblox 3D Co-op & Obby Experiences (Luau, Rojo, Lune)',
    'Android & Web Application Engineering (React, TypeScript, Cloudflare D1/R2)',
    'Multi-Agent AI Workflow Orchestration & Automated QA Pipelines',
    'Blender 3D Modeling, Rigging & Interactive WebGL (Three.js)',
  ],
  techStack: [
    {
      category: 'IT Support, Jaringan & CCTV',
      items: ['Hardware & OS Diagnostics', 'LAN/Printer Sharing (Registry/RPC)', 'Router Port Forwarding & Fiber', 'Hikvision SADP & Hik-Partner Pro'],
    },
    {
      category: 'Game Dev & Pipeline 3D (FOSS)',
      items: ['Roblox Studio (Luau, Rojo, Lune)', 'Blender 5.2.2 LTS (.glb & Rigging)', 'Three.js / WebGL', 'Godot 4 Engine'],
    },
    {
      category: 'Web, Cloud & Otomasi Python',
      items: ['React & TypeScript', 'Cloudflare Pages / Workers / D1', 'Python 3 (SQLite3, openpyxl, Playwright)', 'Git / GitHub Actions'],
    },
  ],
  experience: [
    {
      company: 'ID Tech Computer',
      role: 'Computer/Laptop, CCTV & Network Technician',
      period: '2019 – Sekarang',
      location: 'Gresik, Jawa Timur, Indonesia',
      highlights: [
        'Mendiagnosa dan memperbaiki kerusakan hardware, sistem operasi Windows, driver, dan konektivitas PC/laptop secara sistematis.',
        'Menginstal, mengonfigurasi, dan mengelola jaringan CCTV Hikvision menggunakan SADP discovery tools dan Hik-Partner Pro.',
        'Menangani kendala LAN/printer sharing Windows (registry/RPC), port forwarding server lokal, dan routing fiber-optic.',
        'Menjelaskan akar masalah dan solusi teknis kepada pelanggan dengan bahasa yang jelas dan ramah.',
      ],
    },
    {
      company: 'Citra Mandiri Computindo',
      role: 'Computer & Laptop Technician',
      period: '2018 – 2019',
      location: 'Indonesia',
      highlights: [
        'Melakukan perawatan komputer/laptop, instalasi sistem operasi dan aplikasi, serta layanan bantuan teknis pengguna.',
      ],
    },
  ],
  education: [
    {
      institution: 'SMK — Teknik Komputer dan Jaringan (TKJ)',
      program: 'Computer and Network Engineering',
      status: 'Lulus 2018',
    },
    {
      institution: 'Universitas Muhammadiyah Gresik',
      program: 'Pendidikan Bahasa Inggris (English Education)',
      status: 'Pernah menempuh studi (belum selesai)',
    },
  ],
  socialLinks: [
    {
      label: 'GitHub',
      url: 'https://github.com/zweifeel',
      icon: 'Github',
    },
    {
      label: 'Roblox — Clear The Desert',
      url: 'https://www.roblox.com/games/109118161528039',
      icon: 'Gamepad2',
    },
    {
      label: 'Roblox — Lavaland Escape Obby',
      url: 'https://www.roblox.com/games/89959303391972/Lavaland-Escape-Obby',
      icon: 'Gamepad2',
    },
    {
      label: 'YouTube — @BlockhewnGames',
      url: 'https://www.youtube.com/@BlockhewnGames',
      icon: 'Youtube',
    },
    {
      label: 'YouTube — @IfParadoxSci',
      url: 'https://www.youtube.com/@IfParadoxSci',
      icon: 'Youtube',
    },
  ],
};

export const developerProfileEn: DeveloperProfile = {
  name: 'Alaric Yusaful Ilmi',
  role: 'Technical Support & Network Specialist • AI Workflow Architect • Indie Game & App Developer',
  location: 'Gresik, East Java, Indonesia',
  photoUrl: '/assets/branding/alaric-photo.jpg',
  publicEmail: 'yuuclay@gmail.com',
  englishLevel: 'Indonesian (Native) • English B2 Upper-Intermediate (British Council CEFR)',
  bio: 'Technology practitioner with 7+ years of hands-on PC/laptop hardware & OS diagnostics, networking, and Hikvision CCTV deployment (since 2018). Behind SleepyKoala Studio, I build 3D Roblox games (Clear The Desert & Lavaland Escape Obby), SME Android/finance apps (Mobile Kasir, DompetNalar, FinSmart), Python automation tooling, and multi-agent AI workflows engineered with Data-First, Headless Logic, and UI-Last discipline.',
  contactNote:
    'Open to technical collaboration, remote or on-site IT Support / QA / Junior Dev roles, or app testing inquiries via public email or the Feedback portal.',
  philosophy: [
    'Data-First & Zero Bloatware: Data schemas and headless logic pass CLI verification before any UI layer is built.',
    'Offline-First & Responsive: Engineered to stay lightweight, low-memory, and crisp across mobile phones and desktops.',
    'Privacy & Security Discipline: Zero invasive tracking and automated static privacy checks before every build.',
    '100% FOSS Craftsmanship: Built independently with Blender 5.2.2 LTS, Godot 4, Three.js, Python, and Rojo/Lune.',
  ],
  coreInterests: [
    'Roblox 3D Co-op & Obby Experiences (Luau, Rojo, Lune)',
    'Android & Web Application Engineering (React, TypeScript, Cloudflare D1/R2)',
    'Multi-Agent AI Workflow Orchestration & Automated QA Pipelines',
    'Blender 3D Modeling, Rigging & Interactive WebGL (Three.js)',
  ],
  techStack: [
    {
      category: 'IT Support, Networking & CCTV',
      items: ['Hardware & OS Diagnostics', 'LAN/Printer Sharing (Registry/RPC)', 'Router Port Forwarding & Fiber', 'Hikvision SADP & Hik-Partner Pro'],
    },
    {
      category: 'Game Dev & 3D Pipeline (FOSS)',
      items: ['Roblox Studio (Luau, Rojo, Lune)', 'Blender 5.2.2 LTS (.glb & Rigging)', 'Three.js / WebGL', 'Godot 4 Engine'],
    },
    {
      category: 'Web, Cloud & Python Automation',
      items: ['React & TypeScript', 'Cloudflare Pages / Workers / D1', 'Python 3 (SQLite3, openpyxl, Playwright)', 'Git / GitHub Actions'],
    },
  ],
  experience: [
    {
      company: 'ID Tech Computer',
      role: 'Computer/Laptop, CCTV & Network Technician',
      period: '2019 – Present',
      location: 'Gresik, East Java, Indonesia',
      highlights: [
        'Systematically diagnose and repair PC/laptop hardware faults, Windows OS errors, driver conflicts, and connectivity issues.',
        'Install, configure, and troubleshoot Hikvision CCTV IP/NVR networks using SADP discovery tools and Hik-Partner Pro.',
        'Resolve Windows LAN/printer sharing failures (registry/RPC hardening), local server port forwarding, and fiber-optic routing.',
        'Translate technical root causes and repair steps into clear, calm explanations for non-technical clients.',
      ],
    },
    {
      company: 'Citra Mandiri Computindo',
      role: 'Computer & Laptop Technician',
      period: '2018 – 2019',
      location: 'Indonesia',
      highlights: [
        'Performed preventive PC/laptop maintenance, OS & software provisioning, and frontline customer technical support.',
      ],
    },
  ],
  education: [
    {
      institution: 'SMK — Computer and Network Engineering (TKJ)',
      program: 'Computer and Network Engineering',
      status: 'Graduated 2018',
    },
    {
      institution: 'Universitas Muhammadiyah Gresik',
      program: 'English Education',
      status: 'Coursework attended (incomplete)',
    },
  ],
  socialLinks: developerProfile.socialLinks,
};

export function getLocalizedDeveloperProfile(lang: 'id' | 'en'): DeveloperProfile {
  return lang === 'en' ? developerProfileEn : developerProfile;
}
