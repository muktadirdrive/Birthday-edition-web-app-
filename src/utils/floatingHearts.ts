import { SceneId } from '../state/sceneMachine';

export interface AmbientHeartParticle {
  id: string;
  leftPercent: number;
  sizePx: number;
  durationSec: number;
  delaySec: number;
  swayPx: number;
  baseOpacity: number;
  rotateDeg: number;
  filled: boolean;
  paletteIndex: number;
}

const DARK_SCENE_HEART_COLORS = [
  '#FDA4AF',
  '#F472B6',
  '#FBBF24',
  '#FBCFE8',
] as const;

const LIGHT_SCENE_HEART_COLORS = [
  '#E11D48',
  '#FB7185',
  '#D97706',
  '#F43F5E',
] as const;

export function isDarkBackgroundScene(scene: SceneId): boolean {
  return scene === 'intro' || scene === 'collage' || scene === 'chat';
}

export function getAmbientHeartPalette(scene: SceneId): readonly string[] {
  return isDarkBackgroundScene(scene)
    ? DARK_SCENE_HEART_COLORS
    : LIGHT_SCENE_HEART_COLORS;
}

export function getAmbientHeartOpacityScale(scene: SceneId): number {
  return isDarkBackgroundScene(scene) ? 1 : 0.62;
}

/**
 * Generates deterministic, delicate ambient heart particles distributed primarily
 * along peripheral lanes so background hearts feel romantic without cluttering text.
 */
export function createAmbientFloatingHearts(count = 14): AmbientHeartParticle[] {
  const safeCount = Math.max(0, Math.min(28, Math.round(count)));

  return Array.from({ length: safeCount }, (_, idx) => {
    const lane = idx % 5;
    let leftPercent: number;
    if (lane === 0) {
      leftPercent = 4 + ((idx * 5) % 16); // left outer edge (4% - 19%)
    } else if (lane === 1) {
      leftPercent = 80 + ((idx * 5) % 16); // right outer edge (80% - 95%)
    } else if (lane === 2) {
      leftPercent = 18 + ((idx * 7) % 14); // left mid margin (18% - 31%)
    } else if (lane === 3) {
      leftPercent = 68 + ((idx * 7) % 14); // right mid margin (68% - 81%)
    } else {
      leftPercent = 34 + ((idx * 11) % 32); // sparse center drift (34% - 65%)
    }

    // First few hearts appear right away after interaction; remaining stagger gracefully
    const delaySec = idx < 4 ? idx * 0.28 : Number((1.1 + ((idx - 4) * 0.85)).toFixed(2));
    const centerPenalty = lane === 4 ? 0.72 : 1;

    return {
      id: `ambient-heart-${idx + 1}`,
      leftPercent: Math.min(95, Math.max(4, leftPercent)),
      sizePx: 11 + ((idx * 3) % 9), // 11px - 19px
      durationSec: Number((11.5 + (idx % 5) * 1.6).toFixed(2)),
      delaySec,
      swayPx: (idx % 2 === 0 ? 1 : -1) * (12 + (idx % 4) * 5),
      baseOpacity: Number(((0.18 + (idx % 4) * 0.04) * centerPenalty).toFixed(2)),
      rotateDeg: (idx % 2 === 0 ? -1 : 1) * (7 + (idx % 3) * 5),
      filled: idx % 3 !== 1,
      paletteIndex: idx % 4,
    };
  });
}
