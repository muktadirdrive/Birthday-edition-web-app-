export interface TypewriterLineEntry {
  text: string;
  isBlank: boolean;
  startMs: number;
  endMs: number;
}

export interface TypewriterTimeline {
  entries: TypewriterLineEntry[];
  totalDurationMs: number;
}

export interface TypewriterSnapshot {
  visibleLines: string[];
  activeLineIndex: number | null;
  isComplete: boolean;
}

export interface CoverStageDimensions {
  scale: number;
  offsetX: number;
  offsetY: number;
}

export const COVER_STAGE_WIDTH = 1600;
export const COVER_STAGE_HEIGHT = 900;

/**
 * Precomputes deterministic start/end timestamps (ms) for every line in a vintage
 * letter so typing at ~40ms/char with slight line/paragraph pauses is smooth and skippable.
 */
export function buildTypewriterTimeline(
  lines: readonly string[],
  charIntervalMs = 40,
  linePauseMs = 150,
  blankPauseMs = 240
): TypewriterTimeline {
  const entries: TypewriterLineEntry[] = [];
  let cursorMs = 0;

  for (let i = 0; i < lines.length; i += 1) {
    const text = lines[i] ?? '';
    const isBlank = text.length === 0;
    const startMs = cursorMs;

    if (isBlank) {
      cursorMs += blankPauseMs;
    } else {
      cursorMs += Array.from(text).length * charIntervalMs;
      if (i < lines.length - 1) {
        cursorMs += linePauseMs;
      }
    }

    entries.push({
      text,
      isBlank,
      startMs,
      endMs: cursorMs,
    });
  }

  return {
    entries,
    totalDurationMs: cursorMs,
  };
}

/**
 * Evaluates which characters of each line should be visible at a given elapsed time
 * after the typewriter starts.
 */
export function evaluateTypewriterAt(
  timeline: TypewriterTimeline,
  elapsedMs: number,
  charIntervalMs = 40
): TypewriterSnapshot {
  const safeElapsed = Math.max(0, elapsedMs);
  const total = timeline.entries.length;

  if (total === 0) {
    return {
      visibleLines: [],
      activeLineIndex: null,
      isComplete: true,
    };
  }

  if (safeElapsed >= timeline.totalDurationMs) {
    return {
      visibleLines: timeline.entries.map((entry) => entry.text),
      activeLineIndex: null,
      isComplete: true,
    };
  }

  const visibleLines: string[] = [];
  let activeLineIndex: number | null = null;

  for (let i = 0; i < total; i += 1) {
    const entry = timeline.entries[i];

    if (safeElapsed < entry.startMs) {
      visibleLines.push('');
      continue;
    }

    if (entry.isBlank) {
      visibleLines.push('');
      if (safeElapsed < entry.endMs) {
        activeLineIndex = i > 0 ? i - 1 : 0;
      }
      continue;
    }

    const codePoints = Array.from(entry.text);
    const localElapsed = safeElapsed - entry.startMs;
    const charCount = Math.min(
      codePoints.length,
      Math.floor(localElapsed / Math.max(1, charIntervalMs)) + 1
    );
    visibleLines.push(codePoints.slice(0, charCount).join(''));

    if (safeElapsed < entry.endMs) {
      activeLineIndex = i;
    }
  }

  return {
    visibleLines,
    activeLineIndex,
    isComplete: false,
  };
}

/**
 * Computes contain-fit CSS scale for the fixed 1600x900 16:9 scrapbook stage.
 */
export function computeCoverStageScale(
  viewportWidth: number,
  viewportHeight: number
): CoverStageDimensions {
  if (viewportWidth <= 0 || viewportHeight <= 0) {
    return { scale: 1, offsetX: 0, offsetY: 0 };
  }

  const scale = Math.min(
    viewportWidth / COVER_STAGE_WIDTH,
    viewportHeight / COVER_STAGE_HEIGHT
  );
  const scaledW = COVER_STAGE_WIDTH * scale;
  const scaledH = COVER_STAGE_HEIGHT * scale;

  return {
    scale,
    offsetX: (viewportWidth - scaledW) / 2,
    offsetY: (viewportHeight - scaledH) / 2,
  };
}

function hash2D(ix: number, iy: number, seed: number): number {
  let n = (ix * 374761393 + iy * 668265263 + seed * 1442695041) | 0;
  n = (n ^ (n >>> 13)) * 1274126177;
  n = n ^ (n >>> 16);
  return (n >>> 0) / 4294967295;
}

function periodicValueNoise(
  x: number,
  y: number,
  period: number,
  seed: number
): number {
  const gx = (x / 256) * period;
  const gy = (y / 256) * period;
  const x0 = Math.floor(gx);
  const y0 = Math.floor(gy);
  const fx = gx - x0;
  const fy = gy - y0;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);

  const px0 = ((x0 % period) + period) % period;
  const py0 = ((y0 % period) + period) % period;
  const px1 = (px0 + 1) % period;
  const py1 = (py0 + 1) % period;

  const v00 = hash2D(px0, py0, seed);
  const v10 = hash2D(px1, py0, seed);
  const v01 = hash2D(px0, py1, seed);
  const v11 = hash2D(px1, py1, seed);

  const a = v00 + (v10 - v00) * ux;
  const b = v01 + (v11 - v01) * ux;
  return a + (b - a) * uy;
}

/**
 * Generates a 256x256 seamless pebbled-leather heightmap using ridged + smooth
 * periodic multi-octave noise so leather domes and dark creases tile seamlessly.
 */
export function computeSeamlessLeatherHeightmap(size = 256): Float32Array {
  const height = new Float32Array(size * size);
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      // Scale coordinates to 256-period space
      const sx = (x / size) * 256;
      const sy = (y / size) * 256;

      // Primary rounded leather pebbles (~5-8px) using ridged inversion
      const n1 = periodicValueNoise(sx, sy, 40, 11);
      const ridge1 = 1 - Math.abs(n1 * 2 - 1);

      const n2 = periodicValueNoise(sx, sy, 72, 29);
      const ridge2 = 1 - Math.abs(n2 * 2 - 1);

      const micro = periodicValueNoise(sx, sy, 128, 53);

      // Sharpen dome curvature slightly so creases sit crisp between pebbles
      const dome = Math.pow(ridge1 * 0.62 + ridge2 * 0.28 + micro * 0.1, 1.35);
      height[y * size + x] = dome;
    }
  }
  return height;
}

let cachedLeatherDataUrl: string | null = null;

/**
 * Renders a 256x256 seamless pebbled leather overlay texture once on an offscreen
 * canvas so CSS background-repeat provides tactile depth with zero SVG filter cost.
 */
export function getBurgundyLeatherTextureUrl(): string | null {
  if (cachedLeatherDataUrl) return cachedLeatherDataUrl;
  if (typeof document === 'undefined') return null;

  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const height = computeSeamlessLeatherHeightmap(size);
  const imgData = ctx.createImageData(size, size);
  const data = imgData.data;

  // Directional top-left light vector matching scrapbook lighting
  const lx = -0.66;
  const ly = -0.66;
  const lz = 0.36;
  const bumpStrength = 3.6;

  for (let y = 0; y < size; y += 1) {
    const ym = (y - 1 + size) % size;
    const yp = (y + 1) % size;
    for (let x = 0; x < size; x += 1) {
      const xm = (x - 1 + size) % size;
      const xp = (x + 1) % size;

      const dx = (height[y * size + xp] - height[y * size + xm]) * bumpStrength;
      const dy = (height[yp * size + x] - height[ym * size + x]) * bumpStrength;

      // Surface normal (-dx, -dy, 1) normalized
      const invLen = 1 / Math.sqrt(dx * dx + dy * dy + 1);
      const nx = -dx * invLen;
      const ny = -dy * invLen;
      const nz = invLen;

      const diffuse = Math.max(0, nx * lx + ny * ly + nz * lz);
      const centerVal = height[y * size + x];
      const spec = Math.pow(diffuse, 8) * 0.32;

      // Blend deep oxblood crease shadow with warm crimson highlight
      const idx = (y * size + x) * 4;
      const lit = Math.min(1, Math.max(0, diffuse * 0.72 + centerVal * 0.34 + spec));

      data[idx] = Math.round(28 + lit * 168); // R
      data[idx + 1] = Math.round(4 + lit * 38); // G
      data[idx + 2] = Math.round(9 + lit * 54); // B
      data[idx + 3] = 255;
    }
  }

  ctx.putImageData(imgData, 0, 0);
  cachedLeatherDataUrl = canvas.toDataURL('image/png');
  return cachedLeatherDataUrl;
}
