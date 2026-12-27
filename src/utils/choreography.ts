export interface ScrollChoreographyState {
  /** Index of the closest dominant flavour world (0..count-1) */
  activeIndex: number;
  /** Lower bounding flavour index for smooth blending */
  fromIndex: number;
  /** Upper bounding flavour index for smooth blending */
  toIndex: number;
  /** 0..1 smooth blend from fromIndex to toIndex */
  blend: number;
  /** Clamped overall normalized progress 0..1 across flavour chapters */
  normalized: number;
}

export interface CanPose {
  posX: number;
  posY: number;
  posZ: number;
  rotX: number;
  rotY: number;
  rotZ: number;
  scale: number;
  fromIndex: number;
  toIndex: number;
  blend: number;
  activeIndex: number;
}

export interface PackTotals {
  totalCans: number;
  remaining: number;
  isFull: boolean;
  isOver: boolean;
  subtotal: number;
  totalCaffeineMg: number;
  avgCalories: number;
  savingsPercent: number;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function smoothstep(edge0: number, edge1: number, x: number): number {
  if (edge0 === edge1) return x < edge0 ? 0 : 1;
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

/** Smoothly eases progress near chapter centers so each flavour has a poised resting pause */
export function easeStopPlateau(localT: number): number {
  const t = clamp(localT, 0, 1);
  return smoothstep(0.14, 0.86, t);
}

export function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '').trim();
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return [255, 255, 255];
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

export function lerpHex(hexA: string, hexB: string, t: number): string {
  const k = clamp(t, 0, 1);
  const [r1, g1, b1] = hexToRgb(hexA);
  const [r2, g2, b2] = hexToRgb(hexB);
  const r = Math.round(lerp(r1, r2, k));
  const g = Math.round(lerp(g1, g2, k));
  const b = Math.round(lerp(b1, b2, k));
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
}

/**
 * Given normalized progress across all flavour worlds (0..1), compute discrete
 * active index and continuous transition blend between adjacent worlds.
 */
export function computeScrollState(
  progress: number,
  flavourCount: number
): ScrollChoreographyState {
  const count = Math.max(1, flavourCount);
  const normalized = clamp(progress, 0, 1);
  if (count === 1) {
    return { activeIndex: 0, fromIndex: 0, toIndex: 0, blend: 0, normalized };
  }

  const scaled = normalized * (count - 1);
  const fromIndex = Math.min(count - 2, Math.floor(scaled));
  const toIndex = fromIndex + 1;
  const rawLocal = scaled - fromIndex;
  const blend = easeStopPlateau(rawLocal);
  const activeIndex = Math.min(count - 1, Math.round(scaled));

  return {
    activeIndex,
    fromIndex,
    toIndex,
    blend,
    normalized,
  };
}

/**
 * Computes the choreographed 3D position, rotation, and scale for the hero aluminum can
 * as the visitor scrolls continuously through the flavour chapters.
 *
 * Resting horizontal offsets counterbalance each chapter's copy side (even chapters push
 * can right, odd chapters push can left) on desktop viewports.
 */
export function computeCanChoreography(
  progress: number,
  flavourCount: number,
  isMobile: boolean,
  reducedMotion: boolean
): CanPose {
  const state = computeScrollState(progress, flavourCount);
  const { fromIndex, toIndex, blend, activeIndex } = state;

  // Alternate horizontal poise: index 0 -> right, 1 -> left, 2 -> right, 3 -> left
  const sideFor = (idx: number) => (idx % 2 === 0 ? 1 : -1);
  const xAmp = isMobile ? 0 : 0.92;
  const targetXFrom = sideFor(fromIndex) * xAmp;
  const targetXTo = sideFor(toIndex) * xAmp;

  // Slight dramatic arc during the transition between chapters
  const transitPulse = Math.sin(blend * Math.PI);

  if (reducedMotion) {
    return {
      posX: lerp(targetXFrom, targetXTo, blend > 0.5 ? 1 : 0),
      posY: isMobile ? 0.94 : -0.06,
      posZ: 0,
      rotX: 0.08,
      rotY: -0.18 * (activeIndex % 2 === 0 ? 1 : -1),
      rotZ: 0,
      scale: isMobile ? 0.54 : 0.88,
      fromIndex,
      toIndex,
      blend: blend > 0.5 ? 1 : 0,
      activeIndex,
    };
  }

  const posX = lerp(targetXFrom, targetXTo, blend);
  const posY = (isMobile ? 0.94 : -0.08) + transitPulse * (isMobile ? 0.10 : 0.18);
  const posZ = transitPulse * 0.42;

  // Full exhilarating 360-degree turn between every flavour stop so label faces forward cleanly at stops
  const baseSpin = (fromIndex + blend) * Math.PI * 2;
  const facingBias = lerp(sideFor(fromIndex), sideFor(toIndex), blend) * -0.14;
  const rotY = baseSpin + facingBias;

  // Gentle dynamic tilt through studio light sweeps
  const tiltFor = (idx: number) => (idx % 2 === 0 ? -0.09 : 0.09);
  const rotZ = lerp(tiltFor(fromIndex), tiltFor(toIndex), blend) + transitPulse * 0.06 * sideFor(fromIndex);
  const rotX = 0.09 + transitPulse * 0.15;

  const scale = (isMobile ? 0.54 : 0.88) + transitPulse * 0.06;

  return {
    posX,
    posY,
    posZ,
    rotX,
    rotY,
    rotZ,
    scale,
    fromIndex,
    toIndex,
    blend,
    activeIndex,
  };
}

export function computePackTotals(
  counts: Record<string, number>,
  caffeinePerCan: number,
  caloriesById: Record<string, number>,
  pricePerCan: number,
  targetPackSize: number
): PackTotals {
  let totalCans = 0;
  let totalCalories = 0;

  for (const [id, rawCount] of Object.entries(counts)) {
    const qty = Math.max(0, Math.floor(rawCount || 0));
    totalCans += qty;
    totalCalories += qty * (caloriesById[id] ?? 15);
  }

  const remaining = Math.max(0, targetPackSize - totalCans);
  const isFull = totalCans === targetPackSize;
  const isOver = totalCans > targetPackSize;
  const discountRate = totalCans >= targetPackSize ? 0.12 : 0;
  const subtotal = Number((totalCans * pricePerCan * (1 - discountRate)).toFixed(2));
  const avgCalories = totalCans > 0 ? Math.round(totalCalories / totalCans) : 0;

  return {
    totalCans,
    remaining,
    isFull,
    isOver,
    subtotal,
    totalCaffeineMg: totalCans * caffeinePerCan,
    avgCalories,
    savingsPercent: Math.round(discountRate * 100),
  };
}

export function validateReservationEmail(email: string): { valid: boolean; error: string } {
  const trimmed = email.trim();
  if (!trimmed) {
    return { valid: false, error: 'Enter your email address to reserve this pack.' };
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  if (!emailRegex.test(trimmed)) {
    return { valid: false, error: 'Please enter a valid email address (for example, name@domain.com).' };
  }
  return { valid: true, error: '' };
}
