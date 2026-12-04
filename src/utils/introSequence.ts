export interface GoldDustParticle {
  id: number;
  xRatio: number;
  yRatio: number;
  radius: number;
  opacity: number;
  speedY: number;
  driftAmp: number;
  driftFreq: number;
  phase: number;
}

/**
 * Generates deterministic ambient gold dust particles for the cinematic Page 1 canvas.
 */
export function createGoldDustParticles(count: number): GoldDustParticle[] {
  const safeCount = Math.max(0, Math.min(80, Math.floor(count)));
  return Array.from({ length: safeCount }, (_, i) => {
    const s1 = Math.sin(i * 12.9898 + 1.23) * 43758.5453;
    const r1 = s1 - Math.floor(s1);
    const s2 = Math.sin(i * 78.233 + 4.56) * 28411.1234;
    const r2 = s2 - Math.floor(s2);
    const s3 = Math.sin(i * 39.425 + 7.89) * 19532.6789;
    const r3 = s3 - Math.floor(s3);

    return {
      id: i,
      xRatio: r1,
      yRatio: r2,
      radius: Number((1 + r3 * 2).toFixed(2)), // 1px - 3px
      opacity: Number((0.2 + r1 * 0.4).toFixed(2)), // 0.2 - 0.6
      speedY: Number((0.012 + r2 * 0.022).toFixed(4)),
      driftAmp: Number((4 + r3 * 10).toFixed(2)),
      driftFreq: Number((0.5 + r1 * 0.9).toFixed(2)),
      phase: Number((r2 * Math.PI * 2).toFixed(3)),
    };
  });
}

/**
 * Returns true only when ?dev=1 is present in the URL query string.
 */
export function hasDevPreviewParam(search: string): boolean {
  if (!search) return false;
  const params = new URLSearchParams(search);
  return params.get('dev') === '1';
}

/**
 * Returns true only when ?debug=1 is present in the URL query string.
 */
export function hasDebugParam(search: string): boolean {
  if (!search) return false;
  const params = new URLSearchParams(search);
  return params.get('debug') === '1';
}

/**
 * Computes bounded mouse parallax offset from normalized cursor coordinates in [-1, 1].
 */
export function computeParallaxOffset(
  normalizedCoord: number,
  maxOffsetPx: number
): number {
  const clamped = Math.max(-1, Math.min(1, normalizedCoord));
  return Number((clamped * maxOffsetPx).toFixed(2));
}

/**
 * Computes an SVG transform string that scales the clipped photo around the
 * SVG viewBox center and shifts it by percentage offsets (photoOffsetX/Y).
 */
export function computeSvgPhotoTransform(
  viewBoxWidth: number,
  viewBoxHeight: number,
  photoScale: number,
  photoOffsetXPercent: number,
  photoOffsetYPercent: number
): string {
  const cx = viewBoxWidth / 2;
  const cy = viewBoxHeight / 2;
  const dx = (photoOffsetXPercent / 100) * viewBoxWidth;
  const dy = (photoOffsetYPercent / 100) * viewBoxHeight;
  const safeScale = Number.isFinite(photoScale) && photoScale > 0 ? photoScale : 1;

  return `translate(${(cx + dx).toFixed(2)} ${(cy + dy).toFixed(2)}) scale(${safeScale}) translate(${(-cx).toFixed(2)} ${(-cy).toFixed(2)})`;
}

export const TENS_ODOMETER_DIGITS = ['0', '1', '2'] as const;
export const ONES_ODOMETER_DIGITS = [
  '0',
  '1',
  '2',
  '3',
  '4',
  '5',
  '6',
  '7',
  '8',
  '9',
  '0',
  '1',
  '2',
  '3',
  '4',
  '5',
  '6',
  '7',
  '8',
  '9',
  '0',
] as const;
