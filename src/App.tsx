import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { SpeedInsights } from '@vercel/speed-insights/react';
import {
  SceneId,
  getNextScene,
  getPrevScene,
  resolveInitialScene,
} from './state/sceneMachine';
import {
  BIRTHDAY_PHOTO_ASSETS,
  PreloadProgress,
  preloadImages,
} from './utils/assetLoader';
import { AmbientBirthdayMusic } from './utils/audioPlayer';
import {
  HiddenSecretId,
  getHiddenSecret,
  recordDiscoveredSecret,
} from './utils/hiddenInteractions';
import { CandlelightOverlay } from './components/CandlelightOverlay';
import { FloatingHeartsOverlay } from './components/FloatingHeartsOverlay';
import { SceneHeader } from './components/SceneHeader';
import { SecretRevealModal } from './components/SecretRevealModal';
import { IntroScene } from './components/scenes/IntroScene';
import { HeroScene } from './components/scenes/HeroScene';
import { PolaroidsScene } from './components/scenes/PolaroidsScene';
import { MagazineScene } from './components/scenes/MagazineScene';
import { CollageScene } from './components/scenes/CollageScene';
import { WishScene } from './components/scenes/WishScene';
import { IdCardScene } from './components/scenes/IdCardScene';
import { ChatScene } from './components/scenes/ChatScene';

const SCENE_TRANSITION = {
  duration: 0.8,
  ease: [0.22, 1, 0.36, 1] as const,
};

export default function App() {
  const [scene, setScene] = useState<SceneId>(() =>
    resolveInitialScene(
      typeof window !== 'undefined' ? window.location.search : ''
    )
  );
  const [savedWish, setSavedWish] = useState('');
  const [hasInteracted, setHasInteracted] = useState(false);
  const [discoveredSecrets, setDiscoveredSecrets] = useState<HiddenSecretId[]>([]);
  const [activeSecretId, setActiveSecretId] = useState<HiddenSecretId | null>(null);

  // Preload all 12 images with loading state
  const [preload, setPreload] = useState<PreloadProgress>({
    loaded: 0,
    total: BIRTHDAY_PHOTO_ASSETS.length,
    percent: 0,
    done: false,
  });

  // Global background music state (autoplays on first tap + mute/play toggle)
  const musicRef = useRef<AmbientBirthdayMusic | null>(null);
  const [isMuted, setIsMuted] = useState(false);
  const [isSongPlaying, setIsSongPlaying] = useState(true);

  useEffect(() => {
    let active = true;
    preloadImages(BIRTHDAY_PHOTO_ASSETS, (progress) => {
      if (active) setPreload(progress);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const engine = new AmbientBirthdayMusic();
    musicRef.current = engine;

    const unlockAudioAndEffects = () => {
      setHasInteracted(true);
      engine.start();
    };

    window.addEventListener('pointerdown', unlockAudioAndEffects, { once: true, passive: true });
    window.addEventListener('keydown', unlockAudioAndEffects, { once: true });

    return () => {
      window.removeEventListener('pointerdown', unlockAudioAndEffects);
      window.removeEventListener('keydown', unlockAudioAndEffects);
      engine.dispose();
    };
  }, []);

  const handleToggleMute = () => {
    setHasInteracted(true);
    setIsMuted((prev) => {
      const next = !prev;
      const engine = musicRef.current;
      if (engine) {
        if (!next && !engine.isStarted() && isSongPlaying) {
          engine.start();
        }
        engine.setMuted(next);
      }
      return next;
    });
  };

  const handleToggleSongPlay = () => {
    setHasInteracted(true);
    setIsSongPlaying((prev) => {
      const next = !prev;
      const engine = musicRef.current;
      if (engine) {
        if (next) {
          engine.resume();
        } else {
          engine.pause();
        }
      }
      return next;
    });
  };

  const handleRevealSecret = (secretId: HiddenSecretId) => {
    setHasInteracted(true);
    setDiscoveredSecrets((prev) => recordDiscoveredSecret(prev, secretId));
    setActiveSecretId(secretId);
  };

  const handleNext = () => {
    setHasInteracted(true);
    setActiveSecretId(null);
    if (isSongPlaying) {
      musicRef.current?.start();
    }
    setScene((current) => getNextScene(current));
  };

  const handleBack = () => {
    setHasInteracted(true);
    setActiveSecretId(null);
    setScene((current) => getPrevScene(current));
  };

  const handleReplay = () => {
    setHasInteracted(true);
    setActiveSecretId(null);
    setSavedWish('');
    setScene('intro');
  };

  return (
    <MotionConfig reducedMotion="user">
      <div
        className="relative h-[100dvh] w-full bg-[#FAF9F6] text-[#111111] overflow-hidden"
        data-scene={scene}
        data-loaded={preload.done ? 'true' : 'false'}
      >
        {!preload.done ? (
          <div
            role="status"
            aria-label="Loading Sweety birthday experience"
            className="h-[100dvh] w-full bg-[#000000] text-[#FAF9F6] flex flex-col items-center justify-center px-6"
          >
            <p className="font-mono text-xs tracking-[0.28em] text-[#F59E0B] uppercase mb-3">
              FOR SWEETY
            </p>
            <p className="font-serif italic text-xl sm:text-2xl text-[#FAF9F6]/90 mb-5">
              Preparing your memories…
            </p>
            <div className="w-52 h-1 rounded-full bg-[#FAF9F6]/15 overflow-hidden">
              <div
                className="h-full bg-[#F59E0B] transition-all duration-200"
                style={{ width: `${preload.percent}%` }}
              />
            </div>
            <span className="mt-2.5 font-mono text-[11px] tabular-nums text-[#D9D3C5]/70">
              {preload.percent}%
            </span>
          </div>
        ) : (
          <>
            <FloatingHeartsOverlay active={hasInteracted} scene={scene} />
            <CandlelightOverlay scene={scene} />

            <SceneHeader
              currentScene={scene}
              isMuted={isMuted}
              onToggleMute={handleToggleMute}
              onBack={handleBack}
              onNext={handleNext}
              onReplay={handleReplay}
            />

            <main className="h-[100dvh] w-full overflow-hidden">
              <AnimatePresence mode="wait">
                <motion.div
                  key={scene}
                  initial={{ opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 1.02 }}
                  transition={SCENE_TRANSITION}
                  className="h-full w-full will-change-transform"
                >
                  {scene === 'intro' && (
                    <IntroScene
                      isMuted={isMuted}
                      isPlaying={isSongPlaying}
                      onToggleMute={handleToggleMute}
                      onTogglePlay={handleToggleSongPlay}
                      getSongProgress={() => musicRef.current?.getProgressPercent() ?? 0}
                      onRevealSecret={() => handleRevealSecret('intro')}
                      onNext={handleNext}
                    />
                  )}
                  {scene === 'hero' && (
                    <HeroScene
                      onRevealSecret={() => handleRevealSecret('hero')}
                      onNext={handleNext}
                    />
                  )}
                  {scene === 'polaroids' && (
                    <PolaroidsScene
                      onRevealSecret={() => handleRevealSecret('polaroids')}
                      onNext={handleNext}
                    />
                  )}
                  {scene === 'magazine' && (
                    <MagazineScene
                      onRevealSecret={() => handleRevealSecret('magazine')}
                      onNext={handleNext}
                    />
                  )}
                  {scene === 'collage' && (
                    <CollageScene
                      onRevealSecret={() => handleRevealSecret('collage')}
                      onNext={handleNext}
                    />
                  )}
                  {scene === 'wish' && (
                    <WishScene
                      savedWish={savedWish}
                      onSaveWish={setSavedWish}
                      onRevealSecret={() => handleRevealSecret('wish')}
                      onNext={handleNext}
                    />
                  )}
                  {scene === 'idcard' && (
                    <IdCardScene
                      onRevealSecret={() => handleRevealSecret('idcard')}
                      onNext={handleNext}
                    />
                  )}
                  {scene === 'chat' && (
                    <ChatScene
                      savedWish={savedWish}
                      hasGlobalHearts={hasInteracted}
                      onRevealSecret={() => handleRevealSecret('chat')}
                      onReplay={handleReplay}
                    />
                  )}
                </motion.div>
              </AnimatePresence>
            </main>

            <SecretRevealModal
              secret={activeSecretId ? getHiddenSecret(activeSecretId) : null}
              discoveredCount={discoveredSecrets.length}
              onClose={() => setActiveSecretId(null)}
            />
          </>
        )}
        <SpeedInsights />
      </div>
    </MotionConfig>
  );
}
