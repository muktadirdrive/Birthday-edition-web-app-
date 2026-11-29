import confetti, { type Options as ConfettiOptions } from 'canvas-confetti';

export const WISH_CONFETTI_COLORS: string[] = [
  '#F59E0B',
  '#D97706',
  '#FBBF24',
  '#FB7185',
  '#FAF9F6',
];

export function normalizeWishText(raw: string): string {
  return raw.replace(/\s+/g, ' ').trim();
}

export function canSubmitWish(raw: string): boolean {
  return normalizeWishText(raw).length > 0;
}

export function buildWishConfettiBursts(
  prefersReducedMotion = false
): ConfettiOptions[] {
  if (prefersReducedMotion) return [];

  return [
    {
      particleCount: 55,
      angle: 60,
      spread: 62,
      startVelocity: 42,
      origin: { x: 0.18, y: 0.72 },
      colors: WISH_CONFETTI_COLORS,
      ticks: 210,
      scalar: 0.95,
      disableForReducedMotion: true,
    },
    {
      particleCount: 55,
      angle: 120,
      spread: 62,
      startVelocity: 42,
      origin: { x: 0.82, y: 0.72 },
      colors: WISH_CONFETTI_COLORS,
      ticks: 210,
      scalar: 0.95,
      disableForReducedMotion: true,
    },
    {
      particleCount: 40,
      angle: 90,
      spread: 85,
      startVelocity: 34,
      origin: { x: 0.5, y: 0.66 },
      colors: WISH_CONFETTI_COLORS,
      ticks: 190,
      scalar: 1.05,
      disableForReducedMotion: true,
    },
  ];
}

export function triggerWishConfetti(
  prefersReducedMotion = false,
  confettiRunner: (options: ConfettiOptions) => unknown = confetti
): number {
  const bursts = buildWishConfettiBursts(prefersReducedMotion);
  bursts.forEach((burst) => {
    confettiRunner(burst);
  });
  return bursts.length;
}
