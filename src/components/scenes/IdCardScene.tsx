import { useRef, useState } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'motion/react';
import { ArrowRight, Cake, RotateCw } from 'lucide-react';
import { ID_CARD_DATA } from '../../data/birthdayData';
import { computePendulumTilt, getFlipAriaLabel } from '../../utils/lanyardCard';
import { PhotoFrame } from '../PhotoFrame';

interface IdCardSceneProps {
  onRevealSecret?: () => void;
  onNext: () => void;
}

function MandalaPatternSvg({ className = '' }: { className?: string }) {
  const petals = Array.from({ length: 12 }, (_, i) => i * 30);
  const outerPetals = Array.from({ length: 16 }, (_, i) => i * 22.5);

  return (
    <svg
      viewBox="0 0 200 200"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <circle cx="100" cy="100" r="88" stroke="currentColor" strokeWidth="0.9" strokeDasharray="3 3" />
      <circle cx="100" cy="100" r="72" stroke="currentColor" strokeWidth="1" />
      <circle cx="100" cy="100" r="46" stroke="currentColor" strokeWidth="0.9" />
      <circle cx="100" cy="100" r="18" stroke="currentColor" strokeWidth="1" />
      <circle cx="100" cy="100" r="5" fill="currentColor" />

      {petals.map((deg) => (
        <g key={`inner-${deg}`} transform={`rotate(${deg} 100 100)`}>
          <path
            d="M100 82 C92 66, 94 52, 100 44 C106 52, 108 66, 100 82 Z"
            stroke="currentColor"
            strokeWidth="0.9"
          />
          <circle cx="100" cy="36" r="2" fill="currentColor" />
        </g>
      ))}

      {outerPetals.map((deg) => (
        <g key={`outer-${deg}`} transform={`rotate(${deg} 100 100)`}>
          <path
            d="M100 28 C95 19, 97 12, 100 8 C103 12, 105 19, 100 28 Z"
            stroke="currentColor"
            strokeWidth="0.85"
          />
        </g>
      ))}
    </svg>
  );
}

function SilverLanyardClip() {
  return (
    <svg
      viewBox="0 0 48 52"
      fill="none"
      aria-hidden="true"
      className="w-11 h-12 drop-shadow-sm shrink-0 -mt-1 z-20"
    >
      <defs>
        <linearGradient id="silverMetal" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#F3F4F6" />
          <stop offset="45%" stopColor="#9CA3AF" />
          <stop offset="100%" stopColor="#4B5563" />
        </linearGradient>
      </defs>
      {/* Top ribbon buckle bar */}
      <rect
        x="7"
        y="2"
        width="34"
        height="10"
        rx="3"
        fill="url(#silverMetal)"
        stroke="#374151"
        strokeWidth="1"
      />
      {/* Swivel neck */}
      <circle
        cx="24"
        cy="17"
        r="5.5"
        fill="url(#silverMetal)"
        stroke="#374151"
        strokeWidth="1"
      />
      {/* Lobster clasp hook */}
      <path
        d="M24 22 C31 22, 34 29, 32 36 C30 42, 23 44, 19 40 C16 37, 17 31, 21 29"
        stroke="url(#silverMetal)"
        strokeWidth="4.2"
        strokeLinecap="round"
      />
      <path
        d="M24 22 C31 22, 34 29, 32 36 C30 42, 23 44, 19 40 C16 37, 17 31, 21 29"
        stroke="#374151"
        strokeWidth="0.9"
        strokeLinecap="round"
      />
      {/* Split ring into card slot */}
      <ellipse
        cx="24"
        cy="43"
        rx="7"
        ry="4.5"
        stroke="#6B7280"
        strokeWidth="2.2"
      />
    </svg>
  );
}

export function IdCardScene({ onRevealSecret, onNext }: IdCardSceneProps) {
  const [isFlipped, setIsFlipped] = useState(false);
  const draggedRef = useRef(false);

  const dragX = useMotionValue(0);
  const dragTilt = useTransform(dragX, (latest) => computePendulumTilt(latest));
  const smoothTilt = useSpring(dragTilt, {
    stiffness: 180,
    damping: 12,
    mass: 0.9,
  });

  const handleCardFlip = () => {
    if (draggedRef.current) {
      draggedRef.current = false;
      return;
    }
    setIsFlipped((prev) => !prev);
  };

  return (
    <section
      aria-label="Official Aysha VIP Lanyard Pass"
      className="relative h-[100dvh] w-full flex flex-col items-center justify-between px-4 sm:px-8 pt-14 pb-4 sm:pb-6 bg-[#4a0712] overflow-hidden select-none"
    >
      {/* Attached Romantic Burgundy Heartfelt Scrapbook Background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden select-none"
      >
        <img
          src="/assets/aistudio/Romantic_Burgundy_Heartfelt_Scrapbook_045e72de.webp"
          alt=""
          className="absolute inset-0 w-full h-full object-cover object-center"
        />

        {/* Mobile portrait corner accents from /public/cover/ so narrow screens retain floral/paper borders */}
        <img
          src="/cover/torn-paper-tr.png"
          alt=""
          className="sm:hidden absolute top-10 -right-10 w-36 h-36 object-contain opacity-90 drop-shadow-[0_6px_14px_rgba(0,0,0,0.4)]"
        />
        <img
          src="/cover/torn-paper-bl.png"
          alt=""
          className="sm:hidden absolute -bottom-10 -left-10 w-40 h-40 object-contain opacity-90 drop-shadow-[0_6px_14px_rgba(0,0,0,0.45)]"
        />
        <img
          src="/cover/babys-breath.png"
          alt=""
          className="sm:hidden absolute top-11 -left-3 w-32 h-32 object-contain rotate-12 opacity-90 drop-shadow-[0_6px_12px_rgba(0,0,0,0.35)]"
        />
        <img
          src="/cover/flower-tl.png"
          alt=""
          className="sm:hidden absolute top-6 -left-10 w-36 h-36 object-contain drop-shadow-[0_10px_18px_rgba(0,0,0,0.5)]"
        />
        <img
          src="/cover/flower-br.png"
          alt=""
          className="sm:hidden absolute -bottom-10 -right-10 w-40 h-40 object-contain drop-shadow-[0_12px_20px_rgba(0,0,0,0.55)]"
        />

        {/* Subtle drifting burgundy petals along outer left/right edges */}
        <span className="scrapbook-petal scrapbook-petal-1 left-[8%] -top-6 w-3 h-4 rounded-[80%_20%_70%_30%] bg-[#e11d48]/50" />
        <span className="scrapbook-petal scrapbook-petal-2 left-[90%] -top-6 w-2.5 h-3.5 rounded-[70%_30%_80%_20%] bg-[#fda4af]/45" />

        {/* Subtle dark edge vignette to frame the central VIP lanyard pass */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 68% 66% at 50% 50%, rgba(74, 7, 18, 0.08) 0%, rgba(28, 3, 7, 0.42) 100%)',
          }}
        />
      </div>

      {/* Hanging Pendulum Lanyard + Draggable Beige ID Card Assembly */}
      <div className="relative z-10 flex-1 min-h-0 w-full max-w-3xl mx-auto flex flex-col items-center justify-center">
        <motion.div
          initial={{ rotate: -10, y: -24, opacity: 0 }}
          animate={{ rotate: [3.2, -3.2, 3.2], y: 0, opacity: 1 }}
          transition={{
            rotate: {
              duration: 5.2,
              repeat: Infinity,
              ease: 'easeInOut',
            },
            y: { type: 'spring', stiffness: 130, damping: 14 },
            opacity: { duration: 0.5 },
          }}
          style={{ transformOrigin: 'top center' }}
          className="flex flex-col items-center"
        >
          {/* Black Lanyard Ribbon with Repeating Gold Script Text (Secret VIP Perk Trigger) */}
          <button
            type="button"
            onClick={() => onRevealSecret?.()}
            aria-label="Birthday lanyard ribbon — unlock a secret VIP perk"
            className="relative w-9 sm:w-11 h-[clamp(48px,10.5dvh,132px)] bg-[#111111] border-x border-[#F59E0B]/35 shadow-md overflow-hidden flex flex-col items-center justify-center gap-2.5 py-2 cursor-pointer hover:border-[#F59E0B]/85 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F59E0B]"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-1 w-px bg-[#F59E0B]/20"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 right-1 w-px bg-[#F59E0B]/20"
            />
            {[0, 1].map((idx) => (
              <span
                key={idx}
                style={{ writingMode: 'vertical-rl' }}
                className="rotate-180 font-script text-[11px] sm:text-xs text-[#F59E0B] tracking-wide whitespace-nowrap leading-none select-none"
              >
                happy birthday aysha
              </span>
            ))}
          </button>

          {/* Silver Metal Clip */}
          <SilverLanyardClip />

          {/* Draggable Badge Card with Spring Pendulum Tilt */}
          <motion.div
            drag
            dragSnapToOrigin
            dragElastic={0.42}
            dragTransition={{ bounceStiffness: 210, bounceDamping: 13 }}
            onDragStart={() => {
              draggedRef.current = true;
            }}
            onDragEnd={() => {
              window.setTimeout(() => {
                draggedRef.current = false;
              }, 80);
            }}
            whileDrag={{ scale: 1.03, cursor: 'grabbing' }}
            style={{
              x: dragX,
              rotate: smoothTilt,
              transformOrigin: 'top center',
            }}
            className="-mt-2.5 touch-none cursor-grab active:cursor-grabbing perspective-1000 w-[clamp(202px,32dvh,280px)] will-change-transform"
          >
            <button
              type="button"
              onClick={handleCardFlip}
              aria-pressed={isFlipped}
              aria-label={`Aysha VIP Badge — ${getFlipAriaLabel(isFlipped)}`}
              className="w-full text-left rounded-[22px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F59E0B]"
            >
              <div
                className={`relative w-full aspect-[3/4.3] transition-transform duration-700 preserve-3d ${
                  isFlipped ? 'rotate-y-180' : ''
                }`}
              >
                {/* FRONT OF BEIGE ID CARD */}
                <div className="backface-hidden absolute inset-0 rounded-[22px] bg-[#E5DEC9] text-[#111111] border border-[#111111]/20 p-5 shadow-xl flex flex-col justify-between overflow-hidden">
                  {/* Mandala Line Pattern Watermark */}
                  <MandalaPatternSvg className="pointer-events-none absolute -right-12 -bottom-12 w-60 h-60 text-[#111111]/[0.11]" />
                  <MandalaPatternSvg className="pointer-events-none absolute -left-14 top-10 w-44 h-44 text-[#B7791F]/[0.14]" />

                  {/* Lanyard Punch Slot */}
                  <div className="relative z-10 flex flex-col items-center">
                    <span
                      aria-hidden="true"
                      className="w-11 h-2.5 rounded-full bg-[#FAF9F6] border border-[#111111]/25 shadow-inner mb-4"
                    />

                    {/* Small Cake Icon */}
                    <div className="w-10 h-10 rounded-full bg-[#FAF9F6]/85 border border-[#111111]/15 flex items-center justify-center shadow-xs">
                      <Cake
                        className="w-5 h-5 text-[#D97706]"
                        aria-hidden="true"
                      />
                    </div>
                  </div>

                  {/* Center Typographic Badge Hierarchy */}
                  <div className="relative z-10 text-center my-auto space-y-2 py-2 px-1">
                    <p className="font-mono text-[9.5px] sm:text-[11px] font-bold tracking-[0.22em] text-[#B45309] uppercase">
                      BIRTHDAY GIRL
                    </p>
                    <h2 className="font-display font-extrabold text-[clamp(1.25rem,3.3dvh,2rem)] tracking-tight text-[#111111] leading-none">
                      AYSHA
                    </h2>
                    <div className="pt-2 flex items-center justify-center gap-2">
                      <span className="h-px w-4 bg-[#111111]/25 shrink-0" />
                      <span className="font-mono text-[7.5px] sm:text-[9px] font-bold tracking-[0.14em] text-[#111111]/75 uppercase whitespace-nowrap">
                        SPECIAL BIRTHDAY EDITION
                      </span>
                      <span className="h-px w-4 bg-[#111111]/25 shrink-0" />
                    </div>
                  </div>

                  {/* Bottom Code & Subtle Hint */}
                  <div className="relative z-10 pt-2.5 border-t border-[#111111]/15 flex items-center justify-between gap-2 font-mono text-[8.5px] sm:text-[10px] text-[#111111]/65 whitespace-nowrap">
                    <span>{ID_CARD_DATA.citizenCode}</span>
                    <span>DRAG · TAP TO FLIP</span>
                  </div>
                </div>

                {/* BACK OF BEIGE ID CARD */}
                <div className="backface-hidden rotate-y-180 absolute inset-0 rounded-[22px] bg-[#E5DEC9] text-[#111111] border border-[#111111]/20 p-5 shadow-xl flex flex-col justify-between items-center text-center overflow-hidden">
                  {/* Punched Slot */}
                  <span
                    aria-hidden="true"
                    className="w-11 h-2.5 rounded-full bg-[#FAF9F6] border border-[#111111]/25 shadow-inner shrink-0"
                  />

                  <div className="w-full space-y-1 pt-2">
                    <p className="font-mono text-[10px] font-bold tracking-[0.18em] text-[#111111] uppercase">
                      AYSHA — BIRTHDAY GIRL · VIP
                    </p>
                    <p className="font-script text-xl text-[#B45309]">
                      Official Celebration Pass
                    </p>
                  </div>

                  {/* Center Mandala Line Graphic */}
                  <div className="my-0.5 flex items-center justify-center">
                    <MandalaPatternSvg className="w-16 h-16 sm:w-20 sm:h-20 text-[#111111]/65" />
                  </div>

                  {/* Rounded Photo at the Bottom */}
                  <div className="w-full flex flex-col items-center gap-1.5 pb-1">
                    <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl overflow-hidden border-2 border-[#FAF9F6] shadow-md bg-[#D9D3C5]">
                      <PhotoFrame
                        src={ID_CARD_DATA.photo}
                        alt={ID_CARD_DATA.photoAlt}
                        loading="lazy"
                        sizes="(max-width: 640px) 80px, 96px"
                        objectPosition="50% 22%"
                        className="w-full h-full"
                        label="Aysha VIP"
                      />
                    </div>
                    <span className="font-mono text-[9px] tracking-[0.2em] text-[#111111]/60 uppercase">
                      NO EXPIRATION · {ID_CARD_DATA.handle}
                    </span>
                  </div>
                </div>
              </div>
            </button>
          </motion.div>
        </motion.div>
      </div>

      {/* Bottom Controls: Show back & Continue */}
      <div className="relative z-20 shrink-0 w-full max-w-md mx-auto flex flex-wrap items-center justify-center gap-3 pt-1.5 sm:pt-2.5">
        <button
          type="button"
          onClick={() => setIsFlipped((prev) => !prev)}
          aria-pressed={isFlipped}
          className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] rounded-full border border-[#FAF9F6]/30 bg-[#FAF9F6] text-[#111111] font-grotesk font-medium text-sm shadow-lg hover:border-[#F59E0B] transition-colors whitespace-nowrap"
        >
          <RotateCw className="w-4 h-4 text-[#F59E0B]" aria-hidden="true" />
          <span>{getFlipAriaLabel(isFlipped)}</span>
        </button>

        <button
          type="button"
          onClick={onNext}
          className="group inline-flex items-center gap-2.5 px-6 py-2.5 min-h-[44px] rounded-full bg-[#111111] border border-[#FAF9F6]/25 text-[#FAF9F6] font-grotesk font-medium text-sm shadow-lg hover:bg-[#F59E0B] hover:text-[#111111] hover:border-[#F59E0B] transition-colors whitespace-nowrap"
        >
          <span>Continue</span>
          <ArrowRight
            className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1"
            aria-hidden="true"
          />
        </button>
      </div>
    </section>
  );
}
