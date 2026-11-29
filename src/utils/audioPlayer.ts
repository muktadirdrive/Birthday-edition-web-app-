/**
 * Background birthday song controller playing the uploaded "Tum Ho Toh" audio file
 * from the public folder with looping, instant mute/unmute, pause/resume, and
 * graceful user-gesture autoplay handling.
 */

export const BACKGROUND_SONG_PATH =
  '/assets/aistudio/YTDown.com_YouTube_Media_8SYPKQMW_2Q_Lyrical-Tum-Ho-Toh-Song-Saiyaara-Ahaan-Aneet-Vishal-Mishra-Hansika-Pareek-Raj-Sh_010_256k_3a6553aa.m4a';

export const PUBLIC_AUDIO_FALLBACK_PATH = '/audio/tum-ho-toh.m4a';

export const BACKGROUND_SONG_META = {
  title: 'Tum Ho Toh',
  subtitle: 'MY GIRL · SONG',
} as const;

export const DEFAULT_SONG_VOLUME = 0.65;

export const MELODY_STEP_FREQS_HZ = [
  261.63, // C4
  329.63, // E4
  392.0,  // G4
  493.88, // B4
  293.66, // D4
  349.23, // F4
  440.0,  // A4
  523.25, // C5
];

export function getNextNoteFrequency(stepIndex: number): number {
  const safeIndex =
    ((Math.round(stepIndex) % MELODY_STEP_FREQS_HZ.length) +
      MELODY_STEP_FREQS_HZ.length) %
    MELODY_STEP_FREQS_HZ.length;
  return MELODY_STEP_FREQS_HZ[safeIndex];
}

export function computeTrackProgressPercent(
  currentTimeSec: number,
  durationSec: number
): number {
  if (
    !Number.isFinite(currentTimeSec) ||
    !Number.isFinite(durationSec) ||
    durationSec <= 0
  ) {
    return 0;
  }
  const pct = (currentTimeSec / durationSec) * 100;
  return Math.max(0, Math.min(100, Number(pct.toFixed(1))));
}

export class AmbientBirthdayMusic {
  private audio: HTMLAudioElement | null = null;
  private started = false;
  private muted = false;
  private pausedByUser = false;
  private triedFallback = false;

  private ensureAudio(): HTMLAudioElement | null {
    if (typeof window === 'undefined' || typeof Audio === 'undefined') {
      return null;
    }

    if (!this.audio) {
      const el = new Audio(BACKGROUND_SONG_PATH);
      el.loop = true;
      el.preload = 'auto';
      el.volume = this.muted ? 0 : DEFAULT_SONG_VOLUME;
      el.muted = this.muted;
      el.addEventListener('error', () => {
        if (!this.triedFallback && this.audio) {
          this.triedFallback = true;
          this.audio.src = PUBLIC_AUDIO_FALLBACK_PATH;
          this.audio.load();
          if (this.started && !this.pausedByUser) {
            void this.audio.play().catch(() => {});
          }
        }
      });
      this.audio = el;
    }

    return this.audio;
  }

  start(): boolean {
    if (this.pausedByUser) return false;
    const el = this.ensureAudio();
    if (!el) return false;

    el.muted = this.muted;
    el.volume = this.muted ? 0 : DEFAULT_SONG_VOLUME;

    if (!el.paused && this.started) {
      return true;
    }

    try {
      const playPromise = el.play();
      this.started = true;
      if (playPromise && typeof playPromise.catch === 'function') {
        void playPromise.catch(() => {
          this.started = false;
        });
      }
      return true;
    } catch {
      this.started = false;
      return false;
    }
  }

  pause() {
    this.pausedByUser = true;
    if (this.audio && !this.audio.paused) {
      this.audio.pause();
    }
  }

  resume(): boolean {
    this.pausedByUser = false;
    return this.start();
  }

  setMuted(nextMuted: boolean) {
    this.muted = nextMuted;
    if (this.audio) {
      this.audio.muted = nextMuted;
      this.audio.volume = nextMuted ? 0 : DEFAULT_SONG_VOLUME;
    }
    if (!nextMuted && !this.pausedByUser && !this.started) {
      this.start();
    }
  }

  isMuted(): boolean {
    return this.muted;
  }

  isStarted(): boolean {
    return this.started;
  }

  isPaused(): boolean {
    return this.pausedByUser;
  }

  getProgressPercent(): number {
    if (!this.audio) return 0;
    return computeTrackProgressPercent(
      this.audio.currentTime,
      this.audio.duration
    );
  }

  dispose() {
    this.started = false;
    this.pausedByUser = false;
    if (this.audio) {
      this.audio.pause();
      this.audio.removeAttribute('src');
      this.audio.load();
      this.audio = null;
    }
  }
}
