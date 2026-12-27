import type { FlavourSpec } from '../data/flavours';

interface FlavourRailProps {
  flavours: FlavourSpec[];
  activeIndex: number;
  inFinale: boolean;
  onSelect: (id: string) => void;
}

export function FlavourRail({
  flavours,
  activeIndex,
  inFinale,
  onSelect,
}: FlavourRailProps) {
  if (inFinale) return null;
  const active = flavours[activeIndex] ?? flavours[0];

  return (
    <nav
      aria-label="Flavour chapter progress"
      className="hidden xl:flex fixed right-6 top-1/2 -translate-y-1/2 z-30 flex-col items-end gap-3"
    >
      {flavours.map((flavour, idx) => {
        const isCurrent = idx === activeIndex;
        return (
          <button
            key={flavour.id}
            type="button"
            onClick={() => onSelect(flavour.id)}
            aria-label={`Jump to ${flavour.name}`}
            aria-current={isCurrent ? 'step' : undefined}
            className="group flex items-center gap-2.5 py-1 px-1.5 rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 cursor-pointer"
          >
            <span
              className="text-xs font-semibold px-2 py-0.5 rounded bg-white/90 border border-black/10 transition-opacity duration-200 whitespace-nowrap"
              style={{
                color: active.palette.ink,
                opacity: isCurrent ? 1 : 0,
              }}
            >
              {flavour.navLabel}
            </span>
            <span
              aria-hidden="true"
              className="block rounded-full ring-2 ring-white/80 transition-all duration-200"
              style={{
                width: isCurrent ? '12px' : '8px',
                height: isCurrent ? '12px' : '8px',
                backgroundColor: isCurrent ? flavour.palette.accent : `${active.palette.ink}55`,
              }}
            />
          </button>
        );
      })}
    </nav>
  );
}
