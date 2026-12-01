/**
 * ============================================================================
 * SLEEPYKOALA STUDIO — VIRTUAL OFFICE 3D DIALOGUE & COMMAND BANK
 * 
 * Contextual Tech Dialogues, Casual Coffee Chatter, Thought Bubbles,
 * and Responsive Visitor Commands.
 * ============================================================================
 */

import { VisitorCommandDef } from '../types/virtualOffice3D';

export const VISITOR_COMMAND_CATALOG: VisitorCommandDef[] = [
  {
    command: '/bangunkan',
    aliases: ['bangun', 'tepuk', '/tepuk', 'wake', '/wake'],
    actionType: 'WAKE_UP',
    label: 'Bangunkan!',
    icon: '⏰',
    description: 'Menepuk pundak kru yang melamun/tidur agar kaget dan langsung kembali mengetik cepat.',
    sampleUsage: '/bangunkan',
  },
  {
    command: '/kopi',
    aliases: ['coffee', '/coffee', 'traktir-kopi', '/traktir-kopi', 'espresso'],
    actionType: 'SERVE_COFFEE',
    label: 'Traktir Kopi',
    icon: '☕',
    description: 'Menyajikan cangkir kopi panas ke meja kru untuk meningkatkan kecepatan kerja (+50% SPD).',
    sampleUsage: '/kopi',
  },
  {
    command: '/pizza',
    aliases: ['snack', '/snack', 'kirim-pizza', '/kirim-pizza', 'makan'],
    actionType: 'ORDER_PIZZA',
    label: 'Kirim Pizza',
    icon: '🍕',
    description: 'Mengirim seloyang pizza lezat ke lounge dan memanggil rekan-rekan untuk istirahat bersama.',
    sampleUsage: '/pizza',
  },
  {
    command: '/lembur',
    aliases: ['crunch', '/crunch', 'overtime', '/overtime', 'fokus'],
    actionType: 'CRUNCH_MODE',
    label: 'Mode Lembur',
    icon: '⚡',
    description: 'Menyalakan mode fokus tinggi: lampu meredup hangat, monitor menyala terang, dan kru mengetik cepat.',
    sampleUsage: '/lembur',
  },
  {
    command: '/pesta',
    aliases: ['party', '/party', 'celebrate', '/celebrate', 'rilis', '/rilis'],
    actionType: 'PARTY_CONFETTI',
    label: 'Pesta Rilis',
    icon: '🎉',
    description: 'Meledakkan konfeti perayaan atas pencapaian milestone dan kesiapan rilis Google Play.',
    sampleUsage: '/pesta',
  },
  {
    command: '/tanya',
    aliases: ['status', '/status', 'info', '/info'],
    actionType: 'QUERY_STATUS',
    label: 'Tanya Status',
    icon: '💬',
    description: 'Menanyakan kabar progres langsung kepada kru terdekat via balon obrolan.',
    sampleUsage: '/tanya',
  },
];

export const RANDOM_THOUGHT_BUBBLES: string[] = [
  '💭 Optimasi indeks database berhasil turun ke 0.8ms!',
  '💭 Checklist kepatuhan Google Play 14 hari sudah aman.',
  '💭 Shader pencahayaan isometriknya kelihatan cozy banget.',
  '💭 Menyiapkan unit test integrasi untuk edge function...',
  '💭 Perlu refactor state manager sebelum staging rilis.',
  '💭 Zero memory leak, rendering stabil di 60 FPS!',
  '💭 Jangan lupa commit pesan dengan format konvensional.',
  '💭 UI tablet kasirnya responsif di layar sentuh.',
  '💤 Ngantuk dikit nunggu compile gradle selesai... zZz',
  '💤 Semalam begadang review pull request... *hoam*',
];

export const CASUAL_DIALOGUES: Array<{ speaker: string; reply: string }> = [
  {
    speaker: 'Bro, query transaksi offline sudah diuji dengan SQLCipher?',
    reply: 'Udah aman bro! Enkripsinya tembus benchmark tanpa lag.',
  },
  {
    speaker: 'Bisa minta tolong cek responsivitas layout tablet 10 inci?',
    reply: 'Siap! Breakpoint layarnya barusan ku-adjust di CSS container.',
  },
  {
    speaker: 'Kopi di pantry baru diseduh, mau sekalian kuambilkan?',
    reply: 'Boleh banget! Yang americano tanpa gula ya, thanks!',
  },
  {
    speaker: 'Status pengujian 14 hari tester Google Play gimana?',
    reply: 'Mantap, feedback tester positif dan zero crash di crashlytics!',
  },
  {
    speaker: 'Desain icon barunya kelihatan clean dan eye-catching.',
    reply: 'Makasih! Pilihan palet warna hangatnya memang sengaja dibikin cozy.',
  },
];

export const WAKE_UP_REACTIONS: string[] = [
  '❗ *Kaget!* Waduh ketahuan bengong... Langsung gas coding lagi!',
  '❗ Siap bos! Mata langsung melek, lanjut review pull request!',
  '❗ Hehe ketiduran sebentar... Langsung tancap gas testing!',
];

export const COFFEE_REACTIONS: string[] = [
  '☕ Wow kopi espresso hangat! Terima kasih banyak bos, energi 100%!',
  '☕ Pas banget lagi butuh kafein! Kecepatan coding meningkat drastis!',
  '☕ Kopi premium SleepyKoala Studio emang juara!',
];

export const VISITOR_COMMAND_CATALOG_EN: VisitorCommandDef[] = [
  {
    command: '/bangunkan',
    aliases: ['bangun', 'tepuk', '/tepuk', 'wake', '/wake'],
    actionType: 'WAKE_UP',
    label: 'Wake Up!',
    icon: '⏰',
    description: 'Tap a sleepy crew member on the shoulder so they snap awake and return to rapid typing.',
    sampleUsage: '/bangunkan',
  },
  {
    command: '/kopi',
    aliases: ['coffee', '/coffee', 'traktir-kopi', '/traktir-kopi', 'espresso'],
    actionType: 'SERVE_COFFEE',
    label: 'Send Coffee',
    icon: '☕',
    description: 'Send the barista to deliver fresh espresso tray to the Lounge for a +50% team speed boost.',
    sampleUsage: '/kopi',
  },
  {
    command: '/pizza',
    aliases: ['snack', '/snack', 'kirim-pizza', '/kirim-pizza', 'makan'],
    actionType: 'ORDER_PIZZA',
    label: 'Send Pizza',
    icon: '🍕',
    description: 'Order a fresh pizza delivered to the Lounge table and invite teammates to gather around.',
    sampleUsage: '/pizza',
  },
  {
    command: '/lembur',
    aliases: ['crunch', '/crunch', 'overtime', '/overtime', 'fokus'],
    actionType: 'CRUNCH_MODE',
    label: 'Crunch Mode',
    icon: '⚡',
    description: 'Activate high-focus studio lighting and send away teammates briskly back to their desks.',
    sampleUsage: '/lembur',
  },
  {
    command: '/pesta',
    aliases: ['party', '/party', 'celebrate', '/celebrate', 'rilis', '/rilis'],
    actionType: 'PARTY_CONFETTI',
    label: 'Release Party',
    icon: '🎉',
    description: 'Celebrate build milestones and Google Play readiness with joyful confetti!',
    sampleUsage: '/pesta',
  },
  {
    command: '/tanya',
    aliases: ['status', '/status', 'info', '/info'],
    actionType: 'QUERY_STATUS',
    label: 'Ask Status',
    icon: '💬',
    description: 'Ask a crew member about their active task right inside their speech bubble.',
    sampleUsage: '/tanya',
  },
];

export const RANDOM_THOUGHT_BUBBLES_EN: string[] = [
  '💭 Database query index latency just dropped to 0.8ms!',
  '💭 14-day Google Play Closed Testing checklist is green.',
  '💭 The warm isometric studio lighting shader looks super cozy.',
  '💭 Preparing end-to-end integration tests for Cloudflare Workers...',
  '💭 Time to tidy up state management before staging release.',
  '💭 Zero memory leaks — frame pacing locked smoothly!',
  '💭 Always commit clean diffs with conventional commit messages.',
  '💭 Responsive mobile POS layout looks crisp on touchscreens.',
  '💤 Getting a little sleepy waiting for Gradle compile... zZz',
  '💤 Stayed up reviewing pull requests last night... *yawn*',
];

export const CASUAL_DIALOGUES_EN: Array<{ speaker: string; reply: string }> = [
  {
    speaker: 'Hey, did the offline SQLCipher transaction query pass benchmarks?',
    reply: 'All green! Encryption runs smoothly with zero UI lag.',
  },
  {
    speaker: 'Could you double-check the 10-inch tablet layout breakpoints?',
    reply: 'On it! Just tuned the responsive container spacing.',
  },
  {
    speaker: 'Fresh coffee just brewed at the Artisan Cafe, want a cup?',
    reply: 'Yes please! Black Americano with zero sugar, thank you!',
  },
  {
    speaker: 'How is the 14-day Google Play tester feedback looking?',
    reply: 'Looking great — positive tester notes and zero crashes!',
  },
  {
    speaker: 'The updated project icons look super clean and readable.',
    reply: 'Thanks! The cohesive branding really ties the studio together.',
  },
];

export const WAKE_UP_REACTIONS_EN: string[] = [
  '❗ *Startled!* Oops caught daydreaming... Back to coding right away!',
  '❗ Aye boss! Eyes wide open, back to reviewing pull requests!',
  '❗ Hehe dozed off for a second... Back to testing now!',
];

export const COFFEE_REACTIONS_EN: string[] = [
  '☕ Hot espresso delivery! Thank you boss, energy at 100%!',
  '☕ Just in time for a caffeine boost! Coding speed surging!',
  '☕ SleepyKoala Studio roast never misses!',
];

export function getLocalizedCommandCatalog(lang: 'id' | 'en'): VisitorCommandDef[] {
  return lang === 'en' ? VISITOR_COMMAND_CATALOG_EN : VISITOR_COMMAND_CATALOG;
}

export function getLocalizedThoughtBubbles(lang: 'id' | 'en'): string[] {
  return lang === 'en' ? RANDOM_THOUGHT_BUBBLES_EN : RANDOM_THOUGHT_BUBBLES;
}

export function getLocalizedCasualDialogues(lang: 'id' | 'en'): Array<{ speaker: string; reply: string }> {
  return lang === 'en' ? CASUAL_DIALOGUES_EN : CASUAL_DIALOGUES;
}

export function getLocalizedWakeUpReactions(lang: 'id' | 'en'): string[] {
  return lang === 'en' ? WAKE_UP_REACTIONS_EN : WAKE_UP_REACTIONS;
}

export function getLocalizedCoffeeReactions(lang: 'id' | 'en'): string[] {
  return lang === 'en' ? COFFEE_REACTIONS_EN : COFFEE_REACTIONS;
}
