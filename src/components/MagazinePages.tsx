import { Heart, Pause, Play, Sparkles } from 'lucide-react';
import { EditorialReveal } from './EditorialReveal';
import { PhotoFrame } from './PhotoFrame';
import { MAGAZINE_TOC_ENTRIES } from '../utils/magazineBook';

interface MagazinePageProps {
  pageNumber: number;
  isPlayingTrack: boolean;
  onToggleTrack: () => void;
  onJumpToPage: (page: number) => void;
}

function EditorialBarcode({ dark = false }: { dark?: boolean }) {
  const stroke = dark ? '#FAF9F6' : '#111111';
  const bars = [
    { x: 0, w: 2 },
    { x: 4, w: 1 },
    { x: 7, w: 3 },
    { x: 12, w: 1.5 },
    { x: 15, w: 2.5 },
    { x: 20, w: 1 },
    { x: 23, w: 2 },
    { x: 27, w: 3.5 },
    { x: 32, w: 1 },
    { x: 35, w: 2 },
    { x: 39, w: 1.5 },
    { x: 43, w: 3 },
    { x: 48, w: 1 },
    { x: 51, w: 2.5 },
    { x: 56, w: 1.5 },
    { x: 60, w: 2 },
  ];

  return (
    <div className="inline-flex flex-col items-start select-none" aria-hidden="true">
      <svg viewBox="0 0 64 24" className="w-16 h-6">
        {bars.map((bar, idx) => (
          <rect
            key={idx}
            x={bar.x}
            y={0}
            width={bar.w}
            height={22}
            fill={stroke}
          />
        ))}
      </svg>
      <span
        className={`font-mono text-[8px] tracking-[0.18em] leading-none mt-0.5 ${
          dark ? 'text-[#FAF9F6]/75' : 'text-[#111111]/75'
        }`}
      >
        9 772026 014018
      </span>
    </div>
  );
}

function PageFolio({ pageNumber, light = false }: { pageNumber: number; light?: boolean }) {
  const isLeft = pageNumber % 2 === 0;
  return (
    <div
      className={`w-full mt-auto pt-2 flex items-center justify-between font-mono text-[9px] tracking-[0.18em] uppercase ${
        light ? 'text-[#FAF9F6]/65' : 'text-[#111111]/45'
      }`}
    >
      <span>{isLeft ? String(pageNumber).padStart(2, '0') : 'THE SWEETY ISSUE'}</span>
      <span>{isLeft ? 'BIRTHDAY EDITION' : String(pageNumber).padStart(2, '0')}</span>
    </div>
  );
}

export function MagazinePageContent({
  pageNumber,
  isPlayingTrack,
  onToggleTrack,
  onJumpToPage,
}: MagazinePageProps) {
  switch (pageNumber) {
    /* PAGE 1: COVER */
    case 1:
      return (
        <div className="relative w-full h-full overflow-hidden bg-[#111111] text-[#FAF9F6] flex flex-col justify-between">
          <div className="absolute inset-0">
            <PhotoFrame
              src="/photos/p1.jpg"
              alt="Sweety birthday Vogue cover portrait"
              className="w-full h-full"
              imgClassName="object-cover object-center scale-[1.02]"
              label="Sweety Cover"
            />
          </div>
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-b from-[#111111]/55 via-[#111111]/5 to-[#111111]/75"
          />

          <EditorialReveal variant="text" delayMs={50} className="relative z-10 px-5 pt-4 text-center">
            <p className="font-mono text-[9px] sm:text-[10px] tracking-[0.28em] text-[#F59E0B] font-bold uppercase mb-1 drop-shadow-xs">
              BIRTHDAY SPECIAL EDITION
            </p>
            <h2 className="font-serif font-bold text-5xl sm:text-6xl leading-[0.86] tracking-[0.08em] text-[#FAF9F6] drop-shadow-md">
              VOGUE
            </h2>
          </EditorialReveal>

          <EditorialReveal variant="text" delayMs={130} className="relative z-10 px-4 pb-4 flex items-end justify-between gap-3">
            <div className="bg-[#FAF9F6] text-[#111111] p-1.5 rounded-[2px] shadow-sm shrink-0">
              <EditorialBarcode />
            </div>
            <div className="text-right max-w-[68%]">
              <p className="font-serif italic text-[11px] sm:text-xs text-[#F59E0B]">
                Collector’s Print
              </p>
              <p className="font-grotesk font-bold text-[10px] sm:text-xs leading-snug tracking-[0.06em] uppercase text-[#FAF9F6]">
                FEATURING THE GIRL WHO OWNS MY HEART — SWEETY
              </p>
            </div>
          </EditorialReveal>
        </div>
      );

    /* PAGE 2: TABLE OF CONTENTS */
    case 2:
      return (
        <div className="w-full h-full bg-[#FAF6EC] text-[#111111] p-5 sm:p-6 flex flex-col">
          <EditorialReveal variant="text" delayMs={40} className="border-b border-[#111111]/20 pb-3 mb-3">
            <p className="font-mono text-[9px] tracking-[0.24em] text-[#F59E0B] uppercase">
              INSIDE THIS ISSUE
            </p>
            <h3 className="font-serif font-bold text-2xl sm:text-3xl tracking-tight text-[#111111]">
              TABLE OF CONTENTS
            </h3>
          </EditorialReveal>

          <EditorialReveal variant="text" delayMs={110} className="flex-1 flex flex-col justify-center divide-y divide-[#111111]/10">
            {MAGAZINE_TOC_ENTRIES.map((entry) => (
              <button
                key={entry.num}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onJumpToPage(entry.page);
                }}
                className="group py-2 text-left flex items-baseline justify-between gap-2 hover:bg-[#F59E0B]/10 px-1.5 -mx-1.5 rounded-sm transition-colors"
              >
                <div className="min-w-0">
                  <div className="flex items-baseline gap-2">
                    <span className="font-mono text-[10px] font-bold text-[#F59E0B]">
                      {entry.num}
                    </span>
                    <span className="font-serif font-semibold text-xs sm:text-sm text-[#111111] group-hover:underline truncate">
                      {entry.title}
                    </span>
                  </div>
                  <p className="font-grotesk text-[10px] text-[#111111]/60 pl-6 truncate">
                    {entry.subtitle}
                  </p>
                </div>
                <span className="font-mono text-[10px] text-[#111111]/65 shrink-0">
                  p.{String(entry.page).padStart(2, '0')}
                </span>
              </button>
            ))}
          </EditorialReveal>

          <PageFolio pageNumber={2} />
        </div>
      );

    /* PAGE 3: TOC PHOTO GRID */
    case 3:
      return (
        <div className="w-full h-full bg-[#FAF6EC] text-[#111111] p-5 sm:p-6 flex flex-col">
          <EditorialReveal variant="text" delayMs={40} className="flex items-baseline justify-between border-b border-[#111111]/15 pb-2 mb-3">
            <span className="font-serif italic text-sm text-[#111111]/80">
              Visual Index
            </span>
            <span className="font-mono text-[9px] tracking-[0.2em] text-[#111111]/55">
              VOL. 20 · ARCHIVE
            </span>
          </EditorialReveal>

          <div className="grid grid-cols-2 grid-rows-2 gap-2.5 flex-1 min-h-0">
            {[
              { src: '/photos/p2.jpg', cap: '01 · Soft Glow' },
              { src: '/photos/p3.jpg', cap: '02 · Golden Smile' },
              { src: '/photos/p4.jpg', cap: '03 · Little Princess' },
              { src: '/photos/p5.jpg', cap: '04 · Endless Joy' },
            ].map((item, idx) => (
              <EditorialReveal
                key={item.cap}
                variant="photo"
                delayMs={60 + idx * 55}
                className="flex flex-col min-h-0 overflow-hidden h-full"
              >
                <div className="flex-1 min-h-0 rounded-[2px] overflow-hidden border border-[#111111]/12 bg-[#D9D3C5]">
                  <PhotoFrame
                    src={item.src}
                    alt={item.cap}
                    className="w-full h-full"
                    label={item.cap}
                  />
                </div>
                <span className="font-mono text-[9px] text-[#111111]/65 mt-1 truncate shrink-0">
                  {item.cap}
                </span>
              </EditorialReveal>
            ))}
          </div>

          <PageFolio pageNumber={3} />
        </div>
      );

    /* PAGE 4: WHO'S THAT GIRL? (LEFT) */
    case 4:
      return (
        <div className="w-full h-full bg-[#FAF9F6] text-[#111111] p-5 sm:p-6 flex flex-col">
          <EditorialReveal variant="text" delayMs={40}>
            <p className="font-mono text-[9px] tracking-[0.22em] text-[#F59E0B] uppercase font-bold">
              COVER FEATURE
            </p>
            <h3 className="font-serif font-bold text-2xl sm:text-3xl leading-[1.02] tracking-tight mt-1 mb-3">
              WHO’S THAT GIRL?
            </h3>
          </EditorialReveal>

          <EditorialReveal
            variant="photo"
            delayMs={90}
            className="h-44 sm:h-48 w-full rounded-[2px] overflow-hidden border border-[#111111]/15 mb-3 shrink-0"
          >
            <PhotoFrame
              src="/photos/p2.jpg"
              alt="Sweety editorial spotlight portrait"
              className="w-full h-full"
              label="Spotlight"
            />
          </EditorialReveal>

          <EditorialReveal variant="text" delayMs={150}>
            <p className="font-serif text-[11px] sm:text-xs leading-relaxed text-[#111111]/85">
              <span className="float-left font-serif font-bold text-3xl leading-[0.82] pr-2 pt-1 text-[#F59E0B]">
                S
              </span>
              he walks into a quiet room and the whole atmosphere changes without her even trying. Sweety carries warmth in the smallest gestures—the way her eyes light up mid-story and the kindness she hands out effortlessly.
            </p>
          </EditorialReveal>

          <PageFolio pageNumber={4} />
        </div>
      );

    /* PAGE 5: WHO'S THAT GIRL? (RIGHT) */
    case 5:
      return (
        <div className="w-full h-full bg-[#FAF9F6] text-[#111111] p-5 sm:p-6 flex flex-col justify-between">
          <div className="flex-1 min-h-0 flex flex-col gap-3">
            <EditorialReveal
              variant="photo"
              delayMs={60}
              className="flex-1 min-h-0 rounded-[2px] overflow-hidden border border-[#111111]/15"
            >
              <PhotoFrame
                src="/photos/p3.jpg"
                alt="Editorial portrait of Sweety"
                className="w-full h-full"
                label="Editorial Feature"
              />
            </EditorialReveal>

            <EditorialReveal variant="text" delayMs={120}>
              <blockquote className="font-serif italic text-sm sm:text-base leading-snug text-[#111111] border-t border-b border-[#111111]/15 py-2.5 text-center">
                “Effortless grace, wild laughter, and a heart that makes every ordinary day unforgettable.”
              </blockquote>
            </EditorialReveal>

            <EditorialReveal variant="text" delayMs={170} className="grid grid-cols-2 gap-3 font-grotesk text-[10px] text-[#111111]/75">
              <div>
                <p className="font-mono text-[8px] uppercase tracking-wider text-[#F59E0B] font-bold">
                  SIGNATURE VIBE
                </p>
                <p>Warmth, humor & quiet magic</p>
              </div>
              <div>
                <p className="font-mono text-[8px] uppercase tracking-wider text-[#F59E0B] font-bold">
                  CHAPTER 20 WISH
                </p>
                <p>Every dream catching up to her</p>
              </div>
            </EditorialReveal>
          </div>

          <PageFolio pageNumber={5} />
        </div>
      );

    /* PAGE 6: 5 REASONS YOU OWN MY HEART */
    case 6:
      return (
        <div className="w-full h-full bg-[#FAF6EC] text-[#111111] p-5 sm:p-6 flex flex-col">
          <EditorialReveal variant="text" delayMs={40}>
            <p className="font-mono text-[9px] tracking-[0.2em] text-[#F59E0B] font-bold uppercase">
              LOVE NOTES
            </p>
            <h3 className="font-serif font-bold text-xl sm:text-2xl leading-tight mt-0.5 mb-3">
              5 reasons you own my heart…
            </h3>
          </EditorialReveal>

          <ol className="flex-1 flex flex-col justify-center space-y-2.5">
            {[
              'Your laugh turns even the slowest days into my favourite memory.',
              'You notice the tiny details nobody else pauses long enough to see.',
              'Being beside you feels calm, exciting, and safe all at once.',
              'Your kindness comes naturally, without ever asking for applause.',
              'Simply put: life got infinitely brighter the day you arrived.',
            ].map((reason, idx) => (
              <li key={idx}>
                <EditorialReveal
                  variant="text"
                  delayMs={75 + idx * 45}
                  className="flex items-start gap-2.5"
                >
                  <span className="font-serif italic font-bold text-base text-[#F59E0B] leading-none pt-0.5 shrink-0">
                    0{idx + 1}
                  </span>
                  <p className="font-grotesk text-[11px] sm:text-xs leading-snug text-[#111111]/85">
                    {reason}
                  </p>
                </EditorialReveal>
              </li>
            ))}
          </ol>

          <PageFolio pageNumber={6} />
        </div>
      );

    /* PAGE 7: POLAROID "Meet my birthday princess" */
    case 7:
      return (
        <div className="w-full h-full bg-[#F2ECE0] text-[#111111] p-5 sm:p-6 flex flex-col items-center justify-between">
          <EditorialReveal variant="text" delayMs={40} className="w-full flex items-center justify-between">
            <span className="font-mono text-[9px] tracking-[0.2em] text-[#111111]/55 uppercase">
              SPECIAL SNAPSHOT
            </span>
            <Sparkles className="w-4 h-4 text-[#F59E0B]" aria-hidden="true" />
          </EditorialReveal>

          <EditorialReveal
            variant="photo"
            delayMs={100}
            className="w-full flex justify-center"
          >
            <div className="relative bg-[#FAF9F6] p-2.5 pb-4 rounded-[2px] border border-[#111111]/15 shadow-md -rotate-2 w-[82%] max-w-[230px]">
              <div
                aria-hidden="true"
                className="absolute -top-2.5 left-1/2 -translate-x-1/2 w-14 h-4 bg-[#F59E0B]/40 rotate-1"
              />
              <div className="aspect-square w-full overflow-hidden bg-[#D9D3C5]">
                <PhotoFrame
                  src="/photos/p4.jpg"
                  alt="Meet my birthday princess"
                  className="w-full h-full"
                  label="Birthday Princess"
                />
              </div>
              <p className="font-script text-xl sm:text-2xl text-[#111111] text-center mt-2 leading-none">
                Meet my birthday princess
              </p>
            </div>
          </EditorialReveal>

          <PageFolio pageNumber={7} />
        </div>
      );

    /* PAGE 8: FAVOURITE MEMORY OF US + DRIPPING MUSIC PLAYER */
    case 8:
      return (
        <div className="w-full h-full bg-[#FAF9F6] text-[#111111] p-5 sm:p-6 flex flex-col justify-between">
          <EditorialReveal variant="text" delayMs={40}>
            <p className="font-mono text-[9px] tracking-[0.2em] text-[#F59E0B] font-bold uppercase">
              SOUNDTRACK
            </p>
            <h3 className="font-serif font-bold text-xl sm:text-2xl leading-tight mt-0.5">
              Favourite Memory Of Us
            </h3>
            <p className="font-grotesk text-[11px] text-[#111111]/75 mt-1.5 leading-relaxed">
              The music playing softly, city lights blurring past the window, and neither of us wanting the night to end.
            </p>
          </EditorialReveal>

          {/* Dripping-style Music Player Mockup */}
          <div className="relative my-2">
            <div className="bg-[#111111] text-[#FAF9F6] rounded-t-2xl rounded-b-lg p-3.5 shadow-md relative z-10">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-lg overflow-hidden border border-[#FAF9F6]/20 shrink-0">
                  <PhotoFrame
                    src="/photos/p5.jpg"
                    alt="Sweety Song track cover"
                    className="w-full h-full"
                    label="Track Art"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-mono text-[8px] tracking-[0.2em] text-[#F59E0B] uppercase">
                    OUR SONG · ON REPEAT
                  </p>
                  <p className="font-serif font-semibold text-sm truncate">
                    Sweety Song
                  </p>
                  <p className="font-grotesk text-[10px] text-[#D9D3C5] truncate">
                    Midnight Drive Mix
                  </p>
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleTrack();
                  }}
                  aria-label={isPlayingTrack ? 'Pause Sweety Song' : 'Play Sweety Song'}
                  className="w-9 h-9 rounded-full bg-[#F59E0B] text-[#111111] flex items-center justify-center hover:bg-[#FAF9F6] transition-colors shrink-0"
                >
                  {isPlayingTrack ? (
                    <Pause className="w-4 h-4 fill-current" aria-hidden="true" />
                  ) : (
                    <Play className="w-4 h-4 fill-current ml-0.5" aria-hidden="true" />
                  )}
                </button>
              </div>

              <div className="mt-3">
                <div className="h-1.5 w-full rounded-full bg-[#FAF9F6]/15 overflow-hidden">
                  <div
                    className={`h-full rounded-full bg-[#F59E0B] transition-all duration-700 ${
                      isPlayingTrack ? 'w-[76%]' : 'w-[42%]'
                    }`}
                  />
                </div>
                <div className="flex justify-between font-mono text-[9px] text-[#FAF9F6]/55 mt-1">
                  <span>{isPlayingTrack ? '02:14' : '01:28'}</span>
                  <span>03:18</span>
                </div>
              </div>
            </div>

            {/* Melting / Dripping bottom SVG edge */}
            <svg
              viewBox="0 0 260 28"
              preserveAspectRatio="none"
              aria-hidden="true"
              className="w-full h-6 -mt-1 text-[#111111] block"
            >
              <path
                d="M0,0 L260,0 L260,6 C248,6 244,20 236,20 C228,20 226,5 216,5 C204,5 202,25 191,25 C180,25 178,6 165,6 C153,6 150,17 139,17 C128,17 125,4 112,4 C99,4 96,24 84,24 C72,24 70,6 57,6 C44,6 42,19 30,19 C18,19 15,6 0,6 Z"
                fill="currentColor"
              />
            </svg>
          </div>

          <PageFolio pageNumber={8} />
        </div>
      );

    /* PAGE 9: FAVOURITE MEMORY PHOTO GRID WITH CAPTIONS */
    case 9:
      return (
        <div className="w-full h-full bg-[#FAF9F6] text-[#111111] p-5 sm:p-6 flex flex-col overflow-hidden">
          <EditorialReveal variant="text" delayMs={40} className="shrink-0">
            <p className="font-serif italic text-sm text-[#111111]/75 mb-2.5">
              Frames I never want to lose
            </p>
          </EditorialReveal>
          <div className="grid grid-cols-2 grid-rows-2 gap-2.5 flex-1 min-h-0">
            {[
              { src: '/photos/p6.jpg', caption: 'Golden hour smiles' },
              { src: '/photos/p7.jpg', caption: 'Coffee & nonstop talk' },
              { src: '/photos/p8.jpg', caption: 'Your happiest wink' },
              { src: '/photos/p9.jpg', caption: 'Our favourite evening' },
            ].map((item, idx) => (
              <EditorialReveal
                key={item.caption}
                variant="photo"
                delayMs={60 + idx * 50}
                className="bg-[#FAF6EC] p-1.5 rounded-[2px] border border-[#111111]/12 flex flex-col min-h-0 overflow-hidden h-full"
              >
                <div className="flex-1 min-h-0 overflow-hidden bg-[#D9D3C5]">
                  <PhotoFrame
                    src={item.src}
                    alt={item.caption}
                    className="w-full h-full"
                    label={item.caption}
                  />
                </div>
                <p className="font-script text-sm text-center text-[#111111] mt-1 truncate shrink-0">
                  {item.caption}
                </p>
              </EditorialReveal>
            ))}
          </div>

          <PageFolio pageNumber={9} />
        </div>
      );

    /* PAGES 10-13: PHOTO DUMP COLLAGE */
    case 10:
      return (
        <div className="w-full h-full bg-[#F4EFE2] text-[#111111] p-5 flex flex-col justify-between">
          <EditorialReveal variant="text" delayMs={40}>
            <p className="font-mono text-[9px] tracking-[0.22em] text-[#F59E0B] font-bold uppercase">
              SCRAPBOOK · PART I
            </p>
            <h3 className="font-display font-extrabold text-2xl tracking-tight">
              PHOTO DUMP
            </h3>
          </EditorialReveal>

          <div className="relative flex-1 my-2 flex flex-col items-center justify-center gap-2">
            <EditorialReveal variant="photo" delayMs={95} className="w-full flex justify-center">
              <div className="bg-[#FAF9F6] p-2 pb-3 border border-[#111111]/15 shadow-md -rotate-3 w-[78%]">
                <div className="aspect-[4/3] overflow-hidden">
                  <PhotoFrame src="/photos/p10.jpg" alt="Photo dump smile" className="w-full h-full" label="Dump 1" />
                </div>
                <p className="font-script text-base text-center mt-1">Caught mid-laugh ♡</p>
              </div>
            </EditorialReveal>
            <EditorialReveal variant="text" delayMs={150}>
              <p className="font-script text-lg text-[#111111]/80 rotate-2">
                “zero bad angles, ever.”
              </p>
            </EditorialReveal>
          </div>

          <PageFolio pageNumber={10} />
        </div>
      );

    case 11:
      return (
        <div className="w-full h-full bg-[#F4EFE2] text-[#111111] p-5 flex flex-col justify-between">
          <div className="grid grid-cols-2 gap-3 flex-1 items-center">
            <EditorialReveal variant="photo" delayMs={60}>
              <div className="bg-[#FAF9F6] p-1.5 pb-3 border border-[#111111]/15 shadow-sm rotate-2">
                <div className="aspect-square overflow-hidden">
                  <PhotoFrame src="/photos/p11.jpg" alt="Scrapbook sunny snap" className="w-full h-full" label="Dump 2" />
                </div>
                <p className="font-script text-sm text-center mt-1">Sunshine</p>
              </div>
            </EditorialReveal>
            <EditorialReveal variant="photo" delayMs={125}>
              <div className="bg-[#FAF9F6] p-1.5 pb-3 border border-[#111111]/15 shadow-sm -rotate-3 translate-y-3">
                <div className="aspect-square overflow-hidden">
                  <PhotoFrame src="/photos/p12.jpg" alt="Scrapbook candid snap" className="w-full h-full" label="Dump 3" />
                </div>
                <p className="font-script text-sm text-center mt-1">Main character</p>
              </div>
            </EditorialReveal>
          </div>

          <EditorialReveal
            variant="text"
            delayMs={170}
            className="bg-[#FAF9F6]/80 border border-dashed border-[#111111]/25 rounded-md px-3 py-2 text-center my-2"
          >
            <p className="font-script text-lg text-[#111111]">
              Note to self: save every single photo like this forever ✨
            </p>
          </EditorialReveal>

          <PageFolio pageNumber={11} />
        </div>
      );

    case 12:
      return (
        <div className="w-full h-full bg-[#F4EFE2] text-[#111111] p-5 flex flex-col justify-between">
          <EditorialReveal variant="text" delayMs={40} className="flex items-center justify-between">
            <span className="font-display font-bold text-sm uppercase tracking-wider">
              PHOTO DUMP · II
            </span>
            <Heart className="w-4 h-4 text-[#EC4899] fill-[#EC4899]" aria-hidden="true" />
          </EditorialReveal>

          <div className="flex-1 flex flex-col justify-center gap-2.5 my-2">
            <EditorialReveal variant="photo" delayMs={100} className="w-full flex justify-end">
              <div className="bg-[#FAF9F6] p-2 pb-3 border border-[#111111]/15 shadow-md rotate-2 w-[82%]">
                <div className="aspect-[16/10] overflow-hidden">
                  <PhotoFrame src="/photos/p1.jpg" alt="Photo dump portrait" className="w-full h-full" label="Dump 4" />
                </div>
                <p className="font-script text-base text-center mt-1">My favourite view</p>
              </div>
            </EditorialReveal>
            <EditorialReveal variant="text" delayMs={155}>
              <p className="font-script text-lg text-[#111111]/85 -rotate-2 self-start pl-2">
                always radiant ☀️
              </p>
            </EditorialReveal>
          </div>

          <PageFolio pageNumber={12} />
        </div>
      );

    case 13:
      return (
        <div className="w-full h-full bg-[#F4EFE2] text-[#111111] p-5 flex flex-col justify-between">
          <div className="flex-1 grid grid-cols-2 gap-2.5 content-center">
            <EditorialReveal variant="photo" delayMs={60}>
              <div className="bg-[#FAF9F6] p-1.5 pb-2.5 border border-[#111111]/15 shadow-sm -rotate-2">
                <div className="aspect-square overflow-hidden">
                  <PhotoFrame src="/photos/p3.jpg" alt="Photo dump glowing smile" className="w-full h-full" label="Dump 5" />
                </div>
                <p className="font-script text-sm text-center mt-1">Pure joy</p>
              </div>
            </EditorialReveal>
            <EditorialReveal variant="photo" delayMs={125}>
              <div className="bg-[#FAF9F6] p-1.5 pb-2.5 border border-[#111111]/15 shadow-sm rotate-3 translate-y-2">
                <div className="aspect-square overflow-hidden">
                  <PhotoFrame src="/photos/p6.jpg" alt="Photo dump weekend" className="w-full h-full" label="Dump 6" />
                </div>
                <p className="font-script text-sm text-center mt-1">Iconic ✨</p>
              </div>
            </EditorialReveal>
          </div>

          <EditorialReveal variant="text" delayMs={175} className="my-2 text-center">
            <p className="font-script text-xl text-[#111111]">
              Endlessly grateful for every chaotic, sweet frame with you.
            </p>
          </EditorialReveal>

          <PageFolio pageNumber={13} />
        </div>
      );

    /* PAGES 14-17: A LOVE LETTER TO YOU + FILMSTRIP MEMORIES */
    case 14:
      return (
        <div className="w-full h-full bg-[#FAF6EC] text-[#111111] p-5 sm:p-6 flex flex-col justify-between">
          <div>
            <EditorialReveal variant="text" delayMs={40}>
              <p className="font-mono text-[9px] tracking-[0.22em] text-[#F59E0B] font-bold uppercase">
                FROM THE HEART
              </p>
              <h3 className="font-serif font-bold text-xl sm:text-2xl leading-tight mt-0.5 mb-3">
                A LOVE LETTER TO YOU
              </h3>
            </EditorialReveal>

            <EditorialReveal
              variant="text"
              delayMs={115}
              className="space-y-2.5 font-serif text-[11px] sm:text-xs leading-[1.65] text-[#111111]/85"
            >
              <p>Dearest Sweety,</p>
              <p>
                Every single year you grow into someone even kinder, braver, and brighter than before. Watching you smile over the smallest things is honestly my favourite sight in the entire world.
              </p>
              <p>
                Thank you for making ordinary afternoons feel like something worth remembering forever, and for bringing warmth into every space you step into.
              </p>
            </EditorialReveal>
          </div>

          <PageFolio pageNumber={14} />
        </div>
      );

    case 15:
      return (
        <div className="w-full h-full bg-[#FAF6EC] text-[#111111] p-5 flex flex-col justify-between items-center overflow-hidden">
          <EditorialReveal variant="text" delayMs={40} className="shrink-0">
            <p className="font-mono text-[9px] tracking-[0.22em] text-[#111111]/70 uppercase font-bold">
              FILMSTRIP MEMORIES
            </p>
          </EditorialReveal>

          {/* 35mm Filmstrip */}
          <EditorialReveal
            variant="photo"
            delayMs={100}
            className="w-[74%] max-w-[205px] flex-1 min-h-0 my-2 bg-[#141414] rounded-xs px-3 py-2 shadow-md overflow-hidden"
          >
            <div className="grid grid-rows-4 gap-1.5 h-full min-h-0">
              {[
                { src: '/photos/p4.jpg', code: '01A' },
                { src: '/photos/p6.jpg', code: '02A' },
                { src: '/photos/p9.jpg', code: '03A' },
                { src: '/photos/p11.jpg', code: '04A' },
              ].map((frame) => (
                <div key={frame.code} className="relative min-h-0 flex items-center gap-1.5 overflow-hidden">
                  <div className="w-1.5 h-2 rounded-[1px] bg-[#FAF6EC]/85 shrink-0" />
                  <div className="flex-1 h-full min-h-0 overflow-hidden border border-[#FAF9F6]/20 rounded-[1px]">
                    <PhotoFrame
                      src={frame.src}
                      alt={`Filmstrip memory ${frame.code}`}
                      className="w-full h-full"
                      imgClassName="contrast-[1.06]"
                      label={frame.code}
                    />
                  </div>
                  <div className="w-1.5 h-2 rounded-[1px] bg-[#FAF6EC]/85 shrink-0" />
                </div>
              ))}
            </div>
          </EditorialReveal>

          <div className="w-full shrink-0">
            <PageFolio pageNumber={15} />
          </div>
        </div>
      );

    case 16:
      return (
        <div className="w-full h-full bg-[#FAF6EC] text-[#111111] p-5 sm:p-6 flex flex-col justify-between">
          <EditorialReveal
            variant="text"
            delayMs={70}
            className="space-y-3 font-serif text-[11px] sm:text-xs leading-[1.68] text-[#111111]/85 my-auto"
          >
            <p className="font-mono text-[9px] tracking-[0.2em] text-[#F59E0B] uppercase font-bold">
              CHAPTER 20 & BEYOND
            </p>
            <p>
              Whenever life moves too fast, I hope you always look back at these pages and remember how deeply cherished you are—not just on your birthday, but on every quiet Tuesday in between.
            </p>
            <p>
              May this new chapter hand you loud laughter, gentle mornings, bold adventures, and every single wish you whisper before blowing out the candles.
            </p>
          </EditorialReveal>

          <PageFolio pageNumber={16} />
        </div>
      );

    case 17:
      return (
        <div className="w-full h-full bg-[#FAF6EC] text-[#111111] p-5 sm:p-6 flex flex-col justify-between">
          <div className="my-auto space-y-4">
            <EditorialReveal variant="text" delayMs={60}>
              <p className="font-serif text-[11px] sm:text-xs leading-[1.68] text-[#111111]/85">
                I’m endlessly proud of the girl you are, and even luckier to cheer for you through every page still unwritten. Happy Birthday, my favourite person.
              </p>
            </EditorialReveal>

            <EditorialReveal variant="text" delayMs={140} className="pt-4 border-t border-[#111111]/15">
              <p className="font-serif italic text-xs text-[#111111]/70">
                Always yours,
              </p>
              <p className="font-script text-2xl sm:text-3xl text-[#111111] mt-1">
                Your Boyfriend ♡
              </p>
            </EditorialReveal>
          </div>

          <PageFolio pageNumber={17} />
        </div>
      );

    /* PAGE 18: BACK COVER */
    case 18:
    default:
      return (
        <div className="w-full h-full bg-[#111111] text-[#FAF9F6] p-6 flex flex-col justify-between items-center text-center">
          <EditorialReveal variant="text" delayMs={40}>
            <p className="font-mono text-[9px] tracking-[0.26em] text-[#F59E0B] uppercase">
              THE SWEETY ISSUE · FINALE
            </p>
          </EditorialReveal>

          <EditorialReveal variant="text" delayMs={100} className="space-y-3 my-auto">
            <Heart className="w-5 h-5 text-[#F59E0B] mx-auto" aria-hidden="true" />
            <p className="font-serif italic text-2xl sm:text-3xl text-[#FAF9F6]">
              This is our story
            </p>
            <p className="font-mono text-[9px] tracking-[0.2em] text-[#D9D3C5]/70 uppercase">
              CRAFTED WITH LOVE FOR SWEETY
            </p>
          </EditorialReveal>

          <EditorialReveal variant="text" delayMs={150} className="w-full flex items-end justify-between border-t border-[#FAF9F6]/15 pt-4">
            <EditorialBarcode dark />
            <span className="font-mono text-[9px] tracking-[0.18em] text-[#FAF9F6]/65">
              PAGE 18 / 18
            </span>
          </EditorialReveal>
        </div>
      );
  }
}
