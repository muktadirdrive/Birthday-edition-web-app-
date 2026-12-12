export interface ScriptedChatItem {
  id: string;
  text: string;
  showReceiptAndHeart?: boolean;
}

/**
 * Opening line before the user's custom sequence.
 * Edit `FIRST_MESSAGES` below to swap in custom opening lines anytime.
 */
export const FIRST_MESSAGES: string[] = [
  'Made this little corner of the world just to celebrate you today ✨',
];

export const CORE_BIRTHDAY_MESSAGES: string[] = [
  'i hope ye dekh ke apke chotu se face pe ek badi si smile to aai hogi,',
  'nahi bhi aai to kal 11 baje se or surprises milna start ho jayengeee,',
  'Afterall m hito hu jiski responsibility h wo smile maintain krna 🫣',
  'Happpyeee birthday Ayshaaaa 🫶',
];

export const AUTO_TYPED_REPLIES: string[] = [
  'Happpyyeee birthday My Girl 💖',
  'Now go enjoy every second of your special day, birthday girl ✨',
  'Love you, Aysha 🎀',
  'Always your Superman❌ Batman❌ Salman ✔️',
];

export function buildInitialChatSequence(): ScriptedChatItem[] {
  const combined = [...FIRST_MESSAGES, ...CORE_BIRTHDAY_MESSAGES];
  return combined.map((text, idx) => ({
    id: `script-${idx + 1}`,
    text,
    showReceiptAndHeart: idx === combined.length - 1,
  }));
}

export function getNextTypingSlice(targetText: string, charCount: number): string {
  const safeCount = Math.max(0, Math.min(targetText.length, Math.round(charCount)));
  return targetText.slice(0, safeCount);
}

export interface FloatingHeartConfig {
  id: string;
  leftPercent: number;
  sizePx: number;
  durationSec: number;
  delaySec: number;
  swayPx: number;
  peakOpacity: number;
  rotateDeg: number;
  color: string;
  filled: boolean;
}

const HEART_COLORS = [
  '#FDA4AF',
  '#F472B6',
  '#FB7185',
  '#FBBF24',
  '#FBCFE8',
] as const;

/**
 * Generates deterministic floating heart parameters distributed across the ChatScene
 * backdrop so hearts float gracefully at 60fps around the iPhone frame.
 */
export function createFloatingHearts(count = 16): FloatingHeartConfig[] {
  const safeCount = Math.max(0, Math.min(32, Math.round(count)));
  return Array.from({ length: safeCount }, (_, idx) => {
    // Spread across left & right ambient zones while keeping subtle presence behind center
    const lane = idx % 4;
    const baseLeft =
      lane === 0
        ? 5 + ((idx * 7) % 22)
        : lane === 1
          ? 72 + ((idx * 9) % 23)
          : lane === 2
            ? 14 + ((idx * 11) % 18)
            : 68 + ((idx * 5) % 24);

    return {
      id: `fh-${idx + 1}`,
      leftPercent: Math.min(95, Math.max(4, baseLeft)),
      sizePx: 14 + ((idx * 5) % 18),
      durationSec: 9 + (idx % 6) * 1.3,
      delaySec: (idx % 5) * 1.15,
      swayPx: (idx % 2 === 0 ? 1 : -1) * (14 + (idx % 4) * 7),
      peakOpacity: Number((0.22 + (idx % 4) * 0.08).toFixed(2)),
      rotateDeg: (idx % 2 === 0 ? -1 : 1) * (8 + (idx % 3) * 6),
      color: HEART_COLORS[idx % HEART_COLORS.length],
      filled: idx % 3 !== 2,
    };
  });
}
