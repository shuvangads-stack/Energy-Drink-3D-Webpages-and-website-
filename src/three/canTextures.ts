import * as THREE from 'three';
import type { FlavourSpec } from '../data/flavours';

const TEX_W = 2048;
const TEX_H = 1024;

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function drawBrushedMetalOverlay(ctx: CanvasRenderingContext2D, strength = 0.055) {
  ctx.save();
  for (let y = 0; y < TEX_H; y += 2) {
    const shade = (Math.sin(y * 0.73) * 0.5 + Math.cos(y * 1.91) * 0.5) * 0.5 + 0.5;
    ctx.fillStyle =
      shade > 0.5
        ? `rgba(255,255,255,${(shade - 0.5) * strength * 2})`
        : `rgba(0,0,0,${(0.5 - shade) * strength * 2})`;
    ctx.fillRect(0, y, TEX_W, 1.5);
  }
  // Subtle metallic specular band hints wrapped vertically
  const sheen = ctx.createLinearGradient(0, 0, TEX_W, 0);
  sheen.addColorStop(0.0, 'rgba(255,255,255,0.08)');
  sheen.addColorStop(0.18, 'rgba(0,0,0,0.08)');
  sheen.addColorStop(0.36, 'rgba(255,255,255,0.16)');
  sheen.addColorStop(0.5, 'rgba(255,255,255,0.04)');
  sheen.addColorStop(0.68, 'rgba(255,255,255,0.18)');
  sheen.addColorStop(0.84, 'rgba(0,0,0,0.09)');
  sheen.addColorStop(1.0, 'rgba(255,255,255,0.08)');
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, TEX_W, TEX_H);
  ctx.restore();
}

function drawMotif(ctx: CanvasRenderingContext2D, flavour: FlavourSpec) {
  ctx.save();
  if (flavour.id === 'blood-orange') {
    // Bold Sicilian citrus sunburst behind front & side wrap
    ctx.translate(TEX_W * 0.5, TEX_H * 0.48);
    for (let i = 0; i < 12; i++) {
      const a0 = (i / 12) * Math.PI * 2;
      const a1 = a0 + (Math.PI * 2) / 24;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, 440, a0, a1);
      ctx.closePath();
      ctx.fillStyle = 'rgba(255, 224, 150, 0.16)';
      ctx.fill();
    }
    ctx.strokeStyle = 'rgba(255, 232, 180, 0.35)';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(0, 0, 290, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, 220, 0, Math.PI * 2);
    ctx.stroke();
    // Stylized citrus wedge arc top-right
    ctx.fillStyle = '#FFD566';
    ctx.globalAlpha = 0.22;
    ctx.beginPath();
    ctx.arc(170, -240, 120, 0.2, Math.PI * 1.15);
    ctx.closePath();
    ctx.fill();
  } else if (flavour.id === 'yuzu') {
    // Crisp kinetic diagonal zest slashes
    ctx.globalAlpha = 0.22;
    ctx.fillStyle = '#142B04';
    for (let i = -2; i < 6; i++) {
      ctx.save();
      ctx.translate(i * 220, 180);
      ctx.rotate(-0.42);
      ctx.fillRect(-35, -360, 46, 980);
      ctx.restore();
    }
    ctx.globalAlpha = 0.32;
    ctx.strokeStyle = '#FFF9C4';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(TEX_W * 0.5, TEX_H * 0.44, 240, 0, Math.PI * 2);
    ctx.stroke();
    // Crisp geometric lime wheel ring
    ctx.lineWidth = 4;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(TEX_W * 0.5 + Math.cos(a) * 165, TEX_H * 0.44 + Math.sin(a) * 165);
      ctx.lineTo(TEX_W * 0.5 + Math.cos(a) * 240, TEX_H * 0.44 + Math.sin(a) * 240);
      ctx.stroke();
    }
  } else if (flavour.id === 'berry') {
    // Layered translucent botanical hibiscus petals
    const cx = TEX_W * 0.5;
    const cy = TEX_H * 0.47;
    for (let i = 0; i < 5; i++) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate((i / 5) * Math.PI * 2 - 0.3);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(-110, -140, -150, -300, 0, -340);
      ctx.bezierCurveTo(150, -300, 110, -140, 0, 0);
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,190,220,0.18)' : 'rgba(60,5,35,0.22)';
      ctx.fill();
      ctx.restore();
    }
    // Floating berry circles at periphery
    ctx.fillStyle = 'rgba(255, 224, 238, 0.22)';
    const dots = [
      [180, 260, 44],
      [220, 320, 32],
      [820, 660, 48],
      [865, 595, 30],
      [780, 250, 26],
      [250, 690, 36],
    ];
    for (const [dx, dy, dr] of dots) {
      ctx.beginPath();
      ctx.arc(dx, dy, dr, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // Mango Passion sweeping golden liquid ribbons
    ctx.globalAlpha = 0.28;
    ctx.fillStyle = '#FFF7C2';
    ctx.beginPath();
    ctx.moveTo(0, 610);
    ctx.bezierCurveTo(280, 420, 680, 740, TEX_W, 520);
    ctx.lineTo(TEX_W, 710);
    ctx.bezierCurveTo(700, 860, 300, 560, 0, 740);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#C94800';
    ctx.globalAlpha = 0.18;
    ctx.beginPath();
    ctx.moveTo(0, 280);
    ctx.bezierCurveTo(320, 120, 660, 390, TEX_W, 200);
    ctx.lineTo(TEX_W, 340);
    ctx.bezierCurveTo(660, 510, 320, 260, 0, 410);
    ctx.closePath();
    ctx.fill();

    // Passionfruit seed speckles framing lower corners
    ctx.globalAlpha = 0.22;
    ctx.fillStyle = '#3B1800';
    for (let i = 0; i < 24; i++) {
      const sx = 120 + ((i * 79) % 784);
      const sy = 690 + Math.sin(i * 1.4) * 90;
      ctx.beginPath();
      ctx.ellipse(sx, sy, 8, 12, i * 0.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawCondensationHighlights(ctx: CanvasRenderingContext2D, seed: number) {
  ctx.save();
  let s = seed * 16807;
  const rand = () => {
    s = (s * 48271) % 2147483647;
    return (s - 1) / 2147483646;
  };
  for (let i = 0; i < 160; i++) {
    const x = rand() * TEX_W;
    const y = 80 + rand() * (TEX_H - 160);
    const r = 1.6 + rand() * 3.8;
    // Realistic subtle chilled micro-condensation dots (fine dark shadow crescent + tiny pinhole glint)
    ctx.fillStyle = 'rgba(0,0,0,0.14)';
    ctx.beginPath();
    ctx.ellipse(x + 0.8, y + 1.8, r * 0.85, r * 1.05, 0, 0, Math.PI * 2);
    ctx.fill();
    const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.05, x, y, r * 0.95);
    g.addColorStop(0, 'rgba(255,255,255,0.42)');
    g.addColorStop(0.32, 'rgba(255,255,255,0.08)');
    g.addColorStop(1, 'rgba(255,255,255,0.0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(x, y, r * 0.84, r * 1.04, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawBarcode(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, color: string) {
  ctx.save();
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  drawRoundedRect(ctx, x, y, w, h, 8);
  ctx.fill();
  ctx.fillStyle = color;
  let cx = x + 12;
  const maxX = x + w - 12;
  let idx = 0;
  while (cx < maxX - 4) {
    const bw = [2, 4, 2, 6, 3, 2, 5, 3, 2, 4][idx % 10];
    ctx.fillRect(cx, y + 10, bw, h - 28);
    cx += bw + [3, 2, 4, 2, 3][idx % 5];
    idx++;
  }
  ctx.font = '600 12px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('5 060942 881034', x + w / 2, y + h - 5);
  ctx.restore();
}

function drawBackLabel(ctx: CanvasRenderingContext2D, flavour: FlavourSpec) {
  // Seam is split cleanly at x=0 and x=TEX_W so rotating the can shows real back packaging
  const drawHalf = (offsetX: number) => {
    ctx.save();
    ctx.translate(offsetX, 0);
    ctx.fillStyle = flavour.palette.canText;
    ctx.globalAlpha = 0.85;
    ctx.textAlign = 'left';

    ctx.font = '700 22px "Barlow Condensed", "Arial Narrow", sans-serif';
    ctx.fillText('NUTRITION FACTS', 28, 250);
    ctx.font = '500 16px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Per 330 ml chilled can', 28, 276);

    ctx.strokeStyle = flavour.palette.canText;
    ctx.globalAlpha = 0.35;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(28, 290);
    ctx.lineTo(190, 290);
    ctx.stroke();

    ctx.globalAlpha = 0.88;
    const rows = [
      ['Energy', `${flavour.metrics.calories} kcal`],
      ['Sugar', `${flavour.metrics.sugarG} g`],
      ['Caffeine', `${flavour.metrics.caffeineMg} mg`],
      ['Vitamin C', `${flavour.metrics.vitaminCPct}% NRV`],
      ['Vitamin B12', `${flavour.metrics.vitaminB12Pct}% NRV`],
      ['Electrolytes', `${flavour.metrics.electrolytesMg} mg`],
    ];
    let ry = 324;
    for (const [label, val] of rows) {
      ctx.font = '500 15px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(label, 28, ry);
      ctx.font = '600 15px "JetBrains Mono", monospace';
      ctx.textAlign = 'right';
      ctx.fillText(val, 186, ry);
      ctx.textAlign = 'left';
      ry += 30;
    }

    ctx.globalAlpha = 0.72;
    ctx.font = '500 13px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Sparkling water, natural', 28, 540);
    ctx.fillText('botanical extracts, vitamins', 28, 560);
    ctx.fillText('B6, B12 & C, green tea', 28, 580);
    ctx.fillText('caffeine, sea salt.', 28, 600);

    drawBarcode(ctx, 24, 650, 152, 92, '#1A110D');
    ctx.restore();
  };

  drawHalf(0);

  // Also small editorial stamp on the opposite back shoulder (right side near seam)
  ctx.save();
  ctx.fillStyle = flavour.palette.canText;
  ctx.globalAlpha = 0.85;
  ctx.textAlign = 'right';
  ctx.font = '800 42px "Barlow Condensed", "Arial Narrow", sans-serif';
  ctx.fillText('PEPP', TEX_W - 28, 268);
  ctx.font = '600 15px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('SPARKLING BOTANICAL', TEX_W - 28, 294);
  ctx.fillText('ENERGY · ZERO SUGAR', TEX_W - 28, 316);
  ctx.globalAlpha = 0.72;
  ctx.font = '500 14px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(flavour.worldTitle, TEX_W - 28, 370);
  ctx.fillText('Store chilled · Recycle can', TEX_W - 28, 396);
  ctx.fillText('120 mg natural caffeine', TEX_W - 28, 422);
  ctx.globalAlpha = 0.9;
  ctx.font = '600 22px "JetBrains Mono", monospace';
  ctx.fillText('330 ml', TEX_W - 28, 725);
  ctx.font = '500 14px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('11.1 FL OZ', TEX_W - 28, 748);
  ctx.restore();
}

export function createCanLabelTexture(
  flavour: FlavourSpec,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = TEX_W;
  canvas.height = TEX_H;
  const ctx = canvas.getContext('2d')!;

  // Rich metallic-inspired gradient base
  const grad = ctx.createLinearGradient(0, 0, TEX_W, TEX_H);
  grad.addColorStop(0, flavour.palette.canSecondary);
  grad.addColorStop(0.45, flavour.palette.canPrimary);
  grad.addColorStop(0.75, flavour.palette.canPrimary);
  grad.addColorStop(1, flavour.palette.canSecondary);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, TEX_W, TEX_H);

  // Subtle top & bottom dark collar bands for grounded packaging contrast
  const topBand = ctx.createLinearGradient(0, 0, 0, 140);
  topBand.addColorStop(0, flavour.palette.canStrip);
  topBand.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.save();
  ctx.globalAlpha = 0.42;
  ctx.fillStyle = topBand;
  ctx.fillRect(0, 0, TEX_W, 140);
  ctx.restore();

  const botBand = ctx.createLinearGradient(0, TEX_H - 170, 0, TEX_H);
  botBand.addColorStop(0, 'rgba(0,0,0,0)');
  botBand.addColorStop(1, flavour.palette.canStrip);
  ctx.save();
  ctx.globalAlpha = 0.58;
  ctx.fillStyle = botBand;
  ctx.fillRect(0, TEX_H - 170, TEX_W, 170);
  ctx.restore();

  // Art-directed flavour graphic motif
  drawMotif(ctx, flavour);

  // Front crisp metallic collar stripe
  ctx.fillStyle = flavour.palette.canStrip;
  ctx.fillRect(0, 62, TEX_W, 14);
  ctx.fillStyle = flavour.palette.canAccent;
  ctx.fillRect(0, 76, TEX_W, 5);

  // Top center micro brand kicker on the front face
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = flavour.palette.canText;
  ctx.globalAlpha = 0.92;
  ctx.font = '700 22px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('SPARKLING VITAMIN ENERGY', TEX_W * 0.5, 168);

  // Thin crisp hairline divider
  ctx.globalAlpha = 0.45;
  ctx.fillRect(TEX_W * 0.5 - 120, 186, 240, 2);

  // Hero iconic tilted wordmark "PEPP" centered dead on front (+Z)
  ctx.save();
  ctx.translate(TEX_W * 0.5, 446);
  ctx.rotate(-0.075);

  // Tactile shadow behind embossed lettering
  ctx.font = 'italic 800 198px "Barlow Condensed", "Arial Narrow", sans-serif';
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.fillText('PEPP', 7, 10);

  // Main high-contrast wordmark
  ctx.fillStyle = flavour.palette.canText;
  ctx.fillText('PEPP', 0, 0);

  // Crisp lightning-drop accent spark beside last letter
  ctx.fillStyle = flavour.palette.canAccent;
  ctx.beginPath();
  ctx.moveTo(176, -148);
  ctx.lineTo(146, -92);
  ctx.lineTo(172, -92);
  ctx.lineTo(154, -44);
  ctx.lineTo(202, -108);
  ctx.lineTo(172, -108);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Crisp flavour nameplate block directly below wordmark
  ctx.globalAlpha = 1;
  ctx.fillStyle = flavour.palette.canStrip;
  drawRoundedRect(ctx, TEX_W * 0.5 - 205, 514, 410, 80, 12);
  ctx.fill();
  ctx.strokeStyle = flavour.palette.canAccent;
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.fillStyle = flavour.palette.canAccent;
  ctx.font = '800 46px "Barlow Condensed", "Arial Narrow", sans-serif';
  ctx.fillText(flavour.shortName.toUpperCase(), TEX_W * 0.5, 570);

  // Punchy functional benefit line
  ctx.fillStyle = flavour.palette.canText;
  ctx.globalAlpha = 0.96;
  ctx.font = '700 25px "JetBrains Mono", monospace';
  ctx.fillText('120MG CAFFEINE · 0G SUGAR', TEX_W * 0.5, 656);

  ctx.globalAlpha = 0.88;
  ctx.font = '600 22px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('VITAMIN B6 · B12 · C · ELECTROLYTES', TEX_W * 0.5, 694);

  // Lower accent ring & volume callout
  ctx.globalAlpha = 0.55;
  ctx.fillStyle = flavour.palette.canAccent;
  ctx.fillRect(TEX_W * 0.5 - 105, 730, 210, 3);

  ctx.globalAlpha = 0.96;
  ctx.fillStyle = flavour.palette.canText;
  ctx.font = '800 46px "Barlow Condensed", "Arial Narrow", sans-serif';
  ctx.fillText('330 ml', TEX_W * 0.5, 816);
  ctx.font = '600 18px "Plus Jakarta Sans", sans-serif';
  ctx.globalAlpha = 0.86;
  ctx.fillText('11.1 FL OZ  ·  BEST CHILLED', TEX_W * 0.5, 848);

  // Subtle metallic rim trim band at bottom
  ctx.globalAlpha = 1;
  ctx.fillStyle = flavour.palette.canAccent;
  ctx.fillRect(0, TEX_H - 96, TEX_W, 5);
  ctx.restore();

  // Authentic side/back label details
  drawBackLabel(ctx, flavour);

  // Subtle horizontal brushed-aluminum micro-grain & vertical softbox specular sheen
  drawBrushedMetalOverlay(ctx, 0.055);

  // Fine printed mist / micro-droplet shimmer baked delicately underneath 3D droplets
  drawCondensationHighlights(ctx, flavour.index + 17);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.anisotropy = Math.min(8, maxAnisotropy);
  texture.needsUpdate = true;
  return texture;
}

export function createCanBumpAndRoughnessMaps(maxAnisotropy: number): {
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
} {
  const w = 1024;
  const h = 512;
  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = w;
  bumpCanvas.height = h;
  const bCtx = bumpCanvas.getContext('2d')!;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = w;
  roughCanvas.height = h;
  const rCtx = roughCanvas.getContext('2d')!;

  // Base brushed aluminum micro-relief
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, w, h);

  // Base satin aluminum wrap roughness (~0.38 -> 97/255)
  rCtx.fillStyle = 'rgb(98,98,98)';
  rCtx.fillRect(0, 0, w, h);

  for (let y = 0; y < h; y++) {
    const v = 122 + Math.round((Math.sin(y * 1.13) + Math.cos(y * 2.41)) * 4);
    bCtx.fillStyle = `rgb(${v},${v},${v})`;
    bCtx.fillRect(0, y, w, 1);

    const rv = 90 + Math.round((Math.sin(y * 0.91) + 1) * 10);
    rCtx.fillStyle = `rgb(${rv},${rv},${rv})`;
    rCtx.fillRect(0, y, w, 1);
  }

  // Delicate crisp micro-condensation dots (small realistic chilled dew)
  let s = 4219;
  const rand = () => {
    s = (s * 48271) % 2147483647;
    return (s - 1) / 2147483646;
  };
  for (let i = 0; i < 320; i++) {
    const x = rand() * w;
    const y = rand() * h;
    const rad = 1.0 + rand() * 2.3;

    const bg = bCtx.createRadialGradient(x, y, 0, x, y, rad);
    bg.addColorStop(0, '#ededed');
    bg.addColorStop(0.7, '#a8a8a8');
    bg.addColorStop(1, 'rgba(128,128,128,0)');
    bCtx.fillStyle = bg;
    bCtx.beginPath();
    bCtx.ellipse(x, y, rad * 0.95, rad * 1.15, 0, 0, Math.PI * 2);
    bCtx.fill();

    // Crisp glossy dew speck
    rCtx.fillStyle = 'rgb(28,28,28)';
    rCtx.beginPath();
    rCtx.ellipse(x, y, rad * 0.95, rad * 1.15, 0, 0, Math.PI * 2);
    rCtx.fill();
  }

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.ClampToEdgeWrapping;
  bumpMap.anisotropy = Math.min(4, maxAnisotropy);

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.ClampToEdgeWrapping;
  roughnessMap.anisotropy = Math.min(4, maxAnisotropy);

  return { bumpMap, roughnessMap };
}

export function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(size / 2, size / 2, 10, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(20,10,5,0.42)');
  grad.addColorStop(0.45, 'rgba(20,10,5,0.18)');
  grad.addColorStop(1, 'rgba(20,10,5,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
