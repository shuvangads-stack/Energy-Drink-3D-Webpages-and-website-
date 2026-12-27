import { useCallback, useEffect, useRef, useState } from 'react';
import { CanStage } from './components/CanStage';
import { FlavourChapter } from './components/FlavourChapter';
import { FlavourRail } from './components/FlavourRail';
import { FlavourWorlds } from './components/FlavourWorlds';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { PackBuilder } from './components/PackBuilder';
import { FLAVOURS } from './data/flavours';
import type { CanSceneController } from './three/createCanScene';
import { clamp, computeScrollState } from './utils/choreography';

export default function App() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [inFinale, setInFinale] = useState(false);
  const [stageOpacity, setStageOpacity] = useState(1);
  const [reducedMotion, setReducedMotion] = useState(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  const scrollProgressRef = useRef(0);
  const canApiRef = useRef<CanSceneController | null>(null);
  const worldsUpdaterRef = useRef<((p: number) => void) | null>(null);
  const storyRef = useRef<HTMLDivElement | null>(null);
  const activeIdxRef = useRef(0);
  const inFinaleRef = useRef(false);
  const stageOpacityRef = useRef(1);

  const registerCanApi = useCallback((api: CanSceneController | null) => {
    canApiRef.current = api;
  }, []);

  const registerWorldsUpdater = useCallback((fn: ((p: number) => void) | null) => {
    worldsUpdaterRef.current = fn;
    fn?.(scrollProgressRef.current);
  }, []);

  // Listen to OS reduced motion changes
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('reduced-motion', reducedMotion);
  }, [reducedMotion]);

  // Continuous scroll choreography loop without triggering unnecessary React re-renders
  useEffect(() => {
    let rafId = 0;

    const syncScroll = () => {
      rafId = 0;
      const storyEl = storyRef.current;
      if (!storyEl) return;

      const vh = window.innerHeight || 1;
      const storyTop = storyEl.offsetTop;
      const storyScrollSpan = Math.max(1, storyEl.offsetHeight - vh);
      const rawProgress = (window.scrollY - storyTop) / storyScrollSpan;
      const progress = clamp(rawProgress, 0, 1);

      scrollProgressRef.current = progress;
      canApiRef.current?.setProgress(progress);
      worldsUpdaterRef.current?.(progress);

      const { activeIndex: nextIdx } = computeScrollState(progress, FLAVOURS.length);
      if (nextIdx !== activeIdxRef.current) {
        activeIdxRef.current = nextIdx;
        setActiveIndex(nextIdx);
      }

      // Fade out fixed 3D stage gracefully as visitor scrolls into Finale Pack Builder
      const finaleStart = storyTop + storyEl.offsetHeight - vh * 0.55;
      const fadeProgress = clamp((window.scrollY - finaleStart) / (vh * 0.45), 0, 1);
      const nextOpacity = Number((1 - fadeProgress).toFixed(2));
      const nextInFinale = fadeProgress > 0.35;

      if (Math.abs(nextOpacity - stageOpacityRef.current) >= 0.04 || nextOpacity === 0 || nextOpacity === 1) {
        stageOpacityRef.current = nextOpacity;
        setStageOpacity(nextOpacity);
      }
      if (nextInFinale !== inFinaleRef.current) {
        inFinaleRef.current = nextInFinale;
        setInFinale(nextInFinale);
      }
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = requestAnimationFrame(syncScroll);
      }
    };

    syncScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  const scrollToSection = useCallback(
    (id: string) => {
      const target = document.getElementById(id);
      if (!target) return;
      target.scrollIntoView({
        behavior: reducedMotion ? 'auto' : 'smooth',
        block: 'start',
      });
    },
    [reducedMotion]
  );

  const handleSpinCan = useCallback(() => {
    canApiRef.current?.nudgeSpin(Math.PI * 2);
  }, []);

  return (
    <div
      className="relative min-h-screen w-full"
      data-active-flavour={inFinale ? 'lineup' : FLAVOURS[activeIndex].id}
      data-reduced-motion={reducedMotion ? 'true' : 'false'}
    >
      <Header
        flavours={FLAVOURS}
        activeIndex={activeIndex}
        inFinale={inFinale}
        onSelectFlavour={scrollToSection}
        onGoToLineup={() => scrollToSection('lineup')}
      />

      {/* Fixed multi-plane fruit & color backdrop */}
      <FlavourWorlds
        flavours={FLAVOURS}
        reducedMotion={reducedMotion}
        registerUpdater={registerWorldsUpdater}
      />

      {/* Fixed real 3D Three.js aluminum can choreographed to scroll */}
      <CanStage
        flavours={FLAVOURS}
        activeIndex={activeIndex}
        scrollProgressRef={scrollProgressRef}
        reducedMotion={reducedMotion}
        stageOpacity={stageOpacity}
        registerApi={registerCanApi}
      />

      {/* Desktop right-edge direct flavour jump rail */}
      <FlavourRail
        flavours={FLAVOURS}
        activeIndex={activeIndex}
        inFinale={inFinale}
        onSelect={scrollToSection}
      />

      {/* Main scroll-led story */}
      <main>
        <div ref={storyRef} className="relative">
          {FLAVOURS.map((flavour, idx) => (
            <FlavourChapter
              key={flavour.id}
              flavour={flavour}
              isFirst={idx === 0}
              isLast={idx === FLAVOURS.length - 1}
              nextFlavour={FLAVOURS[idx + 1]}
              onJumpTo={scrollToSection}
              onSpinCan={handleSpinCan}
            />
          ))}
        </div>

        {/* Satisfying Finale: Lineup & Interactive 12-Pack Builder */}
        <PackBuilder onSelectFlavour={scrollToSection} />
      </main>

      <Footer
        flavours={FLAVOURS}
        reducedMotion={reducedMotion}
        onToggleMotion={() => setReducedMotion((prev) => !prev)}
        onSelectFlavour={scrollToSection}
      />
    </div>
  );
}
