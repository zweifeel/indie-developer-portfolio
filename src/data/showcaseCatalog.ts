export interface ReleasedGameShowcase {
  readonly id: string;
  readonly name: string;
  readonly platform: string;
  readonly statusLabel: string;
  readonly playUrl: string;
  readonly tagline: string;
  readonly description: string;
  readonly highlights: readonly string[];
  readonly coverImage: string;
  readonly gallery: readonly { readonly src: string; readonly caption: string }[];
}

export interface StudioScreenshotHighlight {
  readonly id: string;
  readonly title: string;
  readonly category: string;
  readonly image: string;
  readonly summary: string;
}

export interface YouTubeChannelInfo {
  readonly id: string;
  readonly handle: string;
  readonly name: string;
  readonly url: string;
  readonly focus: string;
  readonly description: string;
  readonly accentColor: 'indigo' | 'pink';
}

export const RELEASED_ROBLOX_GAMES: readonly ReleasedGameShowcase[] = [
  {
    id: 'clear-the-desert',
    name: 'Clear The Desert [CODES]',
    platform: 'Roblox Experience (Public)',
    statusLabel: 'LIVE / RELEASED',
    playUrl: 'https://www.roblox.com/games/109118161528039',
    tagline: 'Co-op Desert Excavation, Blender 3D Vehicles & Giant Fossil Puzzle',
    description:
      'Game Roblox publik bergenre co-op sandbox excavation dengan 259+ aset gameplay & store, 4 tier Helper Drones, jaringan pipa pneumatic ke furnace, sistem strata pasir bertingkat, serta Giant Fossil 4-Rune Co-op Puzzle yang dimodelkan langsung di Blender 5.2.2 LTS.',
    highlights: [
      'Model 3D organik & mekanik (Drones, Pipes, Fossil Titan) dibuat di Blender 5.2.2 LTS',
      '100% Responsive Scale UI untuk Mobile, Tablet & Desktop',
      'Co-op Plot Invite, Sandworm Server Event & No-Rebirth Fair Progression',
    ],
    coverImage: '/assets/projects/clear-the-desert/cover.png',
    gallery: [
      {
        src: '/assets/projects/clear-the-desert/cover.png',
        caption: 'Live Playtest Arena — Clear The Desert',
      },
      {
        src: '/assets/projects/clear-the-desert/drones.png',
        caption: 'Blender 5.2.2 LTS — Helper Drones Concept & 3D',
      },
      {
        src: '/assets/projects/clear-the-desert/pipes.png',
        caption: 'Blender 5.2.2 LTS — Pneumatic Sand Pipeline',
      },
      {
        src: '/assets/projects/clear-the-desert/fossil.png',
        caption: 'Blender 5.2.2 LTS — Giant Fossil 4-Rune Puzzle',
      },
    ],
  },
  {
    id: 'lavaland-escape-obby',
    name: 'Lavaland Escape Obby',
    platform: 'Roblox Experience (Public)',
    statusLabel: 'LIVE / RELEASED',
    playUrl: 'https://www.roblox.com/games/89959303391972/Lavaland-Escape-Obby',
    tagline: 'Volcanic Caldera Parkour, Checkpoint Persistence & Speedrun Leaderboard',
    description:
      'Game platformer obby Roblox bertema kaldera vulkanik dengan 150+ platform bertahap, sistem checkpoint DataStore anti-reset, rintangan lava berputar, efek jejak api, serta kontrol virtual joystick responsif untuk perangkat mobile.',
    highlights: [
      'Checkpoint Persistence otomatis + Leaderboard catatan waktu speedrun',
      'Desain kontrol mobile tactile pad + proteksi kamera sentuh',
      'Ikon & arena 3D terverifikasi langsung di Roblox Studio',
    ],
    coverImage: '/assets/projects/lavaland-obby/icon.png',
    gallery: [
      {
        src: '/assets/projects/lavaland-obby/icon.png',
        caption: 'Ikon Resmi — Lavaland Escape Obby (150 Stages)',
      },
      {
        src: '/assets/projects/lavaland-obby/arena.jpg',
        caption: 'Arena Kaldera 360° — Lavaland Escape Obby',
      },
      {
        src: '/assets/projects/lavaland-obby/hud.jpg',
        caption: 'Live Playmode HUD & Checkpoint System',
      },
      {
        src: '/assets/projects/lavaland-obby/summit.jpg',
        caption: 'Summit & Victory Modal',
      },
    ],
  },
];

export const STUDIO_SCREENSHOT_HIGHLIGHTS: readonly StudioScreenshotHighlight[] = [
  {
    id: 'dompetnalar-app',
    title: 'DompetNalar — Debt & Cashflow Planner',
    category: 'Mobile App',
    image: '/assets/projects/dompetnalar/cover.png',
    summary: 'Aplikasi perencana pelunasan utang dan pencatatan kas pribadi dengan antarmuka bersih.',
  },
  {
    id: 'dompetnalar-planner',
    title: 'DompetNalar — Simulasi Jadwal Bayar',
    category: 'Mobile App',
    image: '/assets/projects/dompetnalar/planner.png',
    summary: 'Tampilan kalkulasi cicilan otomatis berbasis Data-First & offline-ready.',
  },
  {
    id: 'ai-studio-opengame',
    title: 'OpenGame Studio — Live QA Pipeline',
    category: 'AI & Game Tooling',
    image: '/assets/projects/ai-studio/opengame.png',
    summary: 'Lingkungan pengujian dan build game HTML5/Three.js 100% FOSS terintegrasi.',
  },
  {
    id: 'ai-studio-equipment',
    title: '3D Modular Equipment Showcase',
    category: '3D & Blender',
    image: '/assets/projects/ai-studio/equipment.png',
    summary: 'Pipeline aset 3D & rendering shader yang dioptimasi untuk game lintas platform.',
  },
  {
    id: 'ebook-creator-vault',
    title: 'Faceless Creator Vault — Digital Product',
    category: 'Digital Product',
    image: '/assets/projects/ebook/pro-pack.png',
    summary: 'Paket produk digital & sistem dokumentasi terstruktur untuk kreator konten.',
  },
];

export const YOUTUBE_CHANNELS: readonly YouTubeChannelInfo[] = [
  {
    id: 'blockhewn-games',
    handle: '@BlockhewnGames',
    name: 'Blockhewn Games',
    url: 'https://www.youtube.com/@BlockhewnGames',
    focus: 'Indie Game Devlog & Roblox Showcase',
    description:
      'Channel resmi pengembangan game indie, proses pembuatan game Roblox (seperti Clear The Desert), pemodelan Blender 3D, dan eksperimen gameplay.',
    accentColor: 'indigo',
  },
  {
    id: 'ifparadox-sci',
    handle: '@IfParadoxSci',
    name: 'IfParadoxSci',
    url: 'https://www.youtube.com/@IfParadoxSci',
    focus: 'Science Storytelling & "What If" Scenarios',
    description:
      'Channel storytelling sains & skenario hipotetis ("What If") yang diproduksi dengan alur riset terstruktur, narasi ekspresif, dan animasi visual.',
    accentColor: 'pink',
  },
];

export const RELEASED_ROBLOX_GAMES_EN: readonly ReleasedGameShowcase[] = [
  {
    ...RELEASED_ROBLOX_GAMES[0],
    platform: 'Roblox Experience (Public)',
    statusLabel: 'LIVE / RELEASED',
    description:
      'Public co-op desert excavation Roblox game featuring 259+ gameplay & store assets, 4 tiers of Blender 3D Helper Drones, pneumatic sand pipeline networks, layered sand strata, and a Giant Fossil 4-Rune Co-op Puzzle.',
    highlights: [
      'Organic & mechanical 3D assets (Drones, Pipes, Titan Fossil) crafted in Blender 5.2.2 LTS',
      '100% Responsive Scale HUD verified across Mobile, Tablet & Desktop',
      'Co-op Plot Invites, Sandworm Server Event & No-Rebirth Fair Progression',
    ],
    gallery: [
      { src: '/assets/projects/clear-the-desert/cover.png', caption: 'Live Playtest Arena — Clear The Desert' },
      { src: '/assets/projects/clear-the-desert/drones.png', caption: 'Blender 5.2.2 LTS — Helper Drones Concept & 3D' },
      { src: '/assets/projects/clear-the-desert/pipes.png', caption: 'Blender 5.2.2 LTS — Pneumatic Sand Pipeline' },
      { src: '/assets/projects/clear-the-desert/fossil.png', caption: 'Blender 5.2.2 LTS — Giant Fossil 4-Rune Puzzle' },
    ],
  },
  {
    ...RELEASED_ROBLOX_GAMES[1],
    platform: 'Roblox Experience (Public)',
    statusLabel: 'LIVE / RELEASED',
    description:
      'Volcanic caldera Roblox obby platformer with 150+ progressive stages, DataStore checkpoint persistence, rotating lava hazards, flame trail VFX, and mobile-first responsive touch controls.',
    highlights: [
      'Automatic DataStore checkpoint persistence + speedrun time leaderboard',
      'Mobile-first tactile pad layout + multi-touch camera protection',
      '3D arena and official store icon verified inside Roblox Studio',
    ],
    gallery: [
      { src: '/assets/projects/lavaland-obby/icon.png', caption: 'Official Icon — Lavaland Escape Obby (150 Stages)' },
      { src: '/assets/projects/lavaland-obby/arena.jpg', caption: '360° Volcanic Caldera Arena — Lavaland Escape Obby' },
      { src: '/assets/projects/lavaland-obby/hud.jpg', caption: 'Live Playmode HUD & Checkpoint System' },
      { src: '/assets/projects/lavaland-obby/summit.jpg', caption: 'Summit & Victory Modal' },
    ],
  },
];

export const STUDIO_SCREENSHOT_HIGHLIGHTS_EN: readonly StudioScreenshotHighlight[] = [
  {
    ...STUDIO_SCREENSHOT_HIGHLIGHTS[0],
    summary: 'Clean mobile debt payoff planner and personal cashflow tracker built for clarity.',
  },
  {
    ...STUDIO_SCREENSHOT_HIGHLIGHTS[1],
    title: 'DompetNalar — Payment Schedule Simulator',
    summary: 'Offline-ready installment calculation dashboard powered by Data-First logic.',
  },
  {
    ...STUDIO_SCREENSHOT_HIGHLIGHTS[2],
    summary: 'Integrated 100% FOSS HTML5 & Three.js browser game build and automated playtest environment.',
  },
  {
    ...STUDIO_SCREENSHOT_HIGHLIGHTS[3],
    summary: 'Cross-platform modular 3D asset and shader lookdev pipeline built with Blender.',
  },
  {
    ...STUDIO_SCREENSHOT_HIGHLIGHTS[4],
    summary: 'Structured digital product vault and workflow documentation built for independent creators.',
  },
];

export const YOUTUBE_CHANNELS_EN: readonly YouTubeChannelInfo[] = [
  {
    ...YOUTUBE_CHANNELS[0],
    description:
      'Indie game devlogs showcasing Roblox systems (Clear The Desert), Blender 3D workflows, and gameplay engineering.',
  },
  {
    ...YOUTUBE_CHANNELS[1],
    description:
      'Visual science storytelling & hypothetical "What If" explainer channel produced with structured research, expressive narration, and motion graphics.',
  },
];

export function getLocalizedShowcaseCatalog(lang: 'id' | 'en') {
  if (lang === 'en') {
    return {
      releasedGames: RELEASED_ROBLOX_GAMES_EN,
      screenshots: STUDIO_SCREENSHOT_HIGHLIGHTS_EN,
      youtubeChannels: YOUTUBE_CHANNELS_EN,
    };
  }
  return {
    releasedGames: RELEASED_ROBLOX_GAMES,
    screenshots: STUDIO_SCREENSHOT_HIGHLIGHTS,
    youtubeChannels: YOUTUBE_CHANNELS,
  };
}
