import {
  applyEasing,
  hexAlpha,
  LogoConfig,
  ProductPresetKey,
  Ripple,
  ScenarioFXState,
  SceneItem,
  SceneType,
  StudioConfig,
  WorldConfig,
  WORLDS,
} from '../types/studio';

export interface ActiveWorldPalette extends WorldConfig {
  accent: string;
  text: string;
}

export function getActiveWorld(config: StudioConfig): ActiveWorldPalette {
  const base = WORLDS[config.world] || WORLDS.noir;
  return {
    ...base,
    accent: config.identity.accentOverride || base.accent,
    text: config.identity.textOverride || base.text,
  };
}

export function drawHeroPreview(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  now: number,
  worldKey: keyof typeof WORLDS,
  pointerX: number,
  pointerY: number
) {
  const w = WORLDS[worldKey] || WORLDS.noir;
  const g = ctx.createLinearGradient(0, 0, width, height);
  g.addColorStop(0, w.bg0);
  g.addColorStop(0.55, w.bg1);
  g.addColorStop(1, w.bg0);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, width, height);

  // Volumetric orb
  const ox = 450 + Math.sin(now * 0.0006) * 180 + pointerX * 55;
  const oy = 460 + Math.cos(now * 0.0005) * 150 + pointerY * 55;
  const orb = ctx.createRadialGradient(ox, oy, 0, ox, oy, 360);
  orb.addColorStop(0, hexAlpha(w.accent, 0.35));
  orb.addColorStop(1, hexAlpha(w.accent, 0));
  ctx.fillStyle = orb;
  ctx.fillRect(0, 0, width, height);

  // Pedestal rings
  ctx.save();
  ctx.strokeStyle = hexAlpha(w.accent, 0.5);
  ctx.lineWidth = 3;
  for (let r = 0; r < 3; r++) {
    const rad = 140 + r * 55 + Math.sin(now * 0.002 + r) * 8;
    ctx.beginPath();
    ctx.ellipse(450 + pointerX * 12, 740 + pointerY * 8, rad, rad * 0.25, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();

  // Floating Chrono Watch
  const py = 500 + Math.sin(now * 0.0022) * 14 + pointerY * 16;
  const px = 450 + pointerX * 24;
  ctx.save();
  ctx.translate(px, py);
  ctx.rotate(pointerX * 0.12);
  ctx.shadowColor = hexAlpha(w.accent, 0.5);
  ctx.shadowBlur = 35;
  ctx.fillStyle = '#1B1713';
  ctx.beginPath();
  ctx.roundRect(-52, -190, 104, 380, 22);
  ctx.fill();
  ctx.fillStyle = w.accent;
  ctx.beginPath();
  ctx.arc(0, 0, 118, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#0F0D0B';
  ctx.beginPath();
  ctx.arc(0, 0, 100, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(-34, -46);
  ctx.stroke();
  ctx.strokeStyle = w.accent;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(54, -22);
  ctx.stroke();
  ctx.restore();

  // Title
  ctx.fillStyle = w.text;
  ctx.textAlign = 'center';
  ctx.font = 'bold 56px Cairo';
  ctx.fillText('CHRONO X', 450, 130);
  ctx.font = 'bold 24px Cairo';
  ctx.fillStyle = w.accent;
  ctx.fillText('NOIR MOTION STUDIO', 450, 945);
}

export const DEMO_CHAPTERS = [
  {
    title: '01 · رفع المنتج وبناء الهوية واللوغو',
    shortTitle: 'رفع المنتج واللوغو',
    time: '01 · 00:00',
    sub: 'اسحب شعارك التفاعلي وحدد ألوان العلامة',
    accent: '#8ED5FF',
    bg: '#0A1219',
  },
  {
    title: '02 · تصميم خطوات الحملة والخط الزمني',
    shortTitle: 'تصميم خطوات الحملة',
    time: '02 · 00:04',
    sub: 'خصّص العنوان، النص، والصورة لكل مشهد',
    accent: '#38BDF8',
    bg: '#0B1622',
  },
  {
    title: '03 · التفاعل الحي والمؤثرات السينمائية',
    shortTitle: 'التفاعل والمؤثرات الحية',
    time: '03 · 00:08',
    sub: 'تتبع الماوس، تحطيم الجليد، وشحن البوابة',
    accent: '#00E5FF',
    bg: '#0E0D24',
  },
  {
    title: '04 · الإعلان النهائي جاهز للإطلاق',
    shortTitle: 'إطلاق الإعلان النهائي',
    time: '04 · 00:12',
    sub: 'دقة 1080×1350 بمعدل 60 إطار/ثانية',
    accent: '#EDBF73',
    bg: '#14100B',
  },
];

export function drawStudioDemoFrame(
  dctx: CanvasRenderingContext2D,
  now: number,
  chIdx: number,
  chP: number
) {
  const ch = DEMO_CHAPTERS[chIdx] || DEMO_CHAPTERS[0];

  const g = dctx.createLinearGradient(0, 0, 1280, 720);
  g.addColorStop(0, '#0A0F12');
  g.addColorStop(1, ch.bg);
  dctx.fillStyle = g;
  dctx.fillRect(0, 0, 1280, 720);

  // Miniature Studio Shell inside Video
  dctx.strokeStyle = '#3E484F';
  dctx.lineWidth = 2;
  dctx.fillStyle = '#171C20';
  dctx.beginPath();
  dctx.roundRect(48, 36, 1184, 590, 16);
  dctx.fill();
  dctx.stroke();

  // Top miniature bar
  dctx.fillStyle = '#1B2024';
  dctx.fillRect(50, 38, 1180, 48);
  dctx.fillStyle = ch.accent;
  dctx.beginPath();
  dctx.roundRect(1140, 48, 28, 28, 6);
  dctx.fill();
  dctx.fillStyle = '#DEE3E8';
  dctx.font = 'bold 16px Cairo';
  dctx.textAlign = 'right';
  dctx.fillText('NOIR STUDIO · LIVE WORKFLOW', 1126, 68);

  // Right Inspector Panel inside Demo
  dctx.fillStyle = '#1B2024';
  dctx.fillRect(880, 86, 350, 538);
  dctx.strokeStyle = '#3E484F';
  dctx.beginPath();
  dctx.moveTo(880, 86);
  dctx.lineTo(880, 624);
  dctx.stroke();

  for (let r = 0; r < 4; r++) {
    const activeRow = r === chIdx;
    dctx.fillStyle = activeRow ? hexAlpha(ch.accent, 0.16) : '#252B2E';
    dctx.strokeStyle = activeRow ? ch.accent : '#3E484F';
    dctx.lineWidth = activeRow ? 2 : 1;
    dctx.beginPath();
    dctx.roundRect(904, 112 + r * 92, 302, 72, 10);
    dctx.fill();
    dctx.stroke();
    dctx.fillStyle = activeRow ? ch.accent : '#BDC8D1';
    dctx.font = 'bold 16px Cairo';
    dctx.textAlign = 'right';
    dctx.fillText(DEMO_CHAPTERS[r].title, 1188, 146 + r * 92);
    dctx.fillStyle = '#87929A';
    dctx.font = '13px Cairo';
    dctx.fillText(DEMO_CHAPTERS[r].sub, 1188, 170 + r * 92);
  }

  // Center Stage Preview inside Demo
  dctx.fillStyle = '#0A0F12';
  dctx.beginPath();
  dctx.roundRect(260, 106, 420, 440, 14);
  dctx.fill();
  dctx.strokeStyle = hexAlpha(ch.accent, 0.5);
  dctx.lineWidth = 2;
  dctx.stroke();

  const sg = dctx.createRadialGradient(470, 326, 0, 470, 326, 210);
  sg.addColorStop(0, hexAlpha(ch.accent, 0.35));
  sg.addColorStop(1, hexAlpha(ch.accent, 0));
  dctx.fillStyle = sg;
  dctx.fillRect(260, 106, 420, 440);

  if (chIdx === 0) {
    const drop = Math.min(1, chP * 1.8);
    const logoY = 148 + (1 - drop) * -35;
    dctx.strokeStyle = ch.accent;
    dctx.lineWidth = 3;
    dctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3 - Math.PI / 6;
      const hx = 470 + Math.cos(a) * 24;
      const hy = logoY + Math.sin(a) * 24;
      if (i === 0) dctx.moveTo(hx, hy);
      else dctx.lineTo(hx, hy);
    }
    dctx.closePath();
    dctx.stroke();
    dctx.fillStyle = '#FFFFFF';
    dctx.font = 'bold 15px Cairo';
    dctx.textAlign = 'center';
    dctx.fillText('NX', 470, logoY + 5);
  } else if (chIdx === 2) {
    dctx.save();
    dctx.strokeStyle = ch.accent;
    dctx.lineWidth = 4;
    dctx.beginPath();
    dctx.ellipse(470, 326, 130 + Math.sin(now * 0.006) * 18, 95, now * 0.001, 0, Math.PI * 2);
    dctx.stroke();
    dctx.restore();
  } else if (chIdx === 3) {
    dctx.fillStyle = ch.accent;
    dctx.beginPath();
    dctx.roundRect(390, 488, 160, 32, 16);
    dctx.fill();
    dctx.fillStyle = '#00354A';
    dctx.font = 'bold 14px Cairo';
    dctx.textAlign = 'center';
    dctx.fillText('جاهز للنشر · 60 FPS', 470, 509);
  }

  // Product Watch Icon in Stage
  dctx.save();
  dctx.translate(470, 330 + Math.sin(now * 0.003) * 8);
  dctx.rotate(chIdx === 2 ? Math.sin(now * 0.004) * 0.16 : 0);
  dctx.fillStyle = '#1B2024';
  dctx.beginPath();
  dctx.roundRect(-24, -95, 48, 190, 12);
  dctx.fill();
  dctx.fillStyle = ch.accent;
  dctx.beginPath();
  dctx.arc(0, 0, 56, 0, Math.PI * 2);
  dctx.fill();
  dctx.fillStyle = '#0A0F12';
  dctx.beginPath();
  dctx.arc(0, 0, 46, 0, Math.PI * 2);
  dctx.fill();
  dctx.strokeStyle = '#FFFFFF';
  dctx.lineWidth = 3;
  dctx.beginPath();
  dctx.moveTo(0, 0);
  dctx.lineTo(-16, -22);
  dctx.stroke();
  dctx.strokeStyle = ch.accent;
  dctx.lineWidth = 2;
  dctx.beginPath();
  dctx.moveTo(0, 0);
  dctx.lineTo(24, -10);
  dctx.stroke();
  dctx.restore();

  // Miniature Timeline Strip
  dctx.fillStyle = '#1B2024';
  dctx.fillRect(72, 562, 784, 48);
  for (let c = 0; c < 3; c++) {
    const activeClip = chIdx === 1 ? Math.floor(chP * 3) === c : c === 0;
    dctx.fillStyle = activeClip ? hexAlpha(ch.accent, 0.28) : '#252B2E';
    dctx.strokeStyle = activeClip ? ch.accent : '#3E484F';
    dctx.lineWidth = 1.5;
    dctx.beginPath();
    dctx.roundRect(88 + c * 252, 570, 236, 32, 6);
    dctx.fill();
    dctx.stroke();
  }

  // Animated Pointer Cursor
  const curX = 470 + Math.cos(now * 0.002) * 140;
  const curY = 320 + Math.sin(now * 0.0025) * 90;
  dctx.fillStyle = '#FFFFFF';
  dctx.beginPath();
  dctx.moveTo(curX, curY);
  dctx.lineTo(curX + 14, curY + 10);
  dctx.lineTo(curX + 5, curY + 16);
  dctx.closePath();
  dctx.fill();

  // Bottom Caption Bar
  dctx.fillStyle = 'rgba(10, 15, 18, 0.85)';
  dctx.fillRect(48, 642, 1184, 52);
  dctx.fillStyle = ch.accent;
  dctx.font = 'bold 20px Cairo';
  dctx.textAlign = 'right';
  dctx.fillText(ch.title, 1210, 675);
  dctx.fillStyle = '#BDC8D1';
  dctx.font = '16px Cairo';
  dctx.textAlign = 'left';
  dctx.fillText(ch.sub, 70, 675);
}

export function drawBrandLogo(
  ctx: CanvasRenderingContext2D,
  logo: LogoConfig,
  world: ActiveWorldPalette,
  bloom: number,
  now: number,
  dragging: boolean,
  pulse: number
) {
  if (!logo.visible) return;
  ctx.save();
  ctx.translate(logo.x, logo.y);
  const s = logo.scale * (1 + pulse * 0.14);
  ctx.scale(s, s);

  if (dragging || pulse > 0.05) {
    ctx.save();
    ctx.strokeStyle = hexAlpha(world.accent, dragging ? 0.85 : pulse * 0.6);
    ctx.lineWidth = 2.5;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.arc(0, 0, 62, now * 0.002, now * 0.002 + Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  const grad = ctx.createLinearGradient(-44, -44, 44, 44);
  grad.addColorStop(0, '#FFFFFF');
  grad.addColorStop(0.45, world.accent);
  grad.addColorStop(1, world.secondary || world.accent);

  ctx.shadowColor = hexAlpha(world.accent, 0.55 * bloom);
  ctx.shadowBlur = 24;
  ctx.strokeStyle = grad;
  ctx.fillStyle = hexAlpha(world.bg0, 0.78);
  ctx.lineWidth = 4;

  const shape = logo.shape;
  if (shape === 'circle') {
    ctx.beginPath();
    ctx.arc(0, 0, 44, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, 0, 35, 0, Math.PI * 2);
    ctx.stroke();
  } else if (shape === 'crown') {
    ctx.beginPath();
    ctx.moveTo(-42, 26);
    ctx.lineTo(-46, -18);
    ctx.lineTo(-18, 4);
    ctx.lineTo(0, -34);
    ctx.lineTo(18, 4);
    ctx.lineTo(46, -18);
    ctx.lineTo(42, 26);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (shape === 'shield') {
    ctx.beginPath();
    ctx.moveTo(0, -44);
    ctx.lineTo(40, -28);
    ctx.quadraticCurveTo(40, 20, 0, 46);
    ctx.quadraticCurveTo(-40, 20, -40, -28);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (shape === 'minimal') {
    ctx.beginPath();
    ctx.roundRect(-48, -24, 96, 48, 12);
    ctx.fill();
    ctx.stroke();
  } else {
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3 - Math.PI / 6;
      const hx = Math.cos(a) * 44;
      const hy = Math.sin(a) * 44;
      if (i === 0) ctx.moveTo(hx, hy);
      else ctx.lineTo(hx, hy);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  ctx.shadowBlur = 0;
  ctx.fillStyle = world.text;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const label = logo.text || 'NX';
  const fontSize = label.length > 4 ? 18 : label.length > 2 ? 22 : 28;
  ctx.font = `bold ${fontSize}px Cairo`;
  ctx.fillText(label, 0, shape === 'crown' ? 10 : 2, 76);
  ctx.restore();
}

export function drawUniversalProduct(
  ctx: CanvasRenderingContext2D,
  scale: number,
  world: ActiveWorldPalette,
  preset: ProductPresetKey,
  bloom: number,
  activeImg: HTMLImageElement | null
) {
  ctx.save();
  ctx.scale(scale, scale);

  if (activeImg && activeImg.complete && activeImg.naturalWidth > 0) {
    const maxW = 460;
    const maxH = 540;
    const k = Math.min(maxW / activeImg.naturalWidth, maxH / activeImg.naturalHeight);
    const w = activeImg.naturalWidth * k;
    const h = activeImg.naturalHeight * k;
    ctx.shadowColor = hexAlpha(world.accent, 0.45 * bloom);
    ctx.shadowBlur = 40;
    ctx.drawImage(activeImg, -w / 2, -h / 2, w, h);
    ctx.restore();
    return;
  }

  ctx.shadowColor = hexAlpha(world.accent, 0.55 * bloom);
  ctx.shadowBlur = 45;

  if (preset === 'watch') {
    const strapGrad = ctx.createLinearGradient(-55, -240, 55, 240);
    strapGrad.addColorStop(0, '#2C2621');
    strapGrad.addColorStop(0.5, '#15120F');
    strapGrad.addColorStop(1, '#2C2621');
    ctx.fillStyle = strapGrad;
    ctx.beginPath();
    ctx.roundRect(-62, -230, 124, 460, 26);
    ctx.fill();

    const bezel = ctx.createLinearGradient(-135, -135, 135, 135);
    bezel.addColorStop(0, '#FFF4DA');
    bezel.addColorStop(0.45, world.accent);
    bezel.addColorStop(1, '#5F4100');
    ctx.fillStyle = bezel;
    ctx.beginPath();
    ctx.arc(0, 0, 142, 0, Math.PI * 2);
    ctx.fill();

    ctx.shadowBlur = 0;
    ctx.fillStyle = '#0F0D0B';
    ctx.beginPath();
    ctx.arc(0, 0, 122, 0, Math.PI * 2);
    ctx.fill();

    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      ctx.save();
      ctx.rotate(a);
      ctx.fillStyle = i % 3 === 0 ? world.accent : '#EAE1D8';
      ctx.fillRect(-3, -108, 6, i % 3 === 0 ? 18 : 10);
      ctx.restore();
    }

    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-42, -55);
    ctx.stroke();

    ctx.strokeStyle = world.accent;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(68, -28);
    ctx.stroke();

    ctx.fillStyle = world.accent;
    ctx.beginPath();
    ctx.arc(0, 0, 9, 0, Math.PI * 2);
    ctx.fill();
  } else if (preset === 'headphones') {
    ctx.strokeStyle = world.accent;
    ctx.lineWidth = 24;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(0, 20, 155, Math.PI * 1.05, Math.PI * 1.95);
    ctx.stroke();

    ctx.shadowBlur = 25;
    [-145, 145].forEach((ex) => {
      const cupGrad = ctx.createLinearGradient(ex - 45, -20, ex + 45, 140);
      cupGrad.addColorStop(0, '#2E2924');
      cupGrad.addColorStop(1, '#110E09');
      ctx.fillStyle = cupGrad;
      ctx.strokeStyle = world.accent;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.roundRect(ex - 44, -10, 88, 155, 38);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = hexAlpha(world.accent, 0.35);
      ctx.beginPath();
      ctx.arc(ex, 68, 22, 0, Math.PI * 2);
      ctx.fill();
    });
  } else if (preset === 'skincare') {
    const glass = ctx.createLinearGradient(-90, -140, 90, 180);
    glass.addColorStop(0, hexAlpha(world.accent, 0.9));
    glass.addColorStop(0.5, hexAlpha(world.secondary, 0.45));
    glass.addColorStop(1, '#1D1710');
    ctx.fillStyle = glass;
    ctx.strokeStyle = '#FFFFFF88';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(-95, -90, 190, 280, 36);
    ctx.fill();
    ctx.stroke();

    ctx.shadowBlur = 0;
    ctx.fillStyle = '#16130E';
    ctx.beginPath();
    ctx.roundRect(-42, -165, 84, 75, 14);
    ctx.fill();
    ctx.fillStyle = world.accent;
    ctx.beginPath();
    ctx.roundRect(-24, -225, 48, 65, 24);
    ctx.fill();

    ctx.fillStyle = '#FFFFFFEE';
    ctx.font = 'bold 24px Cairo';
    ctx.textAlign = 'center';
    ctx.fillText('LUMINA', 0, 35);
    ctx.font = '14px Instrument Sans';
    ctx.fillText('24K ELIXIR', 0, 62);
  } else {
    const flacon = ctx.createLinearGradient(-115, -160, 115, 180);
    flacon.addColorStop(0, '#FFFFFFCC');
    flacon.addColorStop(0.45, hexAlpha(world.accent, 0.55));
    flacon.addColorStop(1, '#1F1B16AA');
    ctx.fillStyle = flacon;
    ctx.strokeStyle = '#FFFFFFCC';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.roundRect(-115, -135, 230, 310, 34);
    ctx.fill();
    ctx.stroke();

    ctx.shadowBlur = 0;
    ctx.fillStyle = world.accent;
    ctx.beginPath();
    ctx.roundRect(-45, -210, 90, 75, 12);
    ctx.fill();
    ctx.fillStyle = '#16130E';
    ctx.font = 'bold 26px Cairo';
    ctx.textAlign = 'center';
    ctx.fillText('NOIR', 0, 15);
  }
  ctx.restore();
}

export function drawStudioBackground(
  ctx: CanvasRenderingContext2D,
  t: number,
  config: StudioConfig,
  world: ActiveWorldPalette,
  px: number,
  py: number
) {
  const g = ctx.createLinearGradient(0, 0, 1080, 1350);
  g.addColorStop(0, world.bg0);
  g.addColorStop(0.55, world.bg1);
  g.addColorStop(1, world.bg0);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1080, 1350);

  if (config.layers.orbs) {
    for (let i = 0; i < 3; i++) {
      const ox = 540 + Math.sin(t * 0.0005 + i * 2.1) * 340 + px * 45;
      const oy = 480 + Math.cos(t * 0.0004 + i * 1.4) * 360 + py * 45;
      const rad = ctx.createRadialGradient(ox, oy, 0, ox, oy, 420);
      rad.addColorStop(0, hexAlpha(world.accent, 0.18 + config.glow * 0.25));
      rad.addColorStop(1, hexAlpha(world.accent, 0));
      ctx.fillStyle = rad;
      ctx.fillRect(0, 0, 1080, 1350);
    }
  }

  if (config.layers.grid) {
    ctx.save();
    ctx.strokeStyle = hexAlpha(world.accent, 0.14 + config.glow * 0.1);
    ctx.lineWidth = 2;
    const horizonY = 860 + py * 20;
    for (let i = -8; i <= 8; i++) {
      ctx.beginPath();
      ctx.moveTo(540 + i * 55 + px * 25, horizonY);
      ctx.lineTo(540 + i * 210 + px * 60, 1350);
      ctx.stroke();
    }
    for (let j = 0; j < 7; j++) {
      const yy = horizonY + Math.pow(j / 6, 1.7) * 490;
      ctx.beginPath();
      ctx.moveTo(0, yy);
      ctx.lineTo(1080, yy);
      ctx.stroke();
    }
    ctx.restore();
  }

  if (config.layers.particles) {
    for (let i = 0; i < 48; i++) {
      const xx = ((i * 197 + t * 0.02 * ((i % 3) + 1)) % 1080) + px * 18;
      const yy = ((i * 283 + Math.sin(t * 0.0012 + i) * 40) % 1350) + py * 18;
      ctx.globalAlpha = 0.15 + config.glow * 0.3;
      ctx.fillStyle = i % 3 === 0 ? world.accent : '#FFFFFF';
      ctx.beginPath();
      ctx.arc(xx, yy, 2 + (i % 3), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
}

export function drawSceneLayer(
  ctx: CanvasRenderingContext2D,
  sceneType: SceneType,
  p: number,
  t: number,
  config: StudioConfig,
  world: ActiveWorldPalette,
  fx: ScenarioFXState,
  px: number
) {
  const eased = applyEasing(p, config.easing);
  const interactive = config.interactiveScenarios;

  if (sceneType === 'pedestal') {
    ctx.save();
    ctx.strokeStyle = hexAlpha(world.accent, 0.55);
    ctx.lineWidth = 4;
    const orbitShift = interactive ? Math.sin(fx.pedestalSpin) * 18 : 0;
    for (let r = 0; r < 3; r++) {
      const rad = (180 + r * 70) * (0.85 + 0.15 * eased);
      ctx.beginPath();
      ctx.ellipse(
        540 + orbitShift * (r * 0.4),
        895,
        rad,
        rad * 0.24,
        fx.pedestalSpin * 0.04 * (r % 2 === 0 ? 1 : -1),
        0,
        Math.PI * 2
      );
      ctx.stroke();
    }
    if (interactive && Math.abs(fx.pedestalVel) > 0.01) {
      ctx.strokeStyle = hexAlpha(world.accent, 0.28);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(540, 895, 395, 95, 0, fx.pedestalSpin, fx.pedestalSpin + Math.PI * 0.85);
      ctx.stroke();
    }
    ctx.restore();
  } else if (sceneType === 'ice') {
    const autoCrack = Math.max(0, Math.min(1, (p - 0.25) / 0.45));
    const crack = interactive ? fx.iceBreak : autoCrack;
    ctx.save();
    ctx.globalAlpha = Math.max(0.12, 0.78 - crack * 0.58);
    ctx.strokeStyle = '#E8FFFF';
    ctx.fillStyle = 'rgba(180, 245, 255, 0.08)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.roundRect(230, 440, 620, 480, 56);
    ctx.fill();
    ctx.stroke();
    if (crack > 0) {
      ctx.globalAlpha = Math.max(0.2, 0.92 - crack * 0.25);
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI * 2) / 8;
        ctx.beginPath();
        ctx.moveTo(540, 680);
        ctx.lineTo(540 + Math.cos(a) * crack * 310, 680 + Math.sin(a) * crack * 220);
        ctx.stroke();
      }
    }
    if (interactive && fx.iceCracks.length > 0) {
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 3;
      fx.iceCracks.forEach((c) => {
        ctx.beginPath();
        ctx.moveTo(c.x, c.y);
        ctx.lineTo(c.x + Math.cos(c.angle) * c.len, c.y + Math.sin(c.angle) * c.len);
        ctx.moveTo(c.x, c.y);
        ctx.lineTo(
          c.x + Math.cos(c.angle + 0.65) * c.len * 0.65,
          c.y + Math.sin(c.angle + 0.65) * c.len * 0.65
        );
        ctx.stroke();
      });
    }
    ctx.restore();
  } else if (sceneType === 'neon') {
    const charge = interactive ? fx.portalCharge : 0.25;
    const burst = interactive ? fx.portalBurst : 0;
    const r = 120 + eased * 240 + charge * 110 + burst * 90;
    ctx.save();
    ctx.strokeStyle = world.accent;
    ctx.shadowColor = world.accent;
    ctx.shadowBlur = (45 + charge * 65 + burst * 80) * config.bloom;
    ctx.lineWidth = 12 + charge * 14;
    ctx.beginPath();
    ctx.ellipse(540, 670, r, r * 0.75, t * (0.0003 + charge * 0.0012), 0, Math.PI * 2);
    ctx.stroke();
    if (charge > 0.25 || burst > 0.05) {
      ctx.globalAlpha = 0.35 + charge * 0.45;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(540, 670, r * 0.72, r * 0.54, -t * 0.001, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  } else if (sceneType === 'bloom') {
    const spread = interactive ? fx.bloomSpread * 170 : 0;
    ctx.save();
    for (let i = 0; i < 10; i++) {
      const a = (i * Math.PI) / 5 + Math.sin(t * 0.0006) * 0.08 + (interactive ? px * 0.25 : 0);
      const dist = 140 + eased * 140 + spread;
      ctx.save();
      ctx.translate(540 + Math.cos(a) * dist, 670 + Math.sin(a) * dist);
      ctx.rotate(a);
      ctx.fillStyle = hexAlpha(
        world.accent,
        0.28 + eased * 0.22 + (interactive ? fx.bloomSpread * 0.2 : 0)
      );
      ctx.beginPath();
      ctx.ellipse(0, 0, 36 + spread * 0.08, 95, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  } else if (sceneType === 'ocean') {
    const amp = 20 + (interactive ? fx.waveImpulse * 36 : 0);
    const pointerWaveX = interactive ? px * 320 : 0;
    ctx.save();
    for (let j = 0; j < 4; j++) {
      ctx.beginPath();
      const yy = 840 + j * 36;
      for (let xx = 0; xx <= 1080; xx += 16) {
        const distFactor = interactive
          ? Math.exp(-Math.pow((xx - (540 + pointerWaveX)) / 220, 2)) * fx.waveImpulse * 28
          : 0;
        const y = yy + Math.sin(xx * 0.012 + t * 0.0025 + j) * amp - distFactor;
        if (xx === 0) ctx.moveTo(xx, y);
        else ctx.lineTo(xx, y);
      }
      ctx.strokeStyle = hexAlpha(world.accent, 0.45 - j * 0.08);
      ctx.lineWidth = 7;
      ctx.stroke();
    }
    ctx.restore();
  }
}

export function drawStudioFrame(params: {
  ctx: CanvasRenderingContext2D;
  now: number;
  config: StudioConfig;
  activeScene: SceneItem;
  localElapsed: number;
  p: number;
  fx: ScenarioFXState;
  ripples: Ripple[];
  pointer: { x: number; y: number; active: boolean };
  logoDragging: boolean;
  logoPulse: number;
  activeImg: HTMLImageElement | null;
}) {
  const {
    ctx,
    now,
    config,
    activeScene,
    localElapsed,
    p,
    fx,
    ripples,
    pointer,
    logoDragging,
    logoPulse,
    activeImg,
  } = params;

  const world = getActiveWorld(config);
  const px = config.mouseTrack ? pointer.x : 0;
  const py = config.mouseTrack ? pointer.y : 0;

  // Scene Transition Calculation
  const transDur = 0.35;
  const outP =
    activeScene.duration - localElapsed < transDur
      ? 1 - (activeScene.duration - localElapsed) / transDur
      : 0;
  const inP = localElapsed < transDur ? 1 - localElapsed / transDur : 0;
  const transAmt = Math.max(outP, inP);
  const transZoom = activeScene.transition === 'zoom' ? 1 + transAmt * 0.14 : 1;

  ctx.save();
  const breath = config.autoCam ? Math.sin(now * 0.0012) * 0.025 : 0;
  const zoom = (config.camZoom + breath) * transZoom;
  const tiltRad = ((config.camTilt + px * 4) * Math.PI) / 180;
  ctx.translate(540, 675);
  ctx.scale(zoom, zoom);
  ctx.rotate(tiltRad * 0.25);
  ctx.translate(-540, -675);

  // 1. Background Lab
  drawStudioBackground(ctx, now, config, world, px, py);

  // 2. Scene Layer
  drawSceneLayer(ctx, activeScene.type, p, now, config, world, fx, px);

  // 3. Product Motion
  const easedP = applyEasing(p, config.easing);
  let prodY = 665;
  let prodScale = config.productScale;
  let prodRot =
    px * 0.14 +
    (config.interactiveScenarios && activeScene.type === 'pedestal'
      ? Math.sin(fx.pedestalSpin) * 0.28
      : 0);
  if (config.productMotion === 'float') prodY += Math.sin(now * 0.0022) * 18;
  else if (config.productMotion === 'rise') prodY += (1 - easedP) * 180;
  else if (config.productMotion === 'zoom') prodScale *= 0.72 + 0.28 * easedP;
  else if (config.productMotion === 'tilt') prodRot += Math.sin(now * 0.002) * 0.12;

  ctx.save();
  ctx.translate(540 + px * 28, prodY + py * 20);
  ctx.rotate(prodRot);
  drawUniversalProduct(ctx, prodScale, world, config.productPreset, config.bloom, activeImg);
  ctx.restore();

  // Foreground Ice Shards
  if (fx.iceShards.length > 0) {
    ctx.save();
    fx.iceShards.forEach((s) => {
      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.rotate(s.rot);
      ctx.globalAlpha = s.alpha;
      ctx.fillStyle = '#DDFBFF';
      ctx.beginPath();
      ctx.moveTo(0, -s.size);
      ctx.lineTo(s.size * 0.8, s.size * 0.5);
      ctx.lineTo(-s.size * 0.7, s.size * 0.7);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    });
    ctx.restore();
  }

  // 4. Interactive Pointer Spotlight & Ripples
  if (config.mouseTrack && pointer.active) {
    const sx = 540 + px * 420;
    const sy = 675 + py * 520;
    const spot = ctx.createRadialGradient(sx, sy, 0, sx, sy, 260);
    spot.addColorStop(0, hexAlpha(world.accent, 0.22));
    spot.addColorStop(1, hexAlpha(world.accent, 0));
    ctx.fillStyle = spot;
    ctx.fillRect(0, 0, 1080, 1350);
  }

  ripples.forEach((rp) => {
    ctx.save();
    ctx.strokeStyle = hexAlpha(world.accent, (1 - rp.age) * 0.8);
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(rp.x, rp.y, rp.age * 240, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  });

  // 5. Interactive Brand Logo & Per-Step Typography Overlay
  drawBrandLogo(ctx, config.logo, world, config.bloom, now, logoDragging, logoPulse);

  const titleEnter = applyEasing(Math.min(1, p / 0.35), config.easing);
  ctx.save();
  ctx.fillStyle = world.text;
  ctx.textAlign = 'center';
  const ty = (config.logo.visible ? 195 : 155) + (1 - titleEnter) * 50;
  let tx = 540;
  if (config.titleMotion === 'slide') tx = 540 - (1 - titleEnter) * 420;
  ctx.globalAlpha =
    config.titleMotion === 'glow' ? 0.78 + 0.22 * Math.sin(now * 0.005) : titleEnter;
  ctx.font = `bold ${config.titleSize}px Cairo`;
  ctx.fillText(activeScene.stepTitle || config.productName || 'NOIR PRODUCT', tx, ty, 920);

  const bottomAlpha = applyEasing(Math.max(0, (p - 0.2) / 0.4), config.easing);
  ctx.globalAlpha = bottomAlpha;
  ctx.font = 'bold 40px Cairo';
  ctx.fillText(activeScene.stepSubtitle || config.tagline, 540, 1095, 920);
  ctx.font = 'bold 24px Cairo';
  ctx.fillStyle = world.accent;
  const brandLine = config.identity.slogan
    ? `${config.brand}  ·  ${config.identity.slogan}`
    : config.brand;
  ctx.fillText(brandLine, 540, 1168, 920);

  const activeSlogan = activeScene.stepSlogan || config.badge;
  if (activeSlogan) {
    ctx.strokeStyle = world.accent;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(390, 1210, 300, 46, 23);
    ctx.stroke();
    ctx.fillStyle = world.text;
    ctx.font = 'bold 20px Cairo';
    ctx.fillText(activeSlogan, 540, 1240, 270);
  }
  ctx.restore();

  // 6. Light Sweep, Film Grain, Vignette
  if (config.sweep) {
    const sweepX = ((now * 0.25) % 1800) - 400;
    const sw = ctx.createLinearGradient(sweepX - 120, 0, sweepX + 120, 1350);
    sw.addColorStop(0, 'transparent');
    sw.addColorStop(0.5, hexAlpha(world.accent, 0.09));
    sw.addColorStop(1, 'transparent');
    ctx.fillStyle = sw;
    ctx.fillRect(0, 0, 1080, 1350);
  }

  if (config.grain) {
    ctx.save();
    ctx.fillStyle = 'rgba(255,255,255,0.025)';
    const seed = Math.floor(now / 80);
    for (let i = 0; i < 65; i++) {
      const gx = ((seed * 131 + i * 313) % 1080);
      const gy = ((seed * 197 + i * 487) % 1350);
      ctx.fillRect(gx, gy, 2, 2);
    }
    ctx.restore();
  }

  if (config.vignette > 0) {
    const vig = ctx.createRadialGradient(540, 675, 340, 540, 675, 860);
    vig.addColorStop(0, 'transparent');
    vig.addColorStop(1, `rgba(0,0,0,${config.vignette * 0.85})`);
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, 1080, 1350);
  }

  // Transition Overlay
  if (transAmt > 0 && activeScene.transition !== 'cut') {
    if (activeScene.transition === 'fade') {
      ctx.fillStyle = `rgba(11, 9, 7, ${transAmt * 0.65})`;
      ctx.fillRect(0, 0, 1080, 1350);
    } else if (activeScene.transition === 'flash') {
      ctx.fillStyle = hexAlpha(world.accent, transAmt * 0.42);
      ctx.fillRect(0, 0, 1080, 1350);
    }
  }

  ctx.restore();
}

export function drawCampaignDetailFrame(
  ctx: CanvasRenderingContext2D,
  now: number,
  activeScene: SceneItem,
  p: number,
  config: StudioConfig,
  fx: ScenarioFXState,
  pointerX: number,
  pointerY: number,
  activeImg: HTMLImageElement | null
) {
  const world = getActiveWorld(config);
  const g = ctx.createLinearGradient(0, 0, 900, 1125);
  g.addColorStop(0, world.bg0);
  g.addColorStop(0.55, world.bg1);
  g.addColorStop(1, world.bg0);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 900, 1125);

  const ox = 450 + Math.sin(now * 0.0006) * 160 + pointerX * 45;
  const oy = 480 + Math.cos(now * 0.0005) * 140 + pointerY * 45;
  const orb = ctx.createRadialGradient(ox, oy, 0, ox, oy, 350);
  orb.addColorStop(0, hexAlpha(world.accent, 0.32));
  orb.addColorStop(1, hexAlpha(world.accent, 0));
  ctx.fillStyle = orb;
  ctx.fillRect(0, 0, 900, 1125);

  if (activeScene.type === 'pedestal') {
    ctx.save();
    ctx.strokeStyle = hexAlpha(world.accent, 0.55);
    ctx.lineWidth = 3;
    const shift = Math.sin(fx.pedestalSpin) * 14;
    for (let r = 0; r < 3; r++) {
      const rad = 140 + r * 55;
      ctx.beginPath();
      ctx.ellipse(450 + shift * (r * 0.4), 760, rad, rad * 0.24, fx.pedestalSpin * 0.04, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  } else if (activeScene.type === 'ice') {
    ctx.save();
    ctx.globalAlpha = Math.max(0.15, 0.75 - fx.iceBreak * 0.55);
    ctx.strokeStyle = 'rgba(232,255,255,0.75)';
    ctx.fillStyle = 'rgba(180,245,255,0.08)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(190, 360, 520, 400, 48);
    ctx.fill();
    ctx.stroke();
    ctx.globalAlpha = 0.9;
    fx.iceCracks.forEach((c) => {
      ctx.beginPath();
      ctx.moveTo(c.x, c.y);
      ctx.lineTo(c.x + Math.cos(c.angle) * c.len, c.y + Math.sin(c.angle) * c.len);
      ctx.stroke();
    });
    ctx.restore();
  } else if (activeScene.type === 'bloom') {
    ctx.save();
    for (let i = 0; i < 10; i++) {
      const a = (i * Math.PI) / 5 + Math.sin(now * 0.0006) * 0.08 + pointerX * 0.2;
      const dist = 140 + p * 80;
      ctx.save();
      ctx.translate(450 + Math.cos(a) * dist, 550 + Math.sin(a) * dist);
      ctx.rotate(a);
      ctx.fillStyle = hexAlpha(world.accent, 0.35);
      ctx.beginPath();
      ctx.ellipse(0, 0, 28, 76, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  } else if (activeScene.type === 'ocean') {
    ctx.save();
    for (let j = 0; j < 4; j++) {
      ctx.beginPath();
      const yy = 710 + j * 30;
      for (let xx = 0; xx <= 900; xx += 16) {
        const y = yy + Math.sin(xx * 0.014 + now * 0.0025 + j) * (16 + fx.waveImpulse * 24);
        if (xx === 0) ctx.moveTo(xx, y);
        else ctx.lineTo(xx, y);
      }
      ctx.strokeStyle = hexAlpha(world.accent, 0.45 - j * 0.08);
      ctx.lineWidth = 6;
      ctx.stroke();
    }
    ctx.restore();
  } else {
    ctx.save();
    const r = 120 + p * 160 + fx.portalCharge * 85 + fx.portalBurst * 70;
    ctx.strokeStyle = world.accent;
    ctx.shadowColor = world.accent;
    ctx.shadowBlur = 25 + fx.portalCharge * 45 + fx.portalBurst * 55;
    ctx.lineWidth = 10 + fx.portalCharge * 10;
    ctx.beginPath();
    ctx.ellipse(450, 560, r, r * 0.75, now * (0.0003 + fx.portalCharge * 0.001), 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Product
  ctx.save();
  ctx.translate(450 + pointerX * 22, 540 + Math.sin(now * 0.0022) * 14 + pointerY * 16);
  ctx.rotate(
    pointerX * 0.12 + (activeScene.type === 'pedestal' ? Math.sin(fx.pedestalSpin) * 0.25 : 0)
  );
  drawUniversalProduct(ctx, 0.84 * config.productScale, world, config.productPreset, config.bloom, activeImg);
  ctx.restore();

  // Ice Shards
  fx.iceShards.forEach((s) => {
    ctx.save();
    ctx.translate(s.x, s.y);
    ctx.rotate(s.rot);
    ctx.globalAlpha = s.alpha;
    ctx.fillStyle = '#DDFBFF';
    ctx.beginPath();
    ctx.moveTo(0, -s.size);
    ctx.lineTo(s.size * 0.8, s.size * 0.5);
    ctx.lineTo(-s.size * 0.7, s.size * 0.7);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  });

  ctx.fillStyle = world.text;
  ctx.textAlign = 'center';
  ctx.font = 'bold 56px Cairo';
  ctx.fillText(activeScene.stepTitle || config.productName || 'CHRONO X', 450, 140, 780);
  ctx.font = 'bold 24px Cairo';
  ctx.fillStyle = world.accent;
  ctx.fillText(config.brand || 'NOIR ATELIER', 450, 995, 780);
}
