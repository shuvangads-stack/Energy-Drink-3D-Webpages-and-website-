import { useEffect, useRef } from 'react';
import type { FlavourSpec } from '../data/flavours';
import { clamp, computeScrollState, lerpHex } from '../utils/choreography';

export interface FlavourWorldsHandle {
  update: (progress: number) => void;
}

interface FlavourWorldsProps {
  flavours: FlavourSpec[];
  reducedMotion: boolean;
  registerUpdater: (fn: ((progress: number) => void) | null) => void;
}

export function FlavourWorlds({
  flavours,
  reducedMotion,
  registerUpdater,
}: FlavourWorldsProps) {
  const bgRef = useRef<HTMLDivElement | null>(null);
  const layerRefs = useRef<Array<HTMLDivElement | null>>([]);
  const ringLeftRef = useRef<HTMLDivElement | null>(null);
  const ringRightRef = useRef<HTMLDivElement | null>(null);
  const reducedRef = useRef(reducedMotion);
  reducedRef.current = reducedMotion;

  useEffect(() => {
    const apply = (progress: number) => {
      const p = clamp(progress, 0, 1);
      const state = computeScrollState(p, flavours.length);
      const fA = flavours[state.fromIndex] ?? flavours[0];
      const fB = flavours[state.toIndex] ?? flavours[0];

      // Continuous world background gradient morph
      if (bgRef.current) {
        const top = lerpHex(fA.palette.bgTop, fB.palette.bgTop, state.blend);
        const bot = lerpHex(fA.palette.bgBottom, fB.palette.bgBottom, state.blend);
        bgRef.current.style.background = `radial-gradient(ellipse 80% 72% at 50% 44%, ${top} 0%, ${bot} 100%)`;
      }

      const rm = reducedRef.current;

      // Cross-fade & multi-plane parallax drift for each art-directed fruit studio world
      const maxIdx = Math.max(1, flavours.length - 1);
      const continuousIdx = p * maxIdx;

      for (let i = 0; i < flavours.length; i++) {
        const el = layerRefs.current[i];
        if (!el) continue;
        const dist = continuousIdx - i;
        const absDist = Math.abs(dist);
        const opacity = clamp(1 - absDist * 1.15, 0, 1);
        const ty = rm ? 0 : dist * -56;
        const scale = rm ? 1 : 1.04 + absDist * 0.06;
        const rot = rm ? 0 : dist * (i % 2 === 0 ? -1.8 : 1.8);

        el.style.opacity = opacity.toFixed(3);
        el.style.transform = `translate3d(0, ${ty.toFixed(1)}px, 0) scale(${scale.toFixed(3)}) rotate(${rot.toFixed(2)}deg)`;
      }

      // Subtle foreground parallax ring/droplet accents strictly along far outer viewport edges
      if (ringLeftRef.current) {
        const ly = rm ? 0 : (p - 0.5) * -140;
        const lr = rm ? 0 : p * 90;
        ringLeftRef.current.style.transform = `translate3d(0, ${ly.toFixed(1)}px, 0) rotate(${lr.toFixed(1)}deg)`;
        ringLeftRef.current.style.borderColor = lerpHex(
          fA.palette.accent,
          fB.palette.accent,
          state.blend
        );
      }
      if (ringRightRef.current) {
        const ry = rm ? 0 : (p - 0.5) * 160;
        const rr = rm ? 0 : p * -75;
        ringRightRef.current.style.transform = `translate3d(0, ${ry.toFixed(1)}px, 0) rotate(${rr.toFixed(1)}deg)`;
        ringRightRef.current.style.borderColor = lerpHex(
          fA.palette.accent,
          fB.palette.accent,
          state.blend
        );
      }
    };

    apply(0);
    registerUpdater(apply);
    return () => registerUpdater(null);
  }, [flavours, registerUpdater]);

  return (
    <div
      className="fixed inset-0 z-0 pointer-events-none overflow-hidden"
      aria-hidden="true"
    >
      {/* Plane 0: Continuously interpolated vitamin studio cyclorama */}
      <div
        ref={bgRef}
        className="absolute inset-0"
        style={{
          background: `radial-gradient(ellipse 80% 72% at 50% 44%, ${flavours[0].palette.bgTop} 0%, ${flavours[0].palette.bgBottom} 100%)`,
        }}
      />

      {/* Plane 1: Art-directed generated fruit studio worlds */}
      {flavours.map((flavour, idx) => (
        <div
          key={flavour.id}
          ref={(node) => {
            layerRefs.current[idx] = node;
          }}
          className="parallax-layer absolute inset-0 flex items-center justify-center"
          style={{ opacity: idx === 0 ? 1 : 0 }}
        >
          <img
            src={flavour.backdropImage}
            alt={flavour.backdropAlt}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover select-none"
            loading={idx === 0 ? 'eager' : 'lazy'}
          />
          {/* Subtle measured center vignette keeps the bright studio cavity clean behind the 3D can */}
          <div
            className="absolute inset-0"
            style={{
              background: `radial-gradient(ellipse 46% 58% at 50% 50%, ${flavour.palette.bgTop}44 0%, transparent 72%)`,
            }}
          />
        </div>
      ))}

      {/* Plane 2: Delicate architectural citrus rings on outer viewport edges for added parallax speed */}
      <div
        ref={ringLeftRef}
        className="parallax-layer hidden lg:block absolute -left-24 bottom-12 w-56 h-56 rounded-full border opacity-20"
      />
      <div
        ref={ringRightRef}
        className="parallax-layer hidden lg:block absolute -right-28 top-16 w-64 h-64 rounded-full border opacity-20"
      />
    </div>
  );
}
