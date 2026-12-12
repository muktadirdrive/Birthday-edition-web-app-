import { ArrowLeft, ArrowRight, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import {
  SCENE_META,
  SCENE_ORDER,
  SceneId,
  getSceneProgress,
} from '../state/sceneMachine';

interface SceneHeaderProps {
  currentScene: SceneId;
  isMuted: boolean;
  onToggleMute: () => void;
  onBack: () => void;
  onNext?: () => void;
  onReplay: () => void;
}

export function SceneHeader({
  currentScene,
  isMuted,
  onToggleMute,
  onBack,
  onNext,
  onReplay,
}: SceneHeaderProps) {
  if (currentScene === 'intro') {
    return null;
  }

  const meta = SCENE_META[currentScene];
  const progress = getSceneProgress(currentScene);
  const isDarkScene =
    currentScene === 'security' ||
    currentScene === 'collage' ||
    currentScene === 'moon' ||
    currentScene === 'chat';

  return (
    <header
      className={`fixed top-0 inset-x-0 z-40 h-14 px-3 sm:px-8 flex items-center justify-between gap-2 sm:gap-4 border-b transition-colors duration-300 ${
        isDarkScene
          ? 'bg-[#111111]/85 border-[#FAF9F6]/12 text-[#FAF9F6]'
          : 'bg-[#FAF9F6]/85 border-[#111111]/10 text-[#111111]'
      } backdrop-blur-md`}
    >
      <button
        type="button"
        onClick={onBack}
        aria-label="Go to previous chapter"
        className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 min-h-[40px] text-xs sm:text-sm font-grotesk font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
          isDarkScene
            ? 'text-[#D9D3C5] hover:text-[#FAF9F6] hover:bg-[#FAF9F6]/10'
            : 'text-[#111111]/75 hover:text-[#111111] hover:bg-[#D9D3C5]/40'
        }`}
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        <span>Back</span>
      </button>

      <div className="flex flex-col items-center min-w-0">
        <p className="font-grotesk text-xs sm:text-sm font-medium truncate">
          <span className="tabular-nums text-[#F59E0B]">{meta.chapter}</span>
          <span aria-hidden="true" className="mx-1.5 opacity-40">
            /
          </span>
          <span className="tabular-nums opacity-60">
            {String(SCENE_ORDER.length).padStart(2, '0')}
          </span>
          <span aria-hidden="true" className="mx-2 opacity-40">
            ·
          </span>
          <span>{meta.label}</span>
        </p>
        <div
          className={`w-24 sm:w-40 h-0.5 mt-1 rounded-full overflow-hidden ${
            isDarkScene ? 'bg-[#FAF9F6]/15' : 'bg-[#111111]/12'
          }`}
          aria-hidden="true"
        >
          <div
            className="h-full bg-[#F59E0B] transition-all duration-500"
            style={{ width: `${Math.round(progress * 100)}%` }}
          />
        </div>
      </div>

      <div className="flex items-center gap-1 shrink-0">
        <button
          type="button"
          onClick={onToggleMute}
          aria-pressed={isMuted}
          aria-label={isMuted ? 'Unmute background music' : 'Mute background music'}
          className={`inline-flex items-center justify-center w-10 h-10 rounded-lg transition-colors shrink-0 ${
            isDarkScene
              ? 'text-[#D9D3C5] hover:text-[#FAF9F6] hover:bg-[#FAF9F6]/10'
              : 'text-[#111111]/75 hover:text-[#111111] hover:bg-[#D9D3C5]/40'
          }`}
        >
          {isMuted ? (
            <VolumeX className="w-4 h-4 text-[#F59E0B]" aria-hidden="true" />
          ) : (
            <Volume2 className="w-4 h-4" aria-hidden="true" />
          )}
        </button>

        <button
          type="button"
          onClick={onReplay}
          aria-label="Restart story from intro"
          className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 min-h-[40px] text-xs sm:text-sm font-grotesk font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
            isDarkScene
              ? 'text-[#D9D3C5] hover:text-[#FAF9F6] hover:bg-[#FAF9F6]/10'
              : 'text-[#111111]/75 hover:text-[#111111] hover:bg-[#D9D3C5]/40'
          }`}
        >
          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          <span className="hidden sm:inline">Restart</span>
        </button>

        {onNext && currentScene !== 'chat' && (
          <button
            type="button"
            onClick={onNext}
            aria-label="Go to next chapter"
            className={`inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[40px] text-xs sm:text-sm font-grotesk font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
              isDarkScene
                ? 'text-[#F59E0B] hover:text-[#FAF9F6] hover:bg-[#FAF9F6]/10'
                : 'text-[#111111] hover:bg-[#D9D3C5]/45'
            }`}
          >
            <span className="hidden sm:inline">Next</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        )}
      </div>
    </header>
  );
}
