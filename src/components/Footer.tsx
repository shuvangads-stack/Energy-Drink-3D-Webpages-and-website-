import type { FlavourSpec } from '../data/flavours';

interface FooterProps {
  flavours: FlavourSpec[];
  reducedMotion: boolean;
  onToggleMotion: () => void;
  onSelectFlavour: (id: string) => void;
}

export function Footer({
  flavours,
  reducedMotion,
  onToggleMotion,
  onSelectFlavour,
}: FooterProps) {
  return (
    <footer className="relative z-20 bg-[#1B0C06] text-[#F9EFE7] border-t border-white/10">
      <div className="max-w-6xl mx-auto px-5 sm:px-8 lg:px-12 py-12 flex flex-col sm:flex-row sm:items-center justify-between gap-8">
        <div>
          <div className="font-display italic font-extrabold text-3xl leading-none tracking-tight">
            PEPP
          </div>
          <p className="mt-2 text-xs text-[#CBB5A6]">
            Vitamin-sparked botanical energy · Zero sugar · 330 ml recyclable aluminum
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-[#E5D3C7]">
          {flavours.map((flavour) => (
            <button
              key={flavour.id}
              type="button"
              onClick={() => onSelectFlavour(flavour.id)}
              className="hover:text-white transition-colors whitespace-nowrap cursor-pointer"
            >
              {flavour.navLabel}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={onToggleMotion}
          aria-pressed={reducedMotion}
          className="self-start sm:self-center px-4 py-2 rounded-lg border border-white/20 text-xs font-semibold text-[#F9EFE7] hover:bg-white/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          Motion: {reducedMotion ? 'Reduced' : 'Full'}
        </button>
      </div>
      <div className="max-w-6xl mx-auto px-5 sm:px-8 lg:px-12 pb-8 text-xs text-[#9C8476]">
        © 2026 PEPP Beverage Co. All rights reserved.
      </div>
    </footer>
  );
}
