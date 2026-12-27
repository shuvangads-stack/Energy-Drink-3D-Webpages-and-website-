import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import type { FlavourSpec } from '../data/flavours';

interface HeaderProps {
  flavours: FlavourSpec[];
  activeIndex: number;
  inFinale: boolean;
  onSelectFlavour: (id: string) => void;
  onGoToLineup: () => void;
}

export function Header({
  flavours,
  activeIndex,
  inFinale,
  onSelectFlavour,
  onGoToLineup,
}: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const active = flavours[activeIndex] ?? flavours[0];

  const handleNav = (id: string) => {
    setMenuOpen(false);
    onSelectFlavour(id);
  };

  const handleLineup = () => {
    setMenuOpen(false);
    onGoToLineup();
  };

  return (
    <header
      className="fixed top-0 inset-x-0 z-40 transition-colors duration-300 border-b"
      style={{
        backgroundColor: inFinale ? 'rgba(252, 249, 244, 0.96)' : `${active.palette.bgTop}EB`,
        borderColor: inFinale ? 'rgba(36, 16, 8, 0.10)' : `${active.palette.ink}14`,
      }}
    >
      <div className="max-w-7xl mx-auto h-16 px-5 sm:px-8 lg:px-12 flex items-center justify-between gap-8">
        {/* Zone 1: Single-element brand wordmark */}
        <a
          href="#blood-orange"
          onClick={(e) => {
            e.preventDefault();
            handleNav(flavours[0].id);
          }}
          className="font-display italic font-extrabold text-3xl tracking-tight leading-none whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 rounded-sm"
          style={{ color: inFinale ? '#241008' : active.palette.ink }}
        >
          PEPP
        </a>

        {/* Zone 2: 5 concise single-line navigation links */}
        <nav
          aria-label="Flavour navigation"
          className="hidden md:flex items-center gap-7 text-sm font-semibold"
        >
          {flavours.map((flavour, idx) => {
            const isActive = !inFinale && idx === activeIndex;
            return (
              <button
                key={flavour.id}
                type="button"
                onClick={() => handleNav(flavour.id)}
                aria-current={isActive ? 'location' : undefined}
                className="relative py-1 whitespace-nowrap shrink-0 transition-opacity duration-200 hover:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-4 rounded-sm cursor-pointer"
                style={{
                  color: inFinale ? '#241008' : active.palette.ink,
                  opacity: isActive ? 1 : 0.68,
                }}
              >
                {flavour.navLabel}
                <span
                  aria-hidden="true"
                  className="absolute left-0 right-0 -bottom-0.5 h-0.5 transition-transform duration-200 origin-left"
                  style={{
                    backgroundColor: flavour.palette.accent,
                    transform: isActive ? 'scaleX(1)' : 'scaleX(0)',
                  }}
                />
              </button>
            );
          })}
          <button
            type="button"
            onClick={handleLineup}
            aria-current={inFinale ? 'location' : undefined}
            className="relative py-1 whitespace-nowrap shrink-0 transition-opacity duration-200 hover:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-4 rounded-sm cursor-pointer"
            style={{
              color: inFinale ? '#241008' : active.palette.ink,
              opacity: inFinale ? 1 : 0.68,
            }}
          >
            Lineup
            <span
              aria-hidden="true"
              className="absolute left-0 right-0 -bottom-0.5 h-0.5 transition-transform duration-200 origin-left"
              style={{
                backgroundColor: '#241008',
                transform: inFinale ? 'scaleX(1)' : 'scaleX(0)',
              }}
            />
          </button>
        </nav>

        {/* Zone 3: 1 primary CTA action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={handleLineup}
            className="hidden sm:inline-flex items-center justify-center px-5 py-2.5 text-sm font-semibold rounded-lg text-white whitespace-nowrap shrink-0 transition-transform duration-150 active:scale-[0.98] hover:opacity-92 focus-visible:outline-2 focus-visible:outline-offset-2 cursor-pointer"
            style={{
              backgroundColor: inFinale ? '#241008' : active.palette.accent,
            }}
          >
            Order Variety Pack
          </button>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg border focus-visible:outline-2 focus-visible:outline-offset-2 cursor-pointer"
            style={{
              color: inFinale ? '#241008' : active.palette.ink,
              borderColor: inFinale ? 'rgba(36,16,8,0.18)' : `${active.palette.ink}25`,
            }}
          >
            {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile slide-down nav drawer */}
      {menuOpen && (
        <nav
          aria-label="Mobile flavour navigation"
          className="md:hidden border-t px-5 py-4 flex flex-col gap-1"
          style={{
            backgroundColor: '#FFFBF7',
            borderColor: 'rgba(36, 16, 8, 0.1)',
          }}
        >
          {flavours.map((flavour, idx) => (
            <button
              key={flavour.id}
              type="button"
              onClick={() => handleNav(flavour.id)}
              className="w-full text-left py-3 px-3 rounded-lg text-base font-semibold flex items-center justify-between cursor-pointer"
              style={{
                color: '#241008',
                backgroundColor: !inFinale && idx === activeIndex ? flavour.palette.accentSoft : 'transparent',
              }}
            >
              <span>{flavour.name}</span>
              <span className="font-mono text-xs tabular-nums opacity-65">
                0{idx + 1}
              </span>
            </button>
          ))}
          <button
            type="button"
            onClick={handleLineup}
            className="mt-2 w-full py-3 px-4 rounded-lg text-sm font-semibold text-white text-center cursor-pointer"
            style={{ backgroundColor: active.palette.accent }}
          >
            Order Variety Pack
          </button>
        </nav>
      )}
    </header>
  );
}
