import type { Project, ProjectCapability } from '../types/project';

interface LocalizedProjectCopy {
  readonly shortDescription: string;
  readonly fullDescription: string;
  readonly tagline?: string;
  readonly tags?: readonly string[];
  readonly capabilities?: readonly Pick<ProjectCapability, 'title' | 'description'>[];
  readonly vision?: string;
}

const CORE_PROJECT_TRANSLATIONS_EN: Record<string, LocalizedProjectCopy> = {
  dompetnalar: {
    shortDescription:
      'Offline-first personal finance & debt payoff planner app officially available on Google Play Store.',
    fullDescription:
      'DompetNalar is an offline-first Android budgeting, multi-account ledger, and debt payoff simulation app now officially published on Google Play Store.',
    tags: ['App', 'Google Play', 'Finance'],
  },
  'idle-master': {
    shortDescription: 'Currently in active development.',
    fullDescription:
      'Casual idle progression mobile game currently in active gameplay and balancing development.',
    tags: ['Game', 'In Development'],
  },
  'mobile-kasir': {
    shortDescription: 'Currently recruiting closed testers for 14-day Google Play evaluation.',
    fullDescription:
      'Offline-first Android POS & inventory assistant for Indonesian SMEs, currently open for 14-day Google Play closed testing.',
    tags: ['App', 'Closed Testing', '14 Days'],
  },
  'idle-mining': {
    shortDescription: 'Currently in active development.',
    fullDescription:
      'Resource excavation and smelter upgrade idle simulation game currently under active development.',
    tags: ['Game', 'In Development'],
  },
  'the-broken-origin': {
    shortDescription: 'Action MMORPG currently in architecture and prototype freeze.',
    fullDescription:
      'Dark-fantasy MMORPG experience featuring multi-slot equipment, alchemy, and boss combat currently archived in prototype state.',
    tags: ['Game', 'MMORPG', 'In Development'],
  },
  worklume: {
    shortDescription:
      'Universal Work & Reporting Platform built to make everyday work simpler, smarter, and more organized.',
    fullDescription:
      'Worklume is a Universal Work & Reporting Platform built to make everyday work simpler, smarter, and more organized.\n\nDesigned for individuals, teams, and organizations across different industries, Worklume provides a unified workspace to create reports, manage operational data, organize workflows, and maintain important business information.',
    tagline: 'Work Smarter. Stay Organized.',
    tags: ['App', 'Universal Reporting', 'Workflows', 'In Development'],
  },
};

const CORE_PROJECT_TRANSLATIONS_ID: Record<string, LocalizedProjectCopy> = {
  worklume: {
    shortDescription:
      'Platform Kerja & Pelaporan Universal yang dirancang agar aktivitas kerja harian lebih ringkas, cerdas, dan terstruktur.',
    fullDescription:
      'Worklume adalah Platform Kerja & Pelaporan Universal yang dibuat agar pekerjaan harian lebih rapi, cepat, dan mudah dipantau.\n\nDirancang untuk individu, tim, maupun organisasi lintas bidang dengan templat laporan fleksibel, manajemen data terstruktur, ruang kerja organisasi, serta kemampuan local-first yang bisa disinkronkan.',
    tagline: 'Kerja Lebih Cerdas & Terorganisir.',
    tags: ['Aplikasi', 'Pelaporan Universal', 'Alur Kerja', 'Dalam Pengembangan'],
    capabilities: [
      {
        title: 'Pelaporan Universal',
        description: 'Buat, atur, dan kelola laporan operasional untuk berbagai kebutuhan bisnis.',
      },
      {
        title: 'Templat Kustom',
        description: 'Susun format laporan siap pakai yang menyesuaikan alur kerja tim.',
      },
      {
        title: 'Ruang Kerja Organisasi',
        description: 'Kelola ruang kerja pribadi, tim, anggota, peran, dan hak akses.',
      },
      {
        title: 'Data Local-First',
        description: 'Simpan data utama langsung di perangkat lengkap dengan fitur backup & restore.',
      },
      {
        title: 'Sinkronisasi Cloud',
        description: 'Dukungan sinkronisasi opsional agar data tetap terhubung di berbagai perangkat.',
      },
      {
        title: 'Manajemen Alur Kerja',
        description: 'Rapikan aktivitas harian, progres pelaporan, dan informasi operasional penting.',
      },
      {
        title: 'Ekspor & Portabilitas Data',
        description: 'Ekspor dokumen penting dalam format praktis yang mudah dibagikan.',
      },
      {
        title: 'Visi Lintas Platform',
        description: 'Dirancang berkembang lintas Android, Desktop Windows, dan Web Admin.',
      },
    ],
    vision:
      'Kami percaya manajemen kerja seharusnya fleksibel, mudah diakses, dan adaptif—menyatukan perkakas penting dalam satu tempat agar tim fokus pada pekerjaan inti.',
  },
};

export function localizeProject(project: Project, lang: 'id' | 'en'): Project {
  const key = project.slug.toLowerCase();
  const table = lang === 'en' ? CORE_PROJECT_TRANSLATIONS_EN : CORE_PROJECT_TRANSLATIONS_ID;
  const patch = table[key];
  if (!patch) return project;

  const localizedCapabilities =
    patch.capabilities && project.capabilities
      ? project.capabilities.map((cap, idx) => ({
          ...cap,
          title: patch.capabilities?.[idx]?.title || cap.title,
          description: patch.capabilities?.[idx]?.description || cap.description,
        }))
      : project.capabilities;

  return {
    ...project,
    shortDescription: patch.shortDescription || project.shortDescription,
    fullDescription: patch.fullDescription || project.fullDescription,
    tagline: patch.tagline ?? project.tagline,
    tags: patch.tags ?? project.tags,
    capabilities: localizedCapabilities,
    vision: patch.vision ?? project.vision,
  };
}

export function localizeProjects(projects: readonly Project[], lang: 'id' | 'en'): Project[] {
  return projects.map((p) => localizeProject(p, lang));
}
