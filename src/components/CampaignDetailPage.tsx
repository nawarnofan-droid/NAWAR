import { useEffect, useRef, useState } from 'react';
import { MaterialIcon } from './MaterialIcon';
import { useStudio } from '../context/StudioContext';
import { drawCampaignDetailFrame } from '../lib/canvasDrawers';
import {
  createInitialFX,
  PRODUCT_PRESETS,
  SCENE_NAMES,
  SCENARIO_HINTS,
  TRANSITION_LABELS,
  WORLDS,
} from '../types/studio';

export function CampaignDetailPage() {
  const { config, campaign, duplicateCampaign, resetCampaign, navigate } = useStudio();

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const playingRef = useRef(true);
  const elapsedRef = useRef(0);
  const pointerRef = useRef({ x: 0, y: 0, down: false, lastX: 0 });
  const fxRef = useRef(createInitialFX());
  const configRef = useRef(config);
  configRef.current = config;

  const productImgRef = useRef<HTMLImageElement | null>(null);
  const stepImgsRef = useRef<Record<number, HTMLImageElement>>({});

  const [playing, setPlaying] = useState(true);
  const [activeSceneIdx, setActiveSceneIdx] = useState(0);
  const [timecodeText, setTimecodeText] = useState('00:00.0 / 00:10.5');
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const totalDuration = config.scenes.reduce((sum, s) => sum + s.duration, 0);

  useEffect(() => {
    if (!config.uploadedImgSrc) {
      productImgRef.current = null;
      return;
    }
    const img = new Image();
    img.onload = () => {
      productImgRef.current = img;
    };
    img.src = config.uploadedImgSrc;
  }, [config.uploadedImgSrc]);

  useEffect(() => {
    config.scenes.forEach((sc) => {
      if (sc.stepImgSrc && !stepImgsRef.current[sc.id]) {
        const img = new Image();
        img.onload = () => {
          stepImgsRef.current[sc.id] = img;
        };
        img.src = sc.stepImgSrc;
      }
    });
  }, [config.scenes]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let lastTime: number | null = null;
    let lastActiveIdx = -1;
    let lastTc = '';
    let rafId = 0;

    const render = (now: number) => {
      if (lastTime === null) lastTime = now;
      const dt = Math.max(0, Math.min(0.1, (now - lastTime) / 1000));
      lastTime = now;

      const cfg = configRef.current;
      const scenes = cfg.scenes;
      const dur = Math.max(0.1, scenes.reduce((sum, s) => sum + s.duration, 0));

      if (playingRef.current) {
        elapsedRef.current = (elapsedRef.current + dt) % dur;
      }

      let acc = 0;
      let idx = 0;
      let localElapsed = elapsedRef.current;
      for (let i = 0; i < scenes.length; i++) {
        if (elapsedRef.current <= acc + scenes[i].duration || i === scenes.length - 1) {
          idx = i;
          localElapsed = Math.max(0, elapsedRef.current - acc);
          break;
        }
        acc += scenes[i].duration;
      }

      const activeScene = scenes[idx];
      const p = Math.max(0, Math.min(1, localElapsed / Math.max(0.1, activeScene.duration)));

      if (idx !== lastActiveIdx) {
        lastActiveIdx = idx;
        setActiveSceneIdx(idx);
      }

      const fx = fxRef.current;
      fx.pedestalSpin += fx.pedestalVel * 0.04;
      fx.pedestalVel *= 0.92;
      if (activeScene.type === 'neon') {
        if (pointerRef.current.down) fx.portalCharge = Math.min(1, fx.portalCharge + 0.018);
        else fx.portalCharge = Math.max(0.2, fx.portalCharge - 0.006);
      }
      fx.portalBurst *= 0.91;
      fx.waveImpulse *= 0.96;
      fx.iceShards = fx.iceShards.filter((s) => s.alpha > 0.04);
      fx.iceShards.forEach((s) => {
        s.x += s.vx;
        s.y += s.vy;
        s.vy += 0.2;
        s.rot += 0.08;
        s.alpha *= 0.95;
      });

      const tc = `00:${elapsedRef.current.toFixed(1).padStart(4, '0')} / 00:${dur.toFixed(1).padStart(4, '0')}`;
      if (tc !== lastTc) {
        lastTc = tc;
        setTimecodeText(tc);
      }

      const activeImg =
        (activeScene.stepImgSrc && stepImgsRef.current[activeScene.id]) || productImgRef.current;

      drawCampaignDetailFrame(
        ctx,
        now,
        activeScene,
        p,
        cfg,
        fx,
        pointerRef.current.x,
        pointerRef.current.y,
        activeImg
      );

      rafId = requestAnimationFrame(render);
    };

    const handleGlobalUp = () => {
      const cfg = configRef.current;
      let acc = 0;
      let idx = 0;
      for (let i = 0; i < cfg.scenes.length; i++) {
        if (elapsedRef.current <= acc + cfg.scenes[i].duration || i === cfg.scenes.length - 1) {
          idx = i;
          break;
        }
        acc += cfg.scenes[i].duration;
      }
      if (
        pointerRef.current.down &&
        cfg.scenes[idx]?.type === 'neon' &&
        fxRef.current.portalCharge > 0.45
      ) {
        fxRef.current.portalBurst = 1.0;
      }
      pointerRef.current.down = false;
    };

    window.addEventListener('pointerup', handleGlobalUp);
    rafId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointerup', handleGlobalUp);
    };
  }, []);

  const getCoords = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      nx: Math.max(-1, Math.min(1, ((e.clientX - rect.left) / rect.width) * 2 - 1)),
      ny: Math.max(-1, Math.min(1, ((e.clientY - rect.top) / rect.height) * 2 - 1)),
      cx: ((e.clientX - rect.left) / rect.width) * e.currentTarget.width,
      cy: ((e.clientY - rect.top) / rect.height) * e.currentTarget.height,
    };
  };

  const spawnIceImpact = (cx: number, cy: number, amount: number) => {
    const fx = fxRef.current;
    fx.iceBreak = Math.min(1, fx.iceBreak + amount);
    fx.iceCracks.push({
      x: cx,
      y: cy,
      angle: Math.random() * Math.PI * 2,
      len: 75 + Math.random() * 110,
    });
    if (fx.iceCracks.length > 22) fx.iceCracks.shift();
    for (let i = 0; i < 4; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 2 + Math.random() * 4.5;
      fx.iceShards.push({
        x: cx,
        y: cy,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 2,
        size: 8 + Math.random() * 14,
        rot: Math.random() * Math.PI,
        alpha: 0.95,
      });
    }
    if (fx.iceShards.length > 32) fx.iceShards.splice(0, 4);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const { nx, ny, cx, cy } = getCoords(e);
    pointerRef.current = { x: nx, y: ny, down: true, lastX: nx };
    const sc = config.scenes[activeSceneIdx];
    if (sc?.type === 'ice') spawnIceImpact(cx, cy, 0.22);
    else if (sc?.type === 'ocean') {
      fxRef.current.waveImpulse = Math.min(1.5, fxRef.current.waveImpulse + 0.55);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const { nx, ny, cx, cy } = getCoords(e);
    const dx = nx - pointerRef.current.lastX;
    pointerRef.current.lastX = nx;
    pointerRef.current.x = nx;
    pointerRef.current.y = ny;
    const sc = config.scenes[activeSceneIdx];
    if (pointerRef.current.down) {
      if (sc?.type === 'pedestal') fxRef.current.pedestalVel += dx * 2.4;
      else if (sc?.type === 'ice' && Math.abs(dx) > 0.02) spawnIceImpact(cx, cy, 0.08);
      else if (sc?.type === 'ocean') {
        fxRef.current.waveImpulse = Math.min(1.5, fxRef.current.waveImpulse + Math.abs(dx) * 1.4);
      }
    }
  };

  const handleJumpScene = (idx: number) => {
    let offset = 0;
    for (let i = 0; i < idx; i++) offset += config.scenes[i].duration;
    elapsedRef.current = offset + 0.05;
    setActiveSceneIdx(idx);
  };

  const handleTogglePlay = () => {
    const next = !playingRef.current;
    playingRef.current = next;
    setPlaying(next);
  };

  const handleDuplicate = () => {
    const created = duplicateCampaign();
    setConfirmDelete(false);
    setFeedbackMsg(`تم إنشاء نسخة: ${created.title}`);
  };

  const handleCopyShareLink = async () => {
    setConfirmDelete(false);
    const shareUrl = `${window.location.origin}${window.location.pathname}?view=campaign&world=${config.world}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
    } catch {
      // Clipboard may be unavailable inside restricted iframes
    }
    setFeedbackMsg('تم نسخ رابط المعاينة التفاعلية للحافظة');
  };

  const handleDeleteClick = () => {
    if (!confirmDelete) {
      setConfirmDelete(true);
      setFeedbackMsg('تأكيد الحذف: انقر مرة أخرى لحذف التعديلات وإعادة ضبط الحملة');
      return;
    }
    resetCampaign();
    setConfirmDelete(false);
    fxRef.current = createInitialFX();
    elapsedRef.current = 0;
    setFeedbackMsg('تمت إعادة ضبط الحملة إلى الإعدادات الافتراضية');
  };

  const activeScene = config.scenes[activeSceneIdx] || config.scenes[0];

  return (
    <div className="min-h-screen flex flex-col bg-dark-background text-dark-on-background">
      {/* Contextual Detail Header */}
      <header className="sticky top-0 z-30 bg-dark-surface-container-low border-b border-dark-outline-variant px-gutter-xl py-gutter-md">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-md">
            <button
              type="button"
              onClick={() => navigate('studio')}
              aria-label="العودة إلى الاستوديو"
              className="inline-flex items-center justify-center w-9 h-9 rounded bg-dark-surface-container-high text-dark-on-surface border border-dark-outline-variant hover:bg-dark-surface-bright transition-colors duration-100 cursor-pointer"
            >
              <MaterialIcon name="arrow_forward" className="text-lg" />
            </button>
            <div className="flex flex-col">
              <div className="flex items-center gap-gutter-sm">
                <h1 className="font-headline text-headline-md text-dark-on-surface">
                  {campaign.title}
                </h1>
                <span className="px-gutter-sm py-0.5 rounded-full bg-dark-surface-container-high border border-dark-outline-variant font-label text-label-sm text-dark-primary whitespace-nowrap">
                  {campaign.status}
                </span>
              </div>
              <span className="font-body text-body-sm text-dark-on-surface-variant">
                {config.brand} · {campaign.updatedLabel}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => navigate('studio', { scene: activeSceneIdx, tab: 'scenes' })}
            className="inline-flex items-center justify-center gap-gutter-xs px-gutter-lg py-gutter-sm rounded bg-dark-primary text-dark-on-primary font-label text-label-lg hover:bg-accent-gold transition-colors duration-100 whitespace-nowrap cursor-pointer"
          >
            <MaterialIcon name="edit" className="text-base" />
            <span>تعديل في الاستوديو</span>
          </button>
        </div>
      </header>

      {/* Main Detail Content */}
      <main className="flex-1 px-gutter-xl py-section">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-[1fr_420px] gap-section items-start">
          {/* Right Column: Live Campaign Preview & Scene Sequence */}
          <section className="flex flex-col gap-gutter-lg">
            <div className="rounded-lg bg-dark-surface-container-low border border-dark-outline-variant p-gutter-lg flex flex-col gap-gutter-md">
              <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
                <div className="flex items-center gap-gutter-sm">
                  <span className="px-gutter-md py-gutter-xs rounded-full bg-dark-surface-container border border-dark-outline-variant font-label text-label-sm text-dark-primary whitespace-nowrap">
                    المشهد 0{activeSceneIdx + 1} · {SCENE_NAMES[activeScene.type]}
                  </span>
                  <span
                    className="font-mono text-mono-sm text-dark-on-surface-variant tabular-nums"
                    dir="ltr"
                  >
                    {timecodeText}
                  </span>
                </div>
                <div className="flex items-center gap-gutter-xs">
                  <button
                    type="button"
                    onClick={() => {
                      fxRef.current = createInitialFX();
                    }}
                    aria-label="إعادة ضبط تفاعل المشهد"
                    className="inline-flex items-center justify-center w-9 h-9 rounded bg-dark-surface-container-high text-dark-on-surface-variant border border-dark-outline-variant hover:text-dark-primary hover:border-dark-primary transition-colors duration-100 cursor-pointer"
                  >
                    <MaterialIcon name="refresh" className="text-lg" />
                  </button>
                  <button
                    type="button"
                    onClick={handleTogglePlay}
                    aria-label="تشغيل أو إيقاف المعاينة"
                    className="inline-flex items-center justify-center w-9 h-9 rounded bg-dark-surface-container-high text-dark-on-surface border border-dark-outline-variant hover:bg-dark-surface-bright transition-colors duration-100 cursor-pointer"
                  >
                    <MaterialIcon name={playing ? 'pause' : 'play_arrow'} className="text-lg" />
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between px-gutter-sm py-gutter-xs rounded bg-dark-surface-container border border-dark-outline-variant">
                <span className="font-body text-body-sm text-dark-on-surface-variant">
                  {SCENARIO_HINTS[activeScene.type]}
                </span>
                <span className="font-label text-label-sm text-dark-primary whitespace-nowrap">
                  تفاعل حي
                </span>
              </div>

              <div className="w-full max-w-md mx-auto rounded-md overflow-hidden border border-dark-outline-variant bg-dark-surface-container-lowest">
                <canvas
                  ref={canvasRef}
                  width={900}
                  height={1125}
                  onPointerDown={handlePointerDown}
                  onPointerMove={handlePointerMove}
                  onPointerLeave={() => {
                    pointerRef.current.x = 0;
                    pointerRef.current.y = 0;
                  }}
                  className="w-full h-auto block cursor-grab active:cursor-grabbing touch-none"
                  aria-label="معاينة حملة CHRONO X"
                />
              </div>
            </div>

            {/* Scene Sequence Breakdown */}
            <div className="rounded-lg bg-dark-surface-container-low border border-dark-outline-variant p-gutter-lg flex flex-col gap-gutter-md">
              <div className="flex items-center justify-between">
                <h2 className="font-title text-title-md text-dark-on-surface">
                  تسلسل المشاهد ({config.scenes.length} مشاهد)
                </h2>
                <span className="font-body text-body-sm text-dark-on-surface-variant">
                  انقر على أي مشهد لمعاينته
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-sm">
                {config.scenes.map((sc, idx) => {
                  const active = idx === activeSceneIdx;
                  return (
                    <button
                      key={sc.id}
                      type="button"
                      onClick={() => handleJumpScene(idx)}
                      className={`p-gutter-md rounded border text-right flex flex-col gap-gutter-xs transition-colors duration-100 cursor-pointer ${
                        active
                          ? 'bg-dark-surface-container-high border-dark-primary'
                          : 'bg-dark-surface-container border-dark-outline-variant hover:bg-dark-surface-container-high'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-mono-sm text-dark-primary tabular-nums">
                          0{idx + 1}
                        </span>
                        <span className="font-mono text-mono-sm text-dark-on-surface-variant tabular-nums">
                          {sc.duration.toFixed(1)}s
                        </span>
                      </div>
                      <span className="font-label text-label-lg text-dark-on-surface">
                        {sc.stepTitle || SCENE_NAMES[sc.type]}
                      </span>
                      <span className="font-body text-body-sm text-dark-on-surface-variant">
                        انتقال: {TRANSITION_LABELS[sc.transition]}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </section>

          {/* Left Column: Key Attributes & Key Actions */}
          <aside className="flex flex-col gap-gutter-lg">
            {/* Key Attributes Card */}
            <article className="rounded-lg bg-dark-surface-container border border-dark-outline-variant p-gutter-xl flex flex-col gap-gutter-lg">
              <header className="flex flex-col gap-gutter-xs">
                <h2 className="font-title text-title-md text-dark-on-surface">مواصفات الإعلان</h2>
                <p className="font-body text-body-sm text-dark-on-surface-variant">
                  إعدادات المحرك المعتمدة لهذه الحملة
                </p>
              </header>

              <dl className="flex flex-col gap-gutter-md">
                <div className="flex items-center justify-between py-gutter-sm border-b border-dark-outline-variant">
                  <dt className="font-body text-body-sm text-dark-on-surface-variant">
                    المنتج المستهدف
                  </dt>
                  <dd className="font-label text-label-lg text-dark-on-surface">
                    {config.productName} ({PRODUCT_PRESETS[config.productPreset].label})
                  </dd>
                </div>
                <div className="flex items-center justify-between py-gutter-sm border-b border-dark-outline-variant">
                  <dt className="font-body text-body-sm text-dark-on-surface-variant">
                    العالم البصري
                  </dt>
                  <dd className="font-label text-label-lg text-dark-primary">
                    {WORLDS[config.world].name}
                  </dd>
                </div>
                <div className="flex items-center justify-between py-gutter-sm border-b border-dark-outline-variant">
                  <dt className="font-body text-body-sm text-dark-on-surface-variant">
                    المدة الإجمالية
                  </dt>
                  <dd
                    className="font-mono text-mono-sm text-dark-on-surface tabular-nums"
                    dir="ltr"
                  >
                    {totalDuration.toFixed(1)}s · {config.scenes.length} Scenes
                  </dd>
                </div>
                <div className="flex items-center justify-between py-gutter-sm">
                  <dt className="font-body text-body-sm text-dark-on-surface-variant">
                    الدقة ومعدل الإطارات
                  </dt>
                  <dd
                    className="font-mono text-mono-sm text-dark-on-surface tabular-nums"
                    dir="ltr"
                  >
                    1080 × 1350 · 60 FPS
                  </dd>
                </div>
              </dl>
            </article>

            {/* Key Actions Card */}
            <article className="rounded-lg bg-dark-surface-container border border-dark-outline-variant p-gutter-xl flex flex-col gap-gutter-md">
              <header className="flex flex-col gap-gutter-xs">
                <h2 className="font-title text-title-md text-dark-on-surface">
                  الإجراءات الرئيسية
                </h2>
                <p className="font-body text-body-sm text-dark-on-surface-variant">
                  إدارة الحملة، مشاركتها، أو تعديلها
                </p>
              </header>

              <div className="flex flex-col gap-gutter-sm">
                <button
                  type="button"
                  onClick={() => navigate('studio', { scene: activeSceneIdx, tab: 'scenes' })}
                  className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-md rounded bg-dark-primary text-dark-on-primary font-label text-label-lg hover:bg-accent-gold transition-colors duration-100 cursor-pointer"
                >
                  <MaterialIcon name="tune" className="text-lg" />
                  <span>فتح وتعديل في الاستوديو</span>
                </button>

                <button
                  type="button"
                  onClick={handleDuplicate}
                  className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded bg-dark-surface-container-high text-dark-on-surface border border-dark-outline-variant font-label text-label-lg hover:bg-dark-surface-bright transition-colors duration-100 cursor-pointer"
                >
                  <MaterialIcon name="content_copy" className="text-lg text-dark-primary" />
                  <span>تكرار الحملة كنسخة جديدة</span>
                </button>

                <button
                  type="button"
                  onClick={handleCopyShareLink}
                  className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded bg-dark-surface-container-high text-dark-on-surface border border-dark-outline-variant font-label text-label-lg hover:bg-dark-surface-bright transition-colors duration-100 cursor-pointer"
                >
                  <MaterialIcon name="share" className="text-lg text-dark-primary" />
                  <span>نسخ رابط المعاينة التفاعلية</span>
                </button>
              </div>

              {feedbackMsg && (
                <div className="p-gutter-sm rounded bg-dark-surface-container-high border border-dark-primary">
                  <span className="font-body text-body-sm text-dark-primary">{feedbackMsg}</span>
                </div>
              )}

              <footer className="pt-gutter-md border-t border-dark-outline-variant flex items-center justify-between">
                <span className="font-body text-body-sm text-dark-on-surface-variant">
                  إزالة المشروع
                </span>
                <button
                  type="button"
                  onClick={handleDeleteClick}
                  className={`inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded border font-label text-label-sm transition-colors duration-100 cursor-pointer ${
                    confirmDelete
                      ? 'bg-dark-error text-dark-on-error border-dark-error'
                      : 'bg-dark-surface-container-high text-dark-error border-dark-outline-variant hover:bg-dark-surface-bright'
                  }`}
                >
                  <MaterialIcon name="delete" className="text-base" />
                  <span>{confirmDelete ? 'تأكيد الحذف' : 'حذف الحملة'}</span>
                </button>
              </footer>
            </article>
          </aside>
        </div>
      </main>
    </div>
  );
}
