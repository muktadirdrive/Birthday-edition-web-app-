export const BIRTHDAY_PHOTO_ASSETS: readonly string[] = Array.from(
  { length: 12 },
  (_, i) => `/photos/p${i + 1}.jpg`
);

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
