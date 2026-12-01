import type { Project } from '../types/project';

export type WorkspaceDomain =
  | 'GAME'
  | 'APPLICATION'
  | 'DESKTOP_WEB'
  | 'MEDIA_YT'
  | 'DIGITAL_PRODUCT'
  | 'AI_TOOLING';

export interface WorkspaceProjectItem {
  readonly id: string;
  readonly name: string;
  readonly domain: WorkspaceDomain;
  readonly engineOrStack: string;
  readonly statusLabel: string;
  readonly summary: string;
  readonly highlights: readonly string[];
  readonly icon: string;
  readonly externalUrl?: string;
}

export const WORKSPACE_PROJECTS_ID: readonly WorkspaceProjectItem[] = [
  {
    id: 'clear-the-desert',
    name: 'Clear The Desert [CODES]',
    domain: 'GAME',
    engineOrStack: 'Roblox Studio • Luau • Blender 5.2.2 LTS',
    statusLabel: 'RILIS PUBLIK',
    summary:
      'Game Roblox co-op desert excavation dengan 259+ aset gameplay, 4 tier Helper Drones, jaringan pipa pneumatic, dan Giant Fossil 4-Rune Co-op Puzzle.',
    highlights: [
      'Aset 3D Drones, Pipes & Giant Fossil dimodelkan di Blender 5.2.2 LTS',
      '100% Responsive Scale HUD untuk Mobile, Tablet & Desktop',
    ],
    icon: '/assets/projects/clear-the-desert/cover.png',
    externalUrl: 'https://www.roblox.com/games/109118161528039',
  },
  {
    id: 'lavaland-escape-obby',
    name: 'Lavaland Escape Obby',
    domain: 'GAME',
    engineOrStack: 'Roblox Studio • Luau • DataStore',
    statusLabel: 'RILIS PUBLIK',
    summary:
      'Platformer obby kaldera vulkanik 150+ stage dengan checkpoint DataStore anti-reset, rintangan lava dinamis, dan speedrun leaderboard.',
    highlights: [
      'Kontrol mobile tactile pad + proteksi kamera sentuh',
      'Checkpoint persistence & catatan waktu tercepat',
    ],
    icon: '/assets/projects/lavaland-obby/icon.png',
    externalUrl: 'https://www.roblox.com/games/89959303391972/Lavaland-Escape-Obby',
  },
  {
    id: 'ironhearth-forge-hunt',
    name: 'Ironhearth: Forge & Hunt',
    domain: 'GAME',
    engineOrStack: 'Roblox Studio • Luau Strict • Rojo 7.7.1',
    statusLabel: 'SIAP RILIS (64/64 FEAT)',
    summary:
      'Action-RPG crafting & monster hunting di Roblox dengan 10 sistem terverifikasi penuh (penempaan senjata, dungeon berburu, ekonomi adil & VFX taktil).',
    highlights: [
      'Seluruh 10 sistem (SYS 1–10 / 64 fitur) terverifikasi E2E',
      'Arsitektur Server-Authoritative & Greybox QA teruji',
    ],
    icon: '/assets/projects/ironhearth/icon.png',
  },
  {
    id: 'eclipse-aura-rng',
    name: 'Eclipse & Aura RNG Simulator',
    domain: 'GAME',
    engineOrStack: 'Roblox Studio • Celestial Fantasy UI',
    statusLabel: 'V1.1.0 AKTIF',
    summary:
      'Simulator koleksi aura bertema Celestial Fantasy (Antique Gold & Obsidian) dengan sistem roll probabilitas terkalibrasi dan VFX aura bertingkat.',
    highlights: [
      'Sistem gacha transparan & koleksi aura multi-tier',
      'Visual palet Obsidian & Antique Gold konsisten',
    ],
    icon: '/assets/projects/eclipse-aura/icon.png',
  },
  {
    id: 'abysall-eclipse',
    name: 'Abysall Eclipse (Blade RNG)',
    domain: 'GAME',
    engineOrStack: 'Roblox Studio • Luau • Rokit',
    statusLabel: 'PENGEMBANGAN',
    summary:
      'Game Roblox bertema Blade RNG dengan koleksi bilah pedang prosedural, progresi arena pertarungan, dan sistem inventaris senjata.',
    highlights: [
      'Struktur proyek Rojo terkelola rapi',
      'Fokus sistem Blade RNG & progresi tempur',
    ],
    icon: '/assets/projects/abysall-eclipse/icon.png',
  },
  {
    id: 'proyek-nasib-torn-indo',
    name: 'Proyek Nasib (Urban Text RPG)',
    domain: 'GAME',
    engineOrStack: 'Android APK • Backend Authoritative • Google OAuth',
    statusLabel: 'DEBUG APK READY',
    summary:
      'Text RPG simulasi keseharian urban lokal berlatar kota satir dengan mesin XP eksponensial, 7 tantangan keterampilan deterministik, dan Google OAuth.',
    highlights: [
      'Mesin progresi Level & XP + Google Sign-In terverifikasi',
      'Bebas mekanik judi; fokus strategi keterampilan & karier',
    ],
    icon: '/assets/projects/proyek-nasib/icon.png',
  },
  {
    id: 'printer-sharing-doctor-v2',
    name: 'Printer Sharing Doctor V2',
    domain: 'DESKTOP_WEB',
    engineOrStack: 'WPF .NET 8 (Windows) • Cloudflare Workers & D1',
    statusLabel: 'ENTERPRISE READY',
    summary:
      'Utilitas diagnosa dan perbaikan otomatis kendala LAN & Printer Sharing Windows (RPC/Registry/Spooler) lengkap dengan backend lisensi Cloudflare D1.',
    highlights: [
      'Dibangun dari pengalaman lapangan IT Support sejak 2018',
      'Backend serverless Cloudflare Workers + D1 SQLite Rp 0',
    ],
    icon: '/assets/projects/printer-doctor/icon.png',
  },
  {
    id: 'puliharsip-restore-photo',
    name: 'PulihArsip (Photo Recovery)',
    domain: 'APPLICATION',
    engineOrStack: 'Android Utility • Offline Standalone',
    statusLabel: 'PENGEMBANGAN',
    summary:
      'Aplikasi Android utilitas pemulihan foto & arsip file secara offline penuh di perangkat dengan antarmuka Clean Clinical Trust Light/Dark.',
    highlights: [
      '100% offline tanpa mengunggah foto pribadi ke server luar',
      'Desain sistem aksesibilitas tinggi & mode Light/Dark',
    ],
    icon: '/assets/projects/puliharsip/icon.png',
  },
  {
    id: 'uang-usaha-umkm',
    name: 'Uang Usaha (Pencatat UMKM)',
    domain: 'APPLICATION',
    engineOrStack: 'Android • Local-First Finance',
    statusLabel: 'ARSIP PROTOTIPE',
    summary:
      'Prototipe aplikasi pencatatan pemasukan, stok sederhana, dan arus kas harian untuk pelaku usaha kecil dan penjual marketplace.',
    highlights: [
      'Fokus pencatatan laba rugi harian ringan',
      'Pendahulu riset alur kasir UMKM',
    ],
    icon: '/assets/projects/uang-usaha/icon.png',
  },
  {
    id: 'puni-nubi-shorts',
    name: 'Puni & Nubi — 3D Kids Shorts',
    domain: 'MEDIA_YT',
    engineOrStack: 'Blender 5.2.2 LTS • 12-Principles Rigging • DaVinci',
    statusLabel: 'PIPELINE PRODUKSI',
    summary:
      'Proyek serial animasi 3D ramah anak berdurasi singkat dengan karakter chibi Puni & Nubi, rig wajah ekspresif, dan pencahayaan studio lembut.',
    highlights: [
      'Karakter 3D Chibi & animasi Bezier di Blender 5.2.2 LTS',
      'Audio mastering ramah anak & zero-dead-frame',
    ],
    icon: '/assets/projects/puni-nubi/icon.png',
  },
  {
    id: 'ifparadox-sci-channel',
    name: 'IfParadoxSci — Science Storytelling',
    domain: 'MEDIA_YT',
    engineOrStack: 'YouTube • Remotion / MotionFormat • Audio G7',
    statusLabel: 'CHANNEL AKTIF',
    summary:
      'Channel YouTube storytelling sains & skenario hipotetis ("What If") yang diproduksi dengan alur riset terstruktur dan narasi ekspresif.',
    highlights: [
      'Naskah dua lapis fonetik & mastering audio -16 LUFS',
      'Animasi grafis gerak berbasis kode & FFmpeg',
    ],
    icon: '/assets/projects/youtube/ifparadox.png',
    externalUrl: 'https://www.youtube.com/@IfParadoxSci',
  },
  {
    id: 'blockhewn-games-channel',
    name: 'Blockhewn Games — Indie Devlog',
    domain: 'MEDIA_YT',
    engineOrStack: 'YouTube • Roblox & Blender Devlog',
    statusLabel: 'CHANNEL AKTIF',
    summary:
      'Channel YouTube devlog pengembangan game indie, proses pemodelan Blender 3D, serta uji coba langsung game Roblox karya studio.',
    highlights: [
      'Dokumentasi proses di balik layar game Roblox',
      'Showcase model 3D Blender & gameplay update',
    ],
    icon: '/assets/projects/youtube/blockhewn.png',
    externalUrl: 'https://www.youtube.com/@BlockhewnGames',
  },
  {
    id: 'faceless-creator-vault',
    name: 'Faceless Creator & Contract Suite',
    domain: 'DIGITAL_PRODUCT',
    engineOrStack: 'Digital Product • E-Book & Playbook PDF/MD',
    statusLabel: 'PRODUK SIAP',
    summary:
      'Paket produk digital berisi panduan kreator konten tanpa wajah (*Faceless Creator Vault*) dan *Bulletproof Freelance Contract Suite*.',
    highlights: [
      'Template kontrak kerja & panduan operasional praktis',
      'Disusun dengan format ringkas ramah pemula',
    ],
    icon: '/assets/projects/ebook/pro-pack.png',
  },
  {
    id: 'ai-creative-studio',
    name: 'AI Creative Studio (FOSS Pipeline)',
    domain: 'AI_TOOLING',
    engineOrStack: 'Python • Blender MCP • OpenGame • Triad Router',
    statusLabel: 'INFRASTRUKTUR AKTIF',
    summary:
      'Sistem orkestrasi multi-agen lokal 100% FOSS untuk produksi game, aplikasi Android/Web, video animasi, dan audit keamanan otomatis.',
    highlights: [
      'Pipeline Blender, Inkscape, PhotoCraft, SoX & FFmpeg Rp 0',
      'Dilengkapi pemindai keamanan & proteksi Anti Fake-Pass',
    ],
    icon: '/assets/projects/ai-studio/opengame.png',
  },
];

export const WORKSPACE_PROJECTS_EN: readonly WorkspaceProjectItem[] = [
  {
    ...WORKSPACE_PROJECTS_ID[0],
    statusLabel: 'PUBLIC RELEASE',
    summary:
      'Co-op desert excavation Roblox game with 259+ gameplay assets, 4 tiers of Helper Drones, pneumatic sand pipelines, and a Giant Fossil 4-Rune Co-op Puzzle.',
    highlights: [
      '3D Drones, Pipes & Giant Fossil crafted in Blender 5.2.2 LTS',
      '100% Responsive Scale HUD across Mobile, Tablet & Desktop',
    ],
  },
  {
    ...WORKSPACE_PROJECTS_ID[1],
    statusLabel: 'PUBLIC RELEASE',
    summary:
      '150+ stage volcanic caldera Roblox obby platformer with DataStore checkpoint persistence, rotating lava hazards, and speedrun leaderboards.',
    highlights: [
      'Mobile tactile pad controls + multi-touch camera protection',
      'Persistent DataStore checkpoints & fastest-run leaderboard',
    ],
  },
  {
    ...WORKSPACE_PROJECTS_ID[2],
    statusLabel: 'PUBLISH READY (64/64 FEAT)',
    summary:
      'Roblox action-RPG weapon forging & monster hunting experience with 10 verified systems (forging, boss hunting, fair progression & tactile VFX).',
    highlights: [
      'All 10 systems (SYS 1–10 / 64 features) E2E verified',
      'Server-Authoritative architecture & Greybox QA validated',
    ],
  },
  {
    ...WORKSPACE_PROJECTS_ID[3],
    statusLabel: 'V1.1.0 ACTIVE',
    summary:
      'Celestial Fantasy themed aura collection simulator (Antique Gold & Obsidian palette) featuring calibrated roll odds and tiered aura VFX.',
    highlights: [
      'Transparent multi-tier aura collection & progression',
      'Consistent Obsidian & Antique Gold visual identity',
    ],
  },
  {
    ...WORKSPACE_PROJECTS_ID[4],
    statusLabel: 'IN DEVELOPMENT',
    summary:
      'Roblox Blade RNG experience featuring procedural sword collection, combat arena progression, and modular inventory management.',
    highlights: [
      'Structured Rojo + Luau workspace architecture',
      'Core Blade RNG & combat progression loop',
    ],
  },
  {
    ...WORKSPACE_PROJECTS_ID[5],
    statusLabel: 'DEBUG APK READY',
    summary:
      'Satirical urban life simulation text RPG for Android featuring an exponential XP engine, 7 deterministic skill challenges, and Google OAuth.',
    highlights: [
      'Exponential Level/XP progression + verified Google Sign-In',
      'Zero gambling mechanics; skill & career strategy focus',
    ],
  },
  {
    ...WORKSPACE_PROJECTS_ID[6],
    statusLabel: 'ENTERPRISE READY',
    summary:
      'Automated Windows LAN & Printer Sharing diagnostic desktop utility (RPC/Registry/Spooler) paired with a Cloudflare Workers & D1 license backend.',
    highlights: [
      'Built from real IT Support field experience since 2018',
      'Zero-cost Cloudflare Workers + D1 SQLite licensing',
    ],
  },
  {
    ...WORKSPACE_PROJECTS_ID[7],
    statusLabel: 'IN DEVELOPMENT',
    summary:
      'Offline-first Android file & photo recovery utility engineered with Clean Clinical Trust Light/Dark visual ergonomics.',
    highlights: [
      '100% offline processing with zero external photo uploads',
      'Accessible Light/Dark UI design system',
    ],
  },
  {
    ...WORKSPACE_PROJECTS_ID[8],
    statusLabel: 'PROTOTYPE ARCHIVE',
    summary:
      'Lightweight SME bookkeeping & daily cashflow tracker prototype built for small merchants and marketplace sellers.',
    highlights: [
      'Focused on simple daily profit & expense tracking',
      'Early SME ledger research preceding Mobile Kasir',
    ],
  },
  {
    ...WORKSPACE_PROJECTS_ID[9],
    statusLabel: 'PRODUCTION PIPELINE',
    summary:
      'Short-form 3D animated series for kids starring chibi characters Puni & Nubi with expressive facial rigging and soft studio lighting.',
    highlights: [
      'Chibi 3D characters & Bezier animation in Blender 5.2.2 LTS',
      'Kid-safe audio mastering & zero-dead-frame pacing',
    ],
  },
  {
    ...WORKSPACE_PROJECTS_ID[10],
    statusLabel: 'ACTIVE CHANNEL',
    summary:
      'Science storytelling & hypothetical "What If" YouTube channel powered by structured research scripts and expressive voice narration.',
    highlights: [
      'Two-layer phonetic scripting & -16 LUFS vocal mastering',
      'Code-driven motion graphics & FFmpeg compositing',
    ],
  },
  {
    ...WORKSPACE_PROJECTS_ID[11],
    statusLabel: 'ACTIVE CHANNEL',
    summary:
      'Indie game devlog YouTube channel showcasing Roblox systems, Blender 3D workflows, and live gameplay updates.',
    highlights: [
      'Behind-the-scenes Roblox engineering devlogs',
      'Blender 3D asset & gameplay showcases',
    ],
  },
  {
    ...WORKSPACE_PROJECTS_ID[12],
    statusLabel: 'READY PRODUCT',
    summary:
      'Digital product bundle combining the Faceless Creator Vault playbook and the Bulletproof Freelance Contract Suite.',
    highlights: [
      'Practical contract templates & creator checklists',
      'Clear non-technical guide structure',
    ],
  },
  {
    ...WORKSPACE_PROJECTS_ID[13],
    statusLabel: 'ACTIVE INFRASTRUCTURE',
    summary:
      'Local 100% FOSS multi-agent orchestration layer powering game development, mobile/web apps, 3D/video pipelines, and automated security audits.',
    highlights: [
      'Zero-cost Blender, Inkscape, PhotoCraft, SoX & FFmpeg stack',
      'Enforces static privacy/secret scanners & Anti Fake-Pass gates',
    ],
  },
];

export function getLocalizedWorkspaceCatalog(lang: 'id' | 'en'): readonly WorkspaceProjectItem[] {
  return lang === 'en' ? WORKSPACE_PROJECTS_EN : WORKSPACE_PROJECTS_ID;
}

export const CORE_PROJECT_SLUGS = new Set([
  'dompetnalar',
  'idle-master',
  'mobile-kasir',
  'idle-mining',
  'the-broken-origin',
  'worklume',
]);

export function isCoreProjectSlug(slug: string): boolean {
  return CORE_PROJECT_SLUGS.has(slug.toLowerCase());
}

export function buildFullCampusProjects(
  coreProjects: readonly Project[],
  lang: 'id' | 'en' = 'id'
): Project[] {
  const merged: Project[] = [...coreProjects];
  const seen = new Set(coreProjects.map((p) => p.slug.toLowerCase()));

  for (const item of getLocalizedWorkspaceCatalog(lang)) {
    const slug = item.id.toLowerCase();
    if (seen.has(slug)) continue;
    seen.add(slug);

    const upperStatus = item.statusLabel.toUpperCase();
    const status =
      upperStatus.includes('RILIS') ||
      upperStatus.includes('LIVE') ||
      upperStatus.includes('PRODUCTION') ||
      Boolean(item.externalUrl)
        ? 'RELEASED'
        : upperStatus.includes('AKTIF') || upperStatus.includes('ACTIVE') || upperStatus.includes('ITERASI')
          ? 'WORK_IN_PROGRESS'
          : 'INTERNAL_TESTING';

    merged.push({
      id: item.id,
      slug: item.id,
      name: item.name,
      category: item.domain === 'GAME' ? 'GAME' : 'APPLICATION',
      status,
      shortDescription: item.summary,
      fullDescription: item.highlights.join(' • ') || item.summary,
      tagline: item.summary,
      icon: item.icon || '/assets/icons/default-app.png',
      screenshots: item.icon ? [item.icon] : [],
      version: '1.0.0',
      lastUpdated: '2026-12-01',
      registrationOpen: false,
      featured: false,
      tags: item.engineOrStack
        .split('•')
        .map((s) => s.trim())
        .filter(Boolean),
    });
  }

  return merged;
}
