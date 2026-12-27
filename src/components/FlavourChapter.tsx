import { ArrowDown, RotateCw } from 'lucide-react';
import type { FlavourSpec } from '../data/flavours';

interface FlavourChapterProps {
  flavour: FlavourSpec;
  isFirst: boolean;
  isLast: boolean;
  nextFlavour?: FlavourSpec;
  onJumpTo: (id: string) => void;
  onSpinCan: () => void;
}

function TastingMeter({
  label,
  value,
  accent,
  track,
}: {
  label: string;
  value: number;
  accent: string;
  track: string;
}) {
  return (
    <div className="space-y-1">
      <div className="flex items-baseline justify-between text-xs font-medium">
        <span>{label}</span>
        <span className="font-mono tabular-nums opacity-75">{value}/10</span>
      </div>
      <div className="h-1.5 w-full rounded-full overflow-hidden" style={{ backgroundColor: track }}>
        <div
          className="h-full rounded-full transition-transform duration-300 origin-left"
          style={{
            backgroundColor: accent,
            transform: `scaleX(${value / 10})`,
          }}
        />
      </div>
    </div>
  );
}

export function FlavourChapter({
  flavour,
  isFirst,
  isLast,
  nextFlavour,
  onJumpTo,
  onSpinCan,
}: FlavourChapterProps) {
  const alignRight = flavour.copySide === 'right';
  const chapterNumber = `0${flavour.index + 1}`;

  return (
    <section
      id={flavour.id}
      aria-labelledby={`${flavour.id}-heading`}
      className="relative z-20 min-h-[100svh] w-full flex flex-col justify-end md:justify-center pt-[44svh] pb-6 md:py-24 pointer-events-none"
    >
      <div
        className={`w-full max-w-7xl mx-auto px-4 sm:px-8 lg:px-14 flex ${
          alignRight ? 'md:justify-end' : 'md:justify-start'
        }`}
      >
        <article
          className="pointer-events-auto w-full md:w-[400px] lg:w-[430px] rounded-2xl p-5 sm:p-8 border shadow-sm transition-colors duration-300"
          style={{
            backgroundColor: 'rgba(255, 253, 250, 0.96)',
            borderColor: `${flavour.palette.ink}18`,
            color: flavour.palette.ink,
          }}
        >
          {/* Quiet unboxed metadata line */}
          <div
            className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-semibold tracking-wide"
            style={{ color: flavour.palette.accentDeep }}
          >
            <span className="font-mono tabular-nums">{chapterNumber}</span>
            <span aria-hidden="true">·</span>
            <span>{flavour.worldTitle}</span>
          </div>

          {isFirst ? (
            <h1
              id={`${flavour.id}-heading`}
              className="mt-2 font-display font-extrabold text-[clamp(2.35rem,4.6vw,4.1rem)] leading-[0.94] tracking-tight"
              style={{ color: flavour.palette.ink }}
            >
              {flavour.headline}
            </h1>
          ) : (
            <h2
              id={`${flavour.id}-heading`}
              className="mt-2 font-display font-extrabold text-[clamp(2.15rem,4vw,3.5rem)] leading-[0.96] tracking-tight"
              style={{ color: flavour.palette.ink }}
            >
              {flavour.headline}
            </h2>
          )}

          <p
            className="mt-2 text-base sm:text-lg font-semibold leading-snug"
            style={{ color: flavour.palette.accent }}
          >
            {flavour.name}
          </p>

          <p
            className="mt-2 text-sm sm:text-[15px] leading-relaxed"
            style={{ color: flavour.palette.inkMuted }}
          >
            {flavour.subcopy}{' '}
            <span className="hidden md:inline">{flavour.story}</span>
          </p>

          {/* Unboxed clean nutrition specs with tabular numerals */}
          <div
            className="mt-5 pt-4 border-t grid grid-cols-3 gap-3"
            style={{ borderColor: `${flavour.palette.ink}14` }}
          >
            <div>
              <div className="font-mono text-lg font-semibold tabular-nums leading-none">
                {flavour.metrics.caffeineMg} mg
              </div>
              <div className="mt-1 text-xs" style={{ color: flavour.palette.inkMuted }}>
                Caffeine
              </div>
            </div>
            <div>
              <div className="font-mono text-lg font-semibold tabular-nums leading-none">
                {flavour.metrics.sugarG} g
              </div>
              <div className="mt-1 text-xs" style={{ color: flavour.palette.inkMuted }}>
                Sugar
              </div>
            </div>
            <div>
              <div className="font-mono text-lg font-semibold tabular-nums leading-none">
                {flavour.metrics.calories} kcal
              </div>
              <div className="mt-1 text-xs" style={{ color: flavour.palette.inkMuted }}>
                Per 330 ml
              </div>
            </div>
          </div>

          {/* Tasting intensity bars */}
          <div className="mt-5 grid grid-cols-3 gap-3">
            <TastingMeter
              label="Tartness"
              value={flavour.tasting.tartness}
              accent={flavour.palette.accent}
              track={`${flavour.palette.ink}14`}
            />
            <TastingMeter
              label="Sweetness"
              value={flavour.tasting.sweetness}
              accent={flavour.palette.accent}
              track={`${flavour.palette.ink}14`}
            />
            <TastingMeter
              label="Sparkle"
              value={flavour.tasting.sparkle}
              accent={flavour.palette.accent}
              track={`${flavour.palette.ink}14`}
            />
          </div>

          {/* Clean unboxed botanical notes */}
          <p className="mt-4 text-xs leading-relaxed" style={{ color: flavour.palette.inkMuted }}>
            {flavour.botanicals.join(' · ')}
          </p>

          {/* Actions: Next flavour / Lineup + gentle tactile 3D spin nudge */}
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onJumpTo(isLast ? 'lineup' : nextFlavour?.id ?? 'lineup')}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-transform duration-150 active:scale-[0.98] hover:opacity-92 focus-visible:outline-2 focus-visible:outline-offset-2 cursor-pointer"
              style={{ backgroundColor: flavour.palette.accent }}
            >
              <span>{isLast ? 'Build Your 12-Pack' : `Next: ${nextFlavour?.navLabel}`}</span>
              <ArrowDown className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={onSpinCan}
              aria-label={`Rotate ${flavour.shortName} can`}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg text-sm font-semibold border whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-black/5 focus-visible:outline-2 focus-visible:outline-offset-2 cursor-pointer"
              style={{
                borderColor: `${flavour.palette.ink}22`,
                color: flavour.palette.ink,
              }}
            >
              <RotateCw className="w-4 h-4" />
              <span>Spin can</span>
            </button>
          </div>
        </article>
      </div>
    </section>
  );
}
