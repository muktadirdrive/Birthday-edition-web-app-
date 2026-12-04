import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Film,
  RectangleHorizontal,
  Repeat,
  RotateCw,
  ScrollText,
  X,
} from 'lucide-react';
import {
  TOTAL_MAGAZINE_PAGES,
  TOTAL_MAGAZINE_SHEETS,
  clampSinglePage,
  formatMagazineIndicator,
  getBookCenterOffsetPercent,
  getNextTurnedSheets,
  getPrevTurnedSheets,
  getSheetForPage,
  getSheetZIndex,
  getVisibleSpread,
} from '../../utils/magazineBook';
import {
  buildEditorialSpreadGroups,
  computeNextSpreadIndex,
  resolveActiveSpreadFromRatios,
} from '../../utils/editorialObserver';
import { EditorialObserverScope } from '../EditorialReveal';
import { MagazinePageContent } from '../MagazinePages';
import { PhotoFrame } from '../PhotoFrame';

interface MagazineSceneProps {
  onRevealSecret?: () => void;
  onNext: () => void;
}

const ROTATE_ANGLES = [0, -3, 3];

const CONTACT_SHEET_THUMBS = [
  {
    label: '01 · VOGUE Cover',
    src: '/photos/p1.jpg',
    alt: 'Sweety in a pink saree with jasmine flowers on the magazine cover',
    objectPosition: '50% 47%',
    page: 1,
  },
  {
    label: '03 · Visual Index',
    src: '/photos/p2.jpg',
    alt: 'Sweety in a mustard yellow saree holding flowers in evening rain',
    objectPosition: '50% 25%',
    page: 3,
  },
  {
    label: "04 · Who's That Girl",
    src: '/assets/aistudio/801326416_17987870868116111_2767242430005145612_n_055f602c.webp',
    alt: 'Retro crimson saree portrait of Sweety beside a vintage cinema poster',
    objectPosition: '50% 25%',
    page: 4,
  },
  {
    label: '07 · Birthday Princess',
    src: '/assets/aistudio/706437046_122114645288808870_6806523539165364582_n_43411b67.jpg',
    alt: 'Sweety tucking a red hibiscus flower behind her ear outdoors',
    objectPosition: '50% 20%',
    page: 7,
  },
  {
    label: '08 · Our Song',
    src: '/assets/aistudio/864149799_17996215599116111_251950500600360621_n_83a35e4a.webp',
    alt: 'Sweety smiling softly down at a yellow-cheeked cockatiel bird on a desk',
    objectPosition: '50% 42%',
    page: 8,
  },
  {
    label: '10 · Photo Dump',
    src: '/photos/p4.jpg',
    alt: 'Sweety in a crimson dupatta smiling beside a brick garden pond',
    objectPosition: '50% 22%',
    page: 10,
  },
  {
    label: '11 · Blue Skies',
    src: '/assets/aistudio/photo_2026-12-03_10-45-21_9ae17d7e.jpg',
    alt: 'Sweety in navy embroidered dress standing beneath a clear blue sky',
    objectPosition: '50% 38%',
    page: 11,
  },
  {
    label: '15 · 35mm Filmstrip',
    src: '/assets/aistudio/photo_2026-11-08_13-55-27_580c4c3f.jpg',
    alt: 'Muktadir and Sweety smiling side by side indoors',
    objectPosition: '50% 22%',
    page: 15,
  },
];

function CreamDoodleBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden opacity-[0.11]"
    >
      <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern
            id="sweety-cream-doodles"
            width="240"
            height="240"
            patternUnits="userSpaceOnUse"
          >
            {/* Gift box doodle */}
            <g
              transform="translate(26, 26) rotate(-8)"
              fill="none"
              stroke="#111111"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect x="4" y="14" width="28" height="22" rx="2" />
              <rect x="2" y="9" width="32" height="6" rx="1.5" />
              <line x1="18" y1="9" x2="18" y2="36" />
              <path d="M18 9 C13 2, 7 5, 11 9 C13 11, 16 10, 18 9 Z" />
              <path d="M18 9 C23 2, 29 5, 25 9 C23 11, 20 10, 18 9 Z" />
            </g>

            {/* Botanical leaf doodle */}
            <g
              transform="translate(148, 22) rotate(7)"
              fill="none"
              stroke="#111111"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M6 34 C12 18, 24 8, 36 6 C34 20, 22 32, 6 34 Z" />
              <path d="M6 34 C16 24, 24 16, 36 6" />
            </g>

            {/* Bow doodle */}
            <g
              transform="translate(136, 134) rotate(-6)"
              fill="none"
              stroke="#111111"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M18 14 C8 5, 2 14, 9 20 C13 22, 16 18, 18 14 Z" />
              <path d="M18 14 C28 5, 34 14, 27 20 C23 22, 20 18, 18 14 Z" />
              <circle cx="18" cy="14" r="2.6" />
              <path d="M16 16 L11 28 M20 16 L25 28" />
            </g>

            {/* Heart doodle */}
            <g
              transform="translate(36, 144) rotate(10)"
              fill="none"
              stroke="#111111"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M18 30 C10 23, 3 17, 3 10 C3 5, 7 2, 11 2 C14 2, 17 4, 18 7 C19 4, 22 2, 25 2 C29 2, 33 5, 33 10 C33 17, 26 23, 18 30 Z" />
            </g>

            {/* Small sparkles */}
            <path
              d="M96 86 L98 92 L104 94 L98 96 L96 102 L94 96 L88 94 L94 92 Z"
              fill="none"
              stroke="#111111"
              strokeWidth="1.3"
            />
            <path
              d="M206 196 L208 201 L213 203 L208 205 L206 210 L204 205 L199 203 L204 201 Z"
              fill="none"
              stroke="#111111"
              strokeWidth="1.3"
            />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#sweety-cream-doodles)" />
      </svg>
    </div>
  );
}

export function MagazineScene({ onRevealSecret, onNext }: MagazineSceneProps) {
  const [viewMode, setViewMode] = useState<'scroll' | 'book'>('scroll');
  const [turnedSheets, setTurnedSheets] = useState(0);
  const [mobilePage, setMobilePage] = useState(1);
  const [mobileDirection, setMobileDirection] = useState<1 | -1>(1);
  const [isMobileViewport, setIsMobileViewport] = useState(false);

  const [activeScrollSpread, setActiveScrollSpread] = useState(0);
  const [revealedScrollSpreads, setRevealedScrollSpreads] = useState<Record<number, boolean>>({
    0: true,
  });
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const spreadElementRefs = useRef<(HTMLDivElement | null)[]>([]);
  const spreadRatiosRef = useRef<Record<number, number>>({});

  const [activeFlipSheet, setActiveFlipSheet] = useState<number | null>(null);
  const flipTimerRef = useRef<number | null>(null);

  const [autoFlip, setAutoFlip] = useState(false);
  const [rotateIndex, setRotateIndex] = useState(0);
  const [isWideFrame, setIsWideFrame] = useState(false);
  const [isPlayingTrack, setIsPlayingTrack] = useState(false);

  const [showShareModal, setShowShareModal] = useState(false);
  const [copied, setCopied] = useState(false);

  const scrollGroups = buildEditorialSpreadGroups(isMobileViewport);

  useEffect(() => {
    const media = window.matchMedia('(max-width: 767px)');
    const syncViewport = () => setIsMobileViewport(media.matches);
    syncViewport();
    media.addEventListener('change', syncViewport);
    return () => media.removeEventListener('change', syncViewport);
  }, []);

  useEffect(() => {
    if (viewMode !== 'scroll') return;
    const root = scrollContainerRef.current;
    if (!root || typeof IntersectionObserver !== 'function') return;

    spreadRatiosRef.current = {};
    const observer = new IntersectionObserver(
      (entries) => {
        const newlyVisible: number[] = [];
        for (const entry of entries) {
          const idxAttr = entry.target.getAttribute('data-spread-index');
          if (idxAttr === null) continue;
          const idx = Number(idxAttr);
          spreadRatiosRef.current[idx] = entry.isIntersecting
            ? entry.intersectionRatio
            : 0;
          if (entry.isIntersecting) {
            newlyVisible.push(idx);
          }
        }
        if (newlyVisible.length > 0) {
          setRevealedScrollSpreads((prev) => {
            let changed = false;
            const next = { ...prev };
            for (const idx of newlyVisible) {
              if (!next[idx]) {
                next[idx] = true;
                changed = true;
              }
            }
            return changed ? next : prev;
          });
        }
        setActiveScrollSpread((prev) =>
          resolveActiveSpreadFromRatios(spreadRatiosRef.current, prev)
        );
      },
      {
        root,
        threshold: [0.1, 0.25, 0.5, 0.75],
      }
    );

    spreadElementRefs.current.forEach((el) => {
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [viewMode, isMobileViewport]);

  useEffect(() => {
    return () => {
      if (flipTimerRef.current) window.clearTimeout(flipTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!showShareModal) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowShareModal(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showShareModal]);

  const markFlipSheet = (sheetIdx: number) => {
    setActiveFlipSheet(sheetIdx);
    if (flipTimerRef.current) window.clearTimeout(flipTimerRef.current);
    flipTimerRef.current = window.setTimeout(() => {
      setActiveFlipSheet(null);
    }, 880);
  };

  const scrollToSpreadIndex = (spreadIdx: number) => {
    const clamped = Math.max(0, Math.min(scrollGroups.length - 1, spreadIdx));
    setActiveScrollSpread(clamped);
    setRevealedScrollSpreads((prev) => (prev[clamped] ? prev : { ...prev, [clamped]: true }));
    spreadElementRefs.current[clamped]?.scrollIntoView({
      behavior: 'smooth',
      block: 'center',
    });
  };

  const handleNextSpread = () => {
    if (viewMode === 'scroll') {
      scrollToSpreadIndex(
        computeNextSpreadIndex(activeScrollSpread, 1, scrollGroups.length)
      );
      return;
    }
    if (isMobileViewport) {
      if (mobilePage >= TOTAL_MAGAZINE_PAGES) return;
      setMobileDirection(1);
      setMobilePage((p) => clampSinglePage(p + 1));
      return;
    }
    if (turnedSheets >= TOTAL_MAGAZINE_SHEETS) return;
    markFlipSheet(turnedSheets);
    setTurnedSheets((prev) => getNextTurnedSheets(prev));
  };

  const handlePrevSpread = () => {
    if (viewMode === 'scroll') {
      scrollToSpreadIndex(
        computeNextSpreadIndex(activeScrollSpread, -1, scrollGroups.length)
      );
      return;
    }
    if (isMobileViewport) {
      if (mobilePage <= 1) return;
      setMobileDirection(-1);
      setMobilePage((p) => clampSinglePage(p - 1));
      return;
    }
    if (turnedSheets <= 0) return;
    const targetSheet = turnedSheets - 1;
    markFlipSheet(targetSheet);
    setTurnedSheets((prev) => getPrevTurnedSheets(prev));
  };

  const handleJumpToPage = (pageNumber: number) => {
    if (viewMode === 'scroll') {
      const targetSpreadIdx = isMobileViewport
        ? clampSinglePage(pageNumber) - 1
        : getSheetForPage(pageNumber);
      scrollToSpreadIndex(targetSpreadIdx);
      return;
    }
    if (isMobileViewport) {
      setMobileDirection(pageNumber >= mobilePage ? 1 : -1);
      setMobilePage(clampSinglePage(pageNumber));
      return;
    }
    const targetSheets = getSheetForPage(pageNumber);
    if (targetSheets !== turnedSheets) {
      markFlipSheet(Math.min(turnedSheets, targetSheets));
      setTurnedSheets(targetSheets);
    }
  };

  useEffect(() => {
    if (!autoFlip) return;
    const timer = window.setInterval(() => {
      if (viewMode === 'scroll') {
        setActiveScrollSpread((prev) => {
          const next = prev >= scrollGroups.length - 1 ? 0 : prev + 1;
          spreadElementRefs.current[next]?.scrollIntoView({
            behavior: 'smooth',
            block: 'center',
          });
          return next;
        });
        return;
      }
      if (isMobileViewport) {
        setMobileDirection(1);
        setMobilePage((p) => (p >= TOTAL_MAGAZINE_PAGES ? 1 : p + 1));
      } else {
        setTurnedSheets((prev) => {
          const next = prev >= TOTAL_MAGAZINE_SHEETS ? 0 : prev + 1;
          markFlipSheet(prev >= TOTAL_MAGAZINE_SHEETS ? TOTAL_MAGAZINE_SHEETS - 1 : prev);
          return next;
        });
      }
    }, 2400);
    return () => window.clearInterval(timer);
  }, [autoFlip, isMobileViewport, viewMode, scrollGroups.length]);

  const handleCopyShareLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }
  };

  const isAtStart =
    viewMode === 'scroll'
      ? activeScrollSpread <= 0
      : isMobileViewport
        ? mobilePage <= 1
        : turnedSheets <= 0;
  const isAtEnd =
    viewMode === 'scroll'
      ? activeScrollSpread >= scrollGroups.length - 1
      : isMobileViewport
        ? mobilePage >= TOTAL_MAGAZINE_PAGES
        : turnedSheets >= TOTAL_MAGAZINE_SHEETS;

  const indicatorLabel =
    viewMode === 'scroll'
      ? formatMagazineIndicator(
          activeScrollSpread,
          isMobileViewport,
          activeScrollSpread + 1
        )
      : formatMagazineIndicator(turnedSheets, isMobileViewport, mobilePage);
  const deskTiltDeg = ROTATE_ANGLES[rotateIndex];
  const centerOffsetPercent = getBookCenterOffsetPercent(turnedSheets);
  const visibleSpread = getVisibleSpread(turnedSheets);

  return (
    <section
      aria-label="Sweety 3D Magazine"
      className="relative h-[100dvh] w-full flex flex-col justify-between px-4 sm:px-8 pt-16 pb-4 bg-[#F8F2E6] text-[#111111] overflow-hidden select-none"
    >
      <CreamDoodleBackdrop />

      {/* Top Controls Bar: AUTO FLIP, ROTATE, and Next Scene CTA */}
      <div className="relative z-30 max-w-6xl mx-auto w-full flex flex-wrap items-center justify-between gap-2.5 pt-2">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setAutoFlip((prev) => !prev)}
            aria-pressed={autoFlip}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[38px] rounded-full font-mono text-[11px] font-bold tracking-wider border transition-colors whitespace-nowrap ${
              autoFlip
                ? 'bg-[#F59E0B] text-[#111111] border-[#F59E0B] shadow-sm'
                : 'bg-[#FAF9F6]/90 text-[#111111] border-[#111111]/18 hover:border-[#111111]'
            }`}
          >
            <Repeat className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{autoFlip ? 'AUTO FLIP · ON' : 'AUTO FLIP'}</span>
          </button>

          <button
            type="button"
            onClick={() =>
              setViewMode((mode) => (mode === 'scroll' ? 'book' : 'scroll'))
            }
            aria-pressed={viewMode === 'book'}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[38px] rounded-full font-mono text-[11px] font-bold tracking-wider border transition-colors whitespace-nowrap ${
              viewMode === 'book'
                ? 'bg-[#111111] text-[#FAF9F6] border-[#111111]'
                : 'bg-[#FAF9F6]/90 text-[#111111] border-[#111111]/18 hover:border-[#111111]'
            }`}
          >
            {viewMode === 'book' ? (
              <>
                <ScrollText className="w-3.5 h-3.5 text-[#F59E0B]" aria-hidden="true" />
                <span>SCROLL ISSUE</span>
              </>
            ) : (
              <>
                <BookOpen className="w-3.5 h-3.5 text-[#F59E0B]" aria-hidden="true" />
                <span>3D BOOK</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => setRotateIndex((i) => (i + 1) % ROTATE_ANGLES.length)}
            aria-pressed={deskTiltDeg !== 0}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[38px] rounded-full font-mono text-[11px] font-bold tracking-wider border transition-colors whitespace-nowrap ${
              deskTiltDeg !== 0
                ? 'bg-[#111111] text-[#FAF9F6] border-[#111111]'
                : 'bg-[#FAF9F6]/90 text-[#111111] border-[#111111]/18 hover:border-[#111111]'
            }`}
          >
            <RotateCw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>ROTATE</span>
          </button>
        </div>

        <button
          type="button"
          onClick={onNext}
          className="group inline-flex items-center gap-2 px-4 py-2 min-h-[38px] rounded-full bg-[#111111] text-[#FAF9F6] font-grotesk font-medium text-xs sm:text-sm hover:bg-[#F59E0B] hover:text-[#111111] transition-colors whitespace-nowrap shrink-0"
        >
          <span>View Scrapbook Collage</span>
          <ArrowRight
            className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1"
            aria-hidden="true"
          />
        </button>
      </div>

      {/* Centered Magazine Stage (Editorial Scroll OR 3D Flip Book) */}
      {viewMode === 'scroll' ? (
        <div
          ref={scrollContainerRef}
          data-testid="magazine-scroll-stage"
          className="relative z-20 flex-1 min-h-0 w-full max-w-6xl mx-auto overflow-y-auto px-2 sm:px-4 py-4 sm:py-6 scroll-smooth"
        >
          <motion.div
            animate={{ rotate: deskTiltDeg }}
            transition={{ type: 'spring', stiffness: 160, damping: 18 }}
            className={`flex flex-col items-center gap-8 sm:gap-12 pb-6 ${
              isWideFrame
                ? 'rounded-3xl bg-[#161513]/95 p-4 sm:p-8 shadow-2xl border border-[#111111]/20'
                : ''
            }`}
          >
            {scrollGroups.map((group) => {
              const isSingle = group.pages.length === 1;
              const isSpreadActive =
                Boolean(revealedScrollSpreads[group.spreadIndex]) ||
                group.spreadIndex === activeScrollSpread;

              return (
                <div
                  key={`spread-${group.spreadIndex}`}
                  ref={(el) => {
                    spreadElementRefs.current[group.spreadIndex] = el;
                  }}
                  data-spread-index={group.spreadIndex}
                  className={`w-full flex justify-center ${
                    isSingle
                      ? 'max-w-[372px] sm:max-w-[495px]'
                      : 'max-w-[820px] lg:max-w-[1040px]'
                  }`}
                >
                  <EditorialObserverScope
                    scrollRootRef={scrollContainerRef}
                    pageVisible={isSpreadActive}
                  >
                    <div
                      className={`w-full grid ${
                        isSingle ? 'grid-cols-1' : 'grid-cols-2'
                      } rounded-md overflow-hidden border border-[#111111]/18 bg-[#f3e7d3] book-shadow-spread`}
                    >
                      {group.pages.map((pageNum, idx) => (
                        <div
                          key={pageNum}
                          className={`relative w-full overflow-hidden ${
                            isMobileViewport
                              ? 'min-h-[580px] h-auto'
                              : 'aspect-[3/4.08]'
                          } ${
                            !isSingle && idx === 0
                              ? 'border-r border-[#111111]/14'
                              : ''
                          }`}
                        >
                          <MagazinePageContent
                            pageNumber={pageNum}
                            isPlayingTrack={isPlayingTrack}
                            onToggleTrack={() => setIsPlayingTrack((p) => !p)}
                            onJumpToPage={handleJumpToPage}
                          />
                        </div>
                      ))}
                    </div>
                  </EditorialObserverScope>
                </div>
              );
            })}
          </motion.div>
        </div>
      ) : (
      <div
        data-testid="magazine-book-stage"
        className="relative z-20 flex-1 w-full max-w-6xl mx-auto flex items-center justify-center py-2"
      >
        <motion.div
          animate={{ rotate: deskTiltDeg }}
          transition={{ type: 'spring', stiffness: 160, damping: 18 }}
          className={`w-full flex items-center justify-center transition-all duration-500 ${
            isWideFrame
              ? 'max-w-[940px] aspect-[16/9] rounded-3xl bg-[#161513]/95 p-4 sm:p-6 shadow-2xl border border-[#111111]/20'
              : ''
          }`}
        >
          {/* DESKTOP 2-PAGE 3D BOOK */}
          {!isMobileViewport && (
            <div className="w-full flex items-center justify-center overflow-visible">
              <motion.div
                animate={{ x: `${centerOffsetPercent}%` }}
                transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
                className={`relative perspective-2200 ${
                  isWideFrame
                    ? 'w-[min(86vw,840px)] h-[min(calc(100dvh-225px),550px)]'
                    : 'w-[min(92vw,960px)] xl:w-[min(92vw,1040px)] h-[min(calc(100dvh-185px),685px)]'
                }`}
              >
                {/* Desk cast shadow beneath book */}
                <div
                  aria-hidden="true"
                  className={`absolute top-3 bottom-1 rounded-md transition-all duration-700 pointer-events-none book-shadow-spread ${
                    turnedSheets === 0
                      ? 'left-1/2 right-0'
                      : turnedSheets >= TOTAL_MAGAZINE_SHEETS
                      ? 'left-0 right-1/2'
                      : 'left-0 right-0'
                  }`}
                />

                {/* Layered page edges thickness on left/right */}
                {turnedSheets > 0 && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute left-[-4px] top-1.5 bottom-1.5 w-1.5 rounded-l-sm bg-gradient-to-r from-[#D6CEBC] to-[#EDE6D6] border-l border-[#111111]/20"
                  />
                )}
                {turnedSheets < TOTAL_MAGAZINE_SHEETS && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute right-[-4px] top-1.5 bottom-1.5 w-1.5 rounded-r-sm bg-gradient-to-l from-[#D6CEBC] to-[#EDE6D6] border-r border-[#111111]/20"
                  />
                )}

                {/* 9 Physical Double-Sided Leaves (18 pages) */}
                {Array.from({ length: TOTAL_MAGAZINE_SHEETS }).map(
                  (_, sheetIdx) => {
                    const isTurned = sheetIdx < turnedSheets;
                    const isFlipping = activeFlipSheet === sheetIdx;
                    const frontPage = sheetIdx * 2 + 1;
                    const backPage = sheetIdx * 2 + 2;
                    const zIndex = getSheetZIndex(
                      sheetIdx,
                      turnedSheets,
                      activeFlipSheet
                    );
                    const isFrontVisible = visibleSpread.rightPage === frontPage;
                    const isBackVisible = visibleSpread.leftPage === backPage;

                    return (
                      <motion.div
                        key={sheetIdx}
                        style={{ zIndex }}
                        initial={false}
                        animate={{ rotateY: isTurned ? -180 : 0 }}
                        transition={{
                          duration: 0.85,
                          ease: [0.645, 0.045, 0.355, 1],
                        }}
                        className="absolute top-0 left-1/2 w-1/2 h-full origin-left-spine preserve-3d"
                      >
                        {/* FRONT FACE (Odd pages: 1, 3, 5, ..., 17) */}
                        <div
                          onClick={handleNextSpread}
                          className={`group/page absolute inset-0 backface-hidden rounded-r-md overflow-hidden border border-[#111111]/15 bg-[#FAF9F6] ${
                            isFrontVisible ? 'cursor-pointer pointer-events-auto' : 'pointer-events-none'
                          }`}
                        >
                          <EditorialObserverScope pageVisible={isFrontVisible}>
                            <MagazinePageContent
                              pageNumber={frontPage}
                              isPlayingTrack={isPlayingTrack}
                              onToggleTrack={() => setIsPlayingTrack((p) => !p)}
                              onJumpToPage={handleJumpToPage}
                            />
                          </EditorialObserverScope>

                          {/* Spine Gutter Shading */}
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-y-0 left-0 w-7 bg-gradient-to-r from-[#111111]/10 via-[#111111]/03 to-transparent"
                          />

                          {/* Realistic Page Curl Highlight + Shadow during turn */}
                          <div
                            aria-hidden="true"
                            className={`pointer-events-none absolute inset-0 transition-opacity duration-300 ${
                              isFlipping ? 'opacity-100' : 'opacity-0'
                            }`}
                            style={{
                              background:
                                'linear-gradient(90deg, rgba(17,17,17,0.18) 0%, rgba(255,255,255,0.28) 38%, rgba(17,17,17,0.22) 72%, rgba(17,17,17,0.38) 100%)',
                            }}
                          />

                          {/* Subtle corner peel cue on hover */}
                          {!isAtEnd && (
                            <div
                              aria-hidden="true"
                              className="pointer-events-none absolute bottom-0 right-0 w-9 h-9 opacity-0 group-hover/page:opacity-100 transition-opacity duration-200"
                              style={{
                                background:
                                  'linear-gradient(315deg, rgba(17,17,17,0.22) 0%, rgba(250,249,246,0.92) 48%, transparent 50%)',
                              }}
                            />
                          )}
                        </div>

                        {/* BACK FACE (Even pages: 2, 4, 6, ..., 18) */}
                        <div
                          onClick={handlePrevSpread}
                          className={`group/page absolute inset-0 backface-hidden rotate-y-180 rounded-l-md overflow-hidden border border-[#111111]/15 bg-[#FAF9F6] ${
                            isBackVisible ? 'cursor-pointer pointer-events-auto' : 'pointer-events-none'
                          }`}
                        >
                          <EditorialObserverScope pageVisible={isBackVisible}>
                            <MagazinePageContent
                              pageNumber={backPage}
                              isPlayingTrack={isPlayingTrack}
                              onToggleTrack={() => setIsPlayingTrack((p) => !p)}
                              onJumpToPage={handleJumpToPage}
                            />
                          </EditorialObserverScope>

                          {/* Spine Gutter Shading (Mirrored on right edge of left page) */}
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-y-0 right-0 w-7 bg-gradient-to-l from-[#111111]/10 via-[#111111]/03 to-transparent"
                          />

                          {/* Realistic Curl Highlight during turn */}
                          <div
                            aria-hidden="true"
                            className={`pointer-events-none absolute inset-0 transition-opacity duration-300 ${
                              isFlipping ? 'opacity-100' : 'opacity-0'
                            }`}
                            style={{
                              background:
                                'linear-gradient(270deg, rgba(17,17,17,0.18) 0%, rgba(255,255,255,0.26) 40%, rgba(17,17,17,0.22) 76%, rgba(17,17,17,0.35) 100%)',
                            }}
                          />

                          {/* Subtle corner peel cue on hover */}
                          {!isAtStart && (
                            <div
                              aria-hidden="true"
                              className="pointer-events-none absolute bottom-0 left-0 w-9 h-9 opacity-0 group-hover/page:opacity-100 transition-opacity duration-200"
                              style={{
                                background:
                                  'linear-gradient(45deg, rgba(17,17,17,0.22) 0%, rgba(250,249,246,0.92) 48%, transparent 50%)',
                              }}
                            />
                          )}
                        </div>
                      </motion.div>
                    );
                  }
                )}
              </motion.div>
            </div>
          )}

          {/* MOBILE SINGLE-PAGE 3D CURL FLIP */}
          {isMobileViewport && (
            <div className="w-full max-w-[370px] perspective-2200 mx-auto">
              <AnimatePresence mode="wait" custom={mobileDirection}>
                <motion.div
                  key={mobilePage}
                  custom={mobileDirection}
                  variants={{
                    enter: (dir: 1 | -1) => ({
                      rotateY: dir === 1 ? 65 : -65,
                      opacity: 0.4,
                      scale: 0.96,
                    }),
                    center: {
                      rotateY: 0,
                      opacity: 1,
                      scale: 1,
                    },
                    exit: (dir: 1 | -1) => ({
                      rotateY: dir === 1 ? -65 : 65,
                      opacity: 0.35,
                      scale: 0.96,
                    }),
                  }}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
                  style={{
                    transformOrigin:
                      mobileDirection === 1 ? 'left center' : 'right center',
                  }}
                  onClick={handleNextSpread}
                  className="relative w-full h-[min(calc(100dvh-185px),625px)] rounded-md overflow-hidden border border-[#111111]/18 bg-[#f3e7d3] book-shadow-spread"
                >
                  <EditorialObserverScope pageVisible>
                    <MagazinePageContent
                      pageNumber={mobilePage}
                      isPlayingTrack={isPlayingTrack}
                      onToggleTrack={() => setIsPlayingTrack((p) => !p)}
                      onJumpToPage={handleJumpToPage}
                    />
                  </EditorialObserverScope>
                </motion.div>
              </AnimatePresence>
            </div>
          )}
        </motion.div>
      </div>
      )}

      {/* Bottom Pill Control Bar */}
      <div className="relative z-30 w-full flex justify-center pt-1">
        <div
          role="toolbar"
          aria-label="Magazine controls"
          className="inline-flex flex-wrap items-center justify-center gap-1 sm:gap-1.5 rounded-2xl sm:rounded-full bg-[#FAF9F6]/95 border border-[#111111]/18 shadow-lg px-2.5 py-1.5 max-w-full"
        >
          <button
            type="button"
            onClick={handlePrevSpread}
            disabled={isAtStart}
            className="inline-flex items-center gap-1 px-3 py-2 min-h-[38px] rounded-full font-mono text-[11px] font-bold tracking-wider text-[#111111] hover:bg-[#111111] hover:text-[#FAF9F6] disabled:opacity-35 disabled:pointer-events-none transition-colors whitespace-nowrap"
          >
            <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>PREV</span>
          </button>

          <button
            type="button"
            onClick={() => onRevealSecret?.()}
            aria-live="polite"
            aria-label={`Magazine page ${indicatorLabel} — tap for a hidden editor note`}
            data-testid="magazine-page-indicator"
            className="px-3 py-1.5 rounded-full bg-[#F2ECE0] font-mono text-[11px] font-bold tracking-wider text-[#111111] hover:bg-[#F59E0B]/30 transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F59E0B]"
          >
            {indicatorLabel}
          </button>

          <button
            type="button"
            onClick={handleNextSpread}
            disabled={isAtEnd}
            className="inline-flex items-center gap-1 px-3 py-2 min-h-[38px] rounded-full font-mono text-[11px] font-bold tracking-wider text-[#111111] hover:bg-[#111111] hover:text-[#FAF9F6] disabled:opacity-35 disabled:pointer-events-none transition-colors whitespace-nowrap"
          >
            <span>NEXT</span>
            <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>

          <span
            aria-hidden="true"
            className="hidden sm:inline-block w-px h-5 bg-[#111111]/15 mx-0.5"
          />

          <button
            type="button"
            onClick={() => setShowShareModal(true)}
            className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[38px] rounded-full font-mono text-[11px] font-bold tracking-wider text-[#111111] hover:bg-[#F59E0B] transition-colors whitespace-nowrap"
          >
            <Film className="w-3.5 h-3.5" aria-hidden="true" />
            <span>FILM & SHARE</span>
          </button>

          <button
            type="button"
            onClick={() => setIsWideFrame((w) => !w)}
            aria-pressed={isWideFrame}
            className={`inline-flex items-center gap-1.5 px-3 py-2 min-h-[38px] rounded-full font-mono text-[11px] font-bold tracking-wider transition-colors whitespace-nowrap ${
              isWideFrame
                ? 'bg-[#F59E0B] text-[#111111]'
                : 'text-[#111111] hover:bg-[#111111] hover:text-[#FAF9F6]'
            }`}
          >
            <RectangleHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
            <span>16:9</span>
          </button>
        </div>
      </div>

      {/* Film & Share Editorial Archive Modal */}
      <AnimatePresence>
        {showShareModal && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Magazine Film Contact Sheet and Share"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setShowShareModal(false)}
            className="fixed inset-0 z-50 bg-[#111111]/85 backdrop-blur-sm flex items-center justify-center p-4 sm:p-8"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-3xl bg-[#111111] text-[#FAF9F6] border border-[#FAF9F6]/20 rounded-2xl overflow-hidden shadow-2xl"
            >
              <div className="px-5 py-4 border-b border-[#FAF9F6]/15 flex items-center justify-between gap-4">
                <div>
                  <p className="font-mono text-xs tracking-widest text-[#F59E0B] uppercase">
                    VOGUE · 18-Page Birthday Contact Sheet
                  </p>
                  <p className="font-serif italic text-xl sm:text-2xl text-[#FAF9F6]">
                    Jump to any chapter or share this issue
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowShareModal(false)}
                  aria-label="Close magazine contact sheet"
                  className="w-9 h-9 rounded-lg bg-[#FAF9F6]/10 text-[#FAF9F6] flex items-center justify-center hover:bg-[#F59E0B] hover:text-[#111111] transition-colors"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              <div className="p-5 grid grid-cols-2 sm:grid-cols-4 gap-3 bg-[#090909]">
                {CONTACT_SHEET_THUMBS.map((item) => (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => {
                      handleJumpToPage(item.page);
                      setShowShareModal(false);
                    }}
                    className="group text-left bg-[#FAF9F6] p-1.5 rounded-xs text-[#111111] hover:ring-2 hover:ring-[#F59E0B] transition-all"
                  >
                    <PhotoFrame
                      src={item.src}
                      alt={item.alt}
                      loading="lazy"
                      sizes="(max-width: 640px) 42vw, 160px"
                      objectPosition={item.objectPosition}
                      className="aspect-[4/3] w-full"
                      imgClassName="sepia-[0.14] contrast-[1.06] group-hover:scale-105 transition-transform duration-300"
                      label={item.label}
                    />
                    <p className="font-mono text-[10px] font-bold text-[#111111] mt-1.5 truncate">
                      {item.label}
                    </p>
                  </button>
                ))}
              </div>

              <div className="px-5 py-4 border-t border-[#FAF9F6]/15 flex flex-wrap items-center justify-between gap-3">
                <span className="font-mono text-xs text-[#D9D3C5]">
                  Click any frame above to flip straight to that page
                </span>

                <button
                  type="button"
                  onClick={handleCopyShareLink}
                  className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] rounded-xl bg-[#F59E0B] text-[#111111] font-mono text-xs font-bold hover:bg-[#FAF9F6] transition-colors"
                >
                  {copied ? (
                    <>
                      <Check className="w-4 h-4" aria-hidden="true" />
                      <span>LINK COPIED</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" aria-hidden="true" />
                      <span>COPY SHARE LINK</span>
                    </>
                  )}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
