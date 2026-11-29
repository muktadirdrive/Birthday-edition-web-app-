export const TOTAL_MAGAZINE_PAGES = 18;
export const TOTAL_MAGAZINE_SHEETS = TOTAL_MAGAZINE_PAGES / 2;

export interface SpreadRange {
  leftPage: number | null;
  rightPage: number | null;
}

/**
 * Computes which page numbers (1-indexed) are visible for a given turned sheet count (0..9).
 * 0 = Front cover only (page 1)
 * 1..8 = Two-page spreads (2-3, 4-5, ..., 16-17)
 * 9 = Back cover only (page 18)
 */
export function getVisibleSpread(turnedSheets: number): SpreadRange {
  const clamped = clampTurnedSheets(turnedSheets);
  if (clamped === 0) {
    return { leftPage: null, rightPage: 1 };
  }
  if (clamped >= TOTAL_MAGAZINE_SHEETS) {
    return { leftPage: TOTAL_MAGAZINE_PAGES, rightPage: null };
  }
  const leftPage = clamped * 2;
  return { leftPage, rightPage: leftPage + 1 };
}

export function clampTurnedSheets(turnedSheets: number): number {
  return Math.max(0, Math.min(TOTAL_MAGAZINE_SHEETS, Math.round(turnedSheets)));
}

export function clampSinglePage(page: number): number {
  return Math.max(1, Math.min(TOTAL_MAGAZINE_PAGES, Math.round(page)));
}

export function getNextTurnedSheets(turnedSheets: number): number {
  return clampTurnedSheets(turnedSheets + 1);
}

export function getPrevTurnedSheets(turnedSheets: number): number {
  return clampTurnedSheets(turnedSheets - 1);
}

export function getSheetForPage(pageNumber: number): number {
  const p = clampSinglePage(pageNumber);
  if (p === 1) return 0;
  if (p === TOTAL_MAGAZINE_PAGES) return TOTAL_MAGAZINE_SHEETS;
  return Math.floor(p / 2);
}

export function formatMagazineIndicator(
  turnedSheets: number,
  singlePageMode: boolean,
  singlePageNumber: number
): string {
  if (singlePageMode) {
    const p = clampSinglePage(singlePageNumber);
    return `${p} / ${TOTAL_MAGAZINE_PAGES}`;
  }
  const spread = getVisibleSpread(turnedSheets);
  if (spread.leftPage !== null && spread.rightPage !== null) {
    return `${spread.leftPage} - ${spread.rightPage} / ${TOTAL_MAGAZINE_PAGES}`;
  }
  if (spread.rightPage !== null) {
    return `${spread.rightPage} / ${TOTAL_MAGAZINE_PAGES}`;
  }
  return `${spread.leftPage ?? TOTAL_MAGAZINE_PAGES} / ${TOTAL_MAGAZINE_PAGES}`;
}

/**
 * Returns horizontal offset percentage to keep the cover and back cover optically centered
 * while keeping open two-page spreads centered across the spine.
 */
export function getBookCenterOffsetPercent(turnedSheets: number): number {
  const clamped = clampTurnedSheets(turnedSheets);
  if (clamped === 0) return -25;
  if (clamped >= TOTAL_MAGAZINE_SHEETS) return 25;
  return 0;
}

export function getSheetZIndex(
  sheetIndex: number,
  turnedSheets: number,
  activeFlipSheet: number | null
): number {
  if (activeFlipSheet === sheetIndex) {
    return TOTAL_MAGAZINE_SHEETS + 20;
  }
  if (sheetIndex < turnedSheets) {
    return sheetIndex + 1;
  }
  return TOTAL_MAGAZINE_SHEETS - sheetIndex + 1;
}

export interface MagazineTocEntry {
  num: string;
  title: string;
  subtitle: string;
  page: number;
}

export const MAGAZINE_TOC_ENTRIES: MagazineTocEntry[] = [
  {
    num: '01',
    title: "Who's That Girl?",
    subtitle: 'Editorial portrait & story',
    page: 4,
  },
  {
    num: '02',
    title: '5 Reasons You Own My Heart',
    subtitle: 'Plus: Meet my birthday princess',
    page: 6,
  },
  {
    num: '03',
    title: 'Favourite Memory Of Us',
    subtitle: 'Soundtrack & captured frames',
    page: 8,
  },
  {
    num: '04',
    title: 'Photo Dump',
    subtitle: 'Four pages of pure scrapbook chaos',
    page: 10,
  },
  {
    num: '05',
    title: 'A Love Letter To You',
    subtitle: 'Filmstrip memories & final note',
    page: 14,
  },
  {
    num: '06',
    title: 'Back Cover',
    subtitle: 'This is our story',
    page: 18,
  },
];
