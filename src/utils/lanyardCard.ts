/**
 * Computes physical hanging pendulum tilt angle (in degrees) from horizontal drag displacement.
 * Dragging the bottom card right tilts the top-pivoted badge counter-clockwise (negative deg),
 * mimicking a suspended lanyard badge.
 */
export function computePendulumTilt(
  dragOffsetX: number,
  maxTiltDeg = 16,
  sensitivityPx = 180
): number {
  if (!Number.isFinite(dragOffsetX)) return 0;
  const normalized = Math.max(-1, Math.min(1, dragOffsetX / sensitivityPx));
  return Number((-normalized * maxTiltDeg).toFixed(2));
}

export function getFlipAriaLabel(isFlipped: boolean): string {
  return isFlipped ? 'Show front' : 'Show back';
}
