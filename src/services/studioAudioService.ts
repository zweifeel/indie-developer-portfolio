/**
 * SleepyKoala Studio — Micro-SFX Audio Service
 * Plays subtle, normalized (-18 LUFS) FOSS synthesized audio cues on user interaction.
 * Strictly muted by default (opt-in via Navbar speaker toggle) to respect user UX.
 */

const STORAGE_KEY = 'sleepykoala_sfx_muted';

const SOUND_PATHS = {
  uiTap: '/assets/audio/ui-tap.ogg',
  roomFocus: '/assets/audio/room-focus.ogg',
} as const;

const audioCache = new Map<string, HTMLAudioElement>();

function canPlayAudio(): boolean {
  return typeof window !== 'undefined' && typeof Audio !== 'undefined';
}

export function isStudioSfxMuted(): boolean {
  if (typeof window === 'undefined' || !window.localStorage) {
    return true;
  }
  try {
    return window.localStorage.getItem(STORAGE_KEY) !== 'false';
  } catch {
    return true;
  }
}

export function setStudioSfxMuted(muted: boolean): void {
  if (typeof window === 'undefined' || !window.localStorage) {
    return;
  }
  try {
    window.localStorage.setItem(STORAGE_KEY, muted ? 'true' : 'false');
    window.dispatchEvent(new CustomEvent('sleepykoala:sfx-change', { detail: { muted } }));
  } catch {
    // Ignore storage quota / security errors
  }
}

export function toggleStudioSfxMuted(): boolean {
  const nextMuted = !isStudioSfxMuted();
  setStudioSfxMuted(nextMuted);
  if (!nextMuted) {
    playAudioClip(SOUND_PATHS.uiTap, 0.35, true);
  }
  return nextMuted;
}

function playAudioClip(src: string, volume: number, ignoreMute = false): void {
  if (!canPlayAudio()) return;
  if (!ignoreMute && isStudioSfxMuted()) return;

  try {
    let baseAudio = audioCache.get(src);
    if (!baseAudio) {
      baseAudio = new Audio(src);
      baseAudio.preload = 'auto';
      audioCache.set(src, baseAudio);
    }

    const instance = baseAudio.cloneNode(true) as HTMLAudioElement;
    instance.volume = Math.max(0, Math.min(1, volume));
    const playPromise = instance.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        // Ignore autoplay policy rejections or headless/jsdom stubs
      });
    }
  } catch {
    // Never crash UI on unsupported codecs in headless environments
  }
}

export function playUiTap(): void {
  playAudioClip(SOUND_PATHS.uiTap, 0.4);
}

export function playRoomFocus(): void {
  playAudioClip(SOUND_PATHS.roomFocus, 0.45);
}
