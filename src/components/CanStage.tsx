import { useEffect, useRef, useState } from 'react';
import type { FlavourSpec } from '../data/flavours';
import { createCanScene, type CanSceneController } from '../three/createCanScene';

interface CanStageProps {
  flavours: FlavourSpec[];
  activeIndex: number;
  scrollProgressRef: React.MutableRefObject<number>;
  reducedMotion: boolean;
  /** Fades the fixed 3D can gracefully out as visitor enters the Finale Pack Builder */
  stageOpacity: number;
  registerApi?: (api: CanSceneController | null) => void;
}

export function CanStage({
  flavours,
  activeIndex,
  scrollProgressRef,
  reducedMotion,
  stageOpacity,
  registerApi,
}: CanStageProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const controllerRef = useRef<CanSceneController | null>(null);
  const registerRef = useRef(registerApi);
  registerRef.current = registerApi;
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    const el = mountRef.current;
    if (!el) return;

    let ctrl: CanSceneController | null = null;
    try {
      ctrl = createCanScene(el, flavours, () => setWebglFailed(true));
      controllerRef.current = ctrl;
      ctrl.setProgress(scrollProgressRef.current);
      ctrl.setReducedMotion(reducedMotion);
      registerRef.current?.(ctrl);
    } catch {
      setWebglFailed(true);
    }

    return () => {
      registerRef.current?.(null);
      ctrl?.dispose();
      controllerRef.current = null;
    };
    // Mount WebGL renderer once; updates flow through mutable refs & controller API
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    controllerRef.current?.setReducedMotion(reducedMotion);
  }, [reducedMotion]);

  useEffect(() => {
    if (reducedMotion) return;
    const onPointerMove = (e: PointerEvent) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = (e.clientY / window.innerHeight) * 2 - 1;
      controllerRef.current?.setPointerOffset(nx, ny);
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    return () => window.removeEventListener('pointermove', onPointerMove);
  }, [reducedMotion]);

  const activeFlavour = flavours[activeIndex] ?? flavours[0];

  return (
    <div
      className="fixed inset-0 z-10 pointer-events-none transition-opacity duration-500 ease-out"
      style={{ opacity: stageOpacity }}
      aria-hidden="true"
      data-testid="can-stage"
      data-active-flavour={activeFlavour.id}
    >
      {webglFailed ? (
        <div className="w-full h-full flex items-center justify-center">
          <div
            className="w-52 h-[22rem] rounded-3xl shadow-2xl flex flex-col items-center justify-center p-6 text-center transition-colors duration-500"
            style={{
              background: `linear-gradient(155deg, ${activeFlavour.palette.canSecondary}, ${activeFlavour.palette.canPrimary})`,
              color: activeFlavour.palette.canText,
            }}
          >
            <span className="font-display italic font-extrabold text-6xl tracking-tight leading-none">
              PEPP
            </span>
            <span className="mt-3 text-xs font-semibold tracking-wider uppercase opacity-90">
              {activeFlavour.shortName}
            </span>
            <span className="mt-4 font-mono text-[11px] opacity-80 tabular-nums">
              120 mg caffeine · 0 g sugar
            </span>
          </div>
        </div>
      ) : (
        <div ref={mountRef} className="w-full h-full" />
      )}
    </div>
  );
}
