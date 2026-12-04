export const BIRTHDAY_PHOTO_ASSETS: readonly string[] = [
  '/photos/p1.jpg',
  '/photos/p2.jpg',
  '/photos/p3.jpg',
  '/photos/p4.jpg',
  '/photos/p5.jpg',
  '/photos/p6.jpg',
  '/photos/p7.jpg',
  '/assets/aistudio/810449065_122130468470808870_8662417658104766806_n_5e7177fc.jpg',
  '/assets/aistudio/866027168_17996215575116111_8220254977838833992_n_ab08f039.webp',
  '/assets/aistudio/801326416_17987870868116111_2767242430005145612_n_055f602c.webp',
  '/assets/aistudio/806350547_17988345156116111_3074326452183487169_n_e13b62b6.webp',
  '/assets/aistudio/photo_2026-11-08_13-55-27_580c4c3f.jpg',
  '/assets/aistudio/photo_2026-12-03_10-45-21_9ae17d7e.jpg',
  '/assets/aistudio/797841135_122128396406808870_5593753408357628516_n_f447c8f0.jpg',
  '/assets/aistudio/864149799_17996215599116111_251950500600360621_n_83a35e4a.webp',
  '/assets/aistudio/706437046_122114645288808870_6806523539165364582_n_43411b67.jpg',
  '/assets/aistudio/733810519_122119246118808870_4806572910990244745_n_20441cd5.jpg',
];

export interface PreloadProgress {
  loaded: number;
  total: number;
  percent: number;
  done: boolean;
}

export function computePreloadPercent(loaded: number, total: number): number {
  if (total <= 0) return 100;
  const clamped = Math.max(0, Math.min(total, loaded));
  return Math.round((clamped / total) * 100);
}

/**
 * Preloads all image URLs via browser Image objects, invoking onProgress as each resolves,
 * and guaranteeing completion within maxWaitMs so slow networks never stall entry.
 */
export function preloadImages(
  urls: readonly string[],
  onProgress?: (progress: PreloadProgress) => void,
  maxWaitMs = 2600
): Promise<PreloadProgress> {
  const total = urls.length;
  if (total === 0 || typeof Image === 'undefined') {
    const ready: PreloadProgress = {
      loaded: total,
      total,
      percent: 100,
      done: true,
    };
    onProgress?.(ready);
    return Promise.resolve(ready);
  }

  return new Promise((resolve) => {
    let loaded = 0;
    let settled = false;

    const finish = () => {
      if (settled) return;
      settled = true;
      window.clearTimeout(safetyTimer);
      const finalProgress: PreloadProgress = {
        loaded: total,
        total,
        percent: 100,
        done: true,
      };
      onProgress?.(finalProgress);
      resolve(finalProgress);
    };

    const safetyTimer = window.setTimeout(finish, maxWaitMs);

    const handleStep = () => {
      if (settled) return;
      loaded += 1;
      const snapshot: PreloadProgress = {
        loaded,
        total,
        percent: computePreloadPercent(loaded, total),
        done: loaded >= total,
      };
      onProgress?.(snapshot);
      if (loaded >= total) {
        finish();
      }
    };

    urls.forEach((src) => {
      const img = new Image();
      img.decoding = 'async';
      img.onload = handleStep;
      img.onerror = handleStep;
      img.src = src;
    });
  });
}
