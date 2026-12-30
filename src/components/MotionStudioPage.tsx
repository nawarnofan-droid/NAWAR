import { useCallback, useEffect, useRef, useState } from 'react';
import { MaterialIcon } from './MaterialIcon';
import { StudioInspector } from './studio/StudioInspector';
import { useStudio } from '../context/StudioContext';
import { drawStudioFrame } from '../lib/canvasDrawers';
import {
  createInitialFX,
  Ripple,
  SCENE_NAMES,
  SCENARIO_HINTS,
  StudioThemeKey,
} from '../types/studio';

export function MotionStudioPage() {
  const {
    config,
    updateConfig,
    studioTheme,
    setStudioTheme,
    selectedSceneIndex,
    setSelectedSceneIndex,
    navigate,
  } = useStudio();

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const configRef = useRef(config);
  configRef.current = config;

  const playingRef = useRef(true);
  const loopRef = useRef(true);
  const elapsedRef = useRef(0);
  const pointerRef = useRef({
    x: 0,
    y: 0,
    active: false,
    down: false,
    lastX: 0,
    lastY: 0,
  });
  const logoDragRef = useRef(false);
  const logoPulseRef = useRef(0);
  const ripplesRef = useRef<Ripple[]>([]);
  const fxRef = useRef(createInitialFX());

  const productImgRef = useRef<HTMLImageElement | null>(null);
  const stepImgsRef = useRef<Record<number, HTMLImageElement>>({});

  const [playing, setPlaying] = useState(true);
  const [loop, setLoop] = useState(true);
  const [timecodeText, setTimecodeText] = useState('00:00.0 / 00:10.5');
  const [scrubberValue, setScrubberValue] = useState(0);
  const [activeSceneIndex, setActiveSceneIndex] = useState(selectedSceneIndex);
  const [pointerTelemetry, setPointerTelemetry] = useState('X: 0.00 · Y: 0.00');
  const [scenarioTelemetry, setScenarioTelemetry] = useState('تدوير المنصة: 0°');
  const [snapshotUrl, setSnapshotUrl] = useState<string | null>(null);

  const totalDuration = config.scenes.reduce((sum, s) => sum + s.duration, 0);

  // Preload uploaded product image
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

  // Preload per-step custom images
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

  // Sync elapsed when navigated with a preselected scene
  useEffect(() => {
    let offset = 0;
    for (let i = 0; i < selectedSceneIndex; i++) {
      offset += configRef.current.scenes[i]?.duration || 0;
    }
    elapsedRef.current = offset + 0.05;
    setActiveSceneIndex(selectedSceneIndex);
  }, [selectedSceneIndex]);

  const resetFX = useCallback(() => {
    fxRef.current = createInitialFX();
    setScenarioTelemetry('تدوير المنصة: 0°');
  }, []);

  const jumpToScene = useCallback(
    (idx: number) => {
      setSelectedSceneIndex(idx);
      let startOffset = 0;
      for (let i = 0; i < idx; i++) startOffset += configRef.current.scenes[i]?.duration || 0;
      elapsedRef.current = startOffset + 0.05;
      setActiveSceneIndex(idx);
    },
    [setSelectedSceneIndex]
  );

  const handleScenarioLoaded = useCallback(() => {
    elapsedRef.current = 0;
    resetFX();
  }, [resetFX]);

  // Main 60 FPS Canvas Engine Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let lastTime: number | null = null;
    let lastTc = '';
    let lastScrub = -1;
    let lastActiveIdx = -1;
    let lastTele = '';
    let rafId = 0;

    const render = (now: number) => {
      const cfg = configRef.current;
      const dt = lastTime === null ? 0 : Math.min(0.1, (now - lastTime) / 1000) * cfg.speed;
      lastTime = now;

      const scenes = cfg.scenes;
      const totalDur = Math.max(0.1, scenes.reduce((sum, s) => sum + s.duration, 0));

      if (playingRef.current) {
        elapsedRef.current += dt;
        if (elapsedRef.current >= totalDur) {
          if (loopRef.current) {
            elapsedRef.current = elapsedRef.current % totalDur;
          } else {
            elapsedRef.current = totalDur;
            playingRef.current = false;
            setPlaying(false);
          }
        }
      }

      let acc = 0;
      let activeIdx = 0;
      let localElapsed = elapsedRef.current;
      for (let i = 0; i < scenes.length; i++) {
        if (elapsedRef.current <= acc + scenes[i].duration || i === scenes.length - 1) {
          activeIdx = i;
          localElapsed = Math.max(0, elapsedRef.current - acc);
          break;
        }
        acc += scenes[i].duration;
      }

      const activeScene = scenes[activeIdx];
      const p = Math.min(1, localElapsed / Math.max(0.1, activeScene.duration));

      // Update Interactive Scenario Physics
      const fx = fxRef.current;
      fx.pedestalSpin += fx.pedestalVel * 0.04;
      fx.pedestalVel *= 0.92;
      if (cfg.interactiveScenarios && activeScene.type === 'neon') {
        if (pointerRef.current.down) fx.portalCharge = Math.min(1, fx.portalCharge + 0.018);
        else fx.portalCharge = Math.max(0.2, fx.portalCharge - 0.006);
      }
      fx.portalBurst *= 0.91;
      fx.bloomSpread *= 0.985;
      fx.waveImpulse *= 0.96;
      fx.iceShards = fx.iceShards.filter((s) => s.alpha > 0.04);
      fx.iceShards.forEach((s) => {
        s.x += s.vx;
        s.y += s.vy;
        s.vy += 0.22;
        s.rot += 0.08;
        s.alpha *= 0.95;
      });

      ripplesRef.current = ripplesRef.current.filter((rp) => rp.age < 1);
      ripplesRef.current.forEach((rp) => {
        rp.age += 0.025;
      });

      logoPulseRef.current *= 0.92;

      // Throttled HUD updates
      const tc = `00:${elapsedRef.current.toFixed(1).padStart(4, '0')} / 00:${totalDur.toFixed(1).padStart(4, '0')}`;
      if (tc !== lastTc) {
        lastTc = tc;
        setTimecodeText(tc);
      }

      const scrub = Math.round((elapsedRef.current / totalDur) * 1000);
      if (Math.abs(scrub - lastScrub) >= 3) {
        lastScrub = scrub;
        setScrubberValue(scrub);
      }

      if (activeIdx !== lastActiveIdx) {
        lastActiveIdx = activeIdx;
        setActiveSceneIndex(activeIdx);
      }

      let tele = '';
      if (activeScene.type === 'ice') tele = `تكسر الجليد: ${Math.round(fx.iceBreak * 100)}%`;
      else if (activeScene.type === 'neon')
        tele = `شحن البوابة: ${Math.round(fx.portalCharge * 100)}%`;
      else if (activeScene.type === 'bloom')
        tele = `تفتّح البتلات: ${Math.round(fx.bloomSpread * 100)}%`;
      else if (activeScene.type === 'ocean')
        tele = `طاقة الموجة: ${Math.round((fx.waveImpulse / 1.5) * 100)}%`;
      else tele = `تدوير المنصة: ${Math.round(((fx.pedestalSpin * 180) / Math.PI) % 360)}°`;

      if (tele !== lastTele) {
        lastTele = tele;
        setScenarioTelemetry(tele);
      }

      const activeImg =
        (activeScene.stepImgSrc && stepImgsRef.current[activeScene.id]) || productImgRef.current;

      drawStudioFrame({
        ctx,
        now,
        config: cfg,
        activeScene,
        localElapsed,
        p,
        fx,
        ripples: ripplesRef.current,
        pointer: pointerRef.current,
        logoDragging: logoDragRef.current,
        logoPulse: logoPulseRef.current,
        activeImg,
      });

      rafId = requestAnimationFrame(render);
    };

    const handleGlobalUp = () => {
      logoDragRef.current = false;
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
        cfg.interactiveScenarios &&
        cfg.scenes[idx]?.type === 'neon' &&
        fxRef.current.portalCharge > 0.45
      ) {
        fxRef.current.portalBurst = 1.0;
        ripplesRef.current.push({ x: 540, y: 670, age: 0 });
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

  const getCanvasCoords = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    return {
      nx: Math.max(-1, Math.min(1, nx)),
      ny: Math.max(-1, Math.min(1, ny)),
      cx: ((e.clientX - rect.left) / rect.width) * e.currentTarget.width,
      cy: ((e.clientY - rect.top) / rect.height) * e.currentTarget.height,
    };
  };

  const getCurrentSceneType = () => {
    const scenes = configRef.current.scenes;
    let acc = 0;
    for (let i = 0; i < scenes.length; i++) {
      if (elapsedRef.current <= acc + scenes[i].duration || i === scenes.length - 1) {
        return scenes[i].type;
      }
      acc += scenes[i].duration;
    }
    return scenes[0]?.type || 'pedestal';
  };

  const spawnIceImpact = (cx: number, cy: number, amount: number) => {
    const fx = fxRef.current;
    fx.iceBreak = Math.min(1, fx.iceBreak + amount);
    fx.iceCracks.push({
      x: cx,
      y: cy,
      angle: Math.random() * Math.PI * 2,
      len: 90 + Math.random() * 140,
    });
    if (fx.iceCracks.length > 26) fx.iceCracks.shift();
    for (let i = 0; i < 4; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 2 + Math.random() * 5;
      fx.iceShards.push({
        x: cx,
        y: cy,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 2,
        size: 10 + Math.random() * 18,
        rot: Math.random() * Math.PI,
        alpha: 0.95,
      });
    }
    if (fx.iceShards.length > 36) fx.iceShards.splice(0, 4);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const { nx, ny, cx, cy } = getCanvasCoords(e);
    pointerRef.current = { x: nx, y: ny, active: true, down: true, lastX: nx, lastY: ny };

    const cfg = configRef.current;
    if (
      cfg.logo.visible &&
      Math.hypot(cx - cfg.logo.x, cy - cfg.logo.y) <= 85 * cfg.logo.scale
    ) {
      logoDragRef.current = true;
      logoPulseRef.current = 1.0;
      return;
    }

    ripplesRef.current.push({ x: cx, y: cy, age: 0 });
    if (cfg.interactiveScenarios) {
      const scType = getCurrentSceneType();
      if (scType === 'ice') spawnIceImpact(cx, cy, 0.22);
      else if (scType === 'ocean') {
        fxRef.current.waveImpulse = Math.min(1.5, fxRef.current.waveImpulse + 0.55);
      } else if (scType === 'bloom') {
        fxRef.current.bloomSpread = Math.min(1, fxRef.current.bloomSpread + 0.25);
      }
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const { nx, ny, cx, cy } = getCanvasCoords(e);
    const dx = nx - pointerRef.current.lastX;
    const dy = ny - pointerRef.current.lastY;
    pointerRef.current.lastX = nx;
    pointerRef.current.lastY = ny;
    pointerRef.current.x = nx;
    pointerRef.current.y = ny;
    pointerRef.current.active = true;
    setPointerTelemetry(`X: ${nx.toFixed(2)} · Y: ${ny.toFixed(2)}`);

    if (logoDragRef.current) {
      const clampedX = Math.max(80, Math.min(1000, cx));
      const clampedY = Math.max(60, Math.min(1290, cy));
      updateConfig('logo', { ...configRef.current.logo, x: clampedX, y: clampedY });
      return;
    }

    if (configRef.current.interactiveScenarios) {
      const scType = getCurrentSceneType();
      const speed = Math.hypot(dx, dy);
      if (scType === 'pedestal' && pointerRef.current.down) {
        fxRef.current.pedestalVel += dx * 2.4;
      } else if (scType === 'ice' && pointerRef.current.down && speed > 0.025) {
        spawnIceImpact(cx, cy, 0.08);
      } else if (scType === 'bloom') {
        fxRef.current.bloomSpread = Math.min(1, fxRef.current.bloomSpread + speed * 0.9);
      } else if (scType === 'ocean') {
        fxRef.current.waveImpulse = Math.min(1.5, fxRef.current.waveImpulse + speed * 1.4);
      }
    }
  };

  const handlePlayToggle = () => {
    const next = !playingRef.current;
    playingRef.current = next;
    setPlaying(next);
  };

  const handlePause = () => {
    playingRef.current = false;
    setPlaying(false);
  };

  const handleReplay = () => {
    elapsedRef.current = 0;
    playingRef.current = true;
    setPlaying(true);
    setScrubberValue(0);
  };

  const handleLoopToggle = () => {
    const next = !loopRef.current;
    loopRef.current = next;
    setLoop(next);
  };

  const handleScrub = (val: number) => {
    setScrubberValue(val);
    elapsedRef.current = (val / 1000) * Math.max(0.1, totalDuration);
  };

  const handleSnapshot = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    try {
      setSnapshotUrl(canvas.toDataURL('image/png'));
    } catch {
      // Ignore tainted canvas errors
    }
  };

  const currentStageScene = config.scenes[activeSceneIndex] || config.scenes[0];

  return (
    <div className="min-h-screen flex flex-col bg-dark-background text-dark-on-background">
      {/* Top Studio Transport Bar */}
      <header className="sticky top-0 z-30 bg-dark-surface-container-low border-b border-dark-outline-variant px-gutter-xl py-gutter-md flex flex-wrap items-center justify-between gap-gutter-md">
        {/* Brand Identity */}
        <button
          type="button"
          onClick={() => navigate('landing')}
          className="flex items-center gap-gutter-md text-right cursor-pointer"
          aria-label="العودة إلى الصفحة الرئيسية"
        >
          <div className="w-9 h-9 rounded bg-dark-primary text-dark-on-primary flex items-center justify-center">
            <MaterialIcon name="movie_filter" className="text-xl" />
          </div>
          <div className="flex flex-col">
            <div className="flex items-center gap-gutter-sm">
              <span className="font-title text-title-md text-dark-on-surface tracking-wide whitespace-nowrap">
                NOIR STUDIO
              </span>
              <span className="px-gutter-sm py-0.5 rounded-full bg-dark-surface-container-high border border-dark-outline-variant font-label text-label-sm text-dark-primary whitespace-nowrap">
                LIVE ENGINE
              </span>
            </div>
            <span className="font-body text-body-sm text-dark-on-surface-variant whitespace-nowrap">
              استوديو الإعلانات الحركية التفاعلية
            </span>
          </div>
        </button>

        {/* Center Playback Transport */}
        <div className="flex items-center gap-gutter-sm bg-dark-surface-container border border-dark-outline-variant rounded-md px-gutter-md py-gutter-xs">
          <button
            type="button"
            onClick={handlePlayToggle}
            className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-xs rounded bg-dark-primary text-dark-on-primary font-label text-label-lg hover:bg-accent-gold transition-colors duration-100 whitespace-nowrap cursor-pointer"
          >
            <MaterialIcon name={playing ? 'pause' : 'play_arrow'} className="text-base" />
            <span>{playing ? 'إيقاف مؤقت' : 'تشغيل الإعلان'}</span>
          </button>

          <button
            type="button"
            onClick={handlePause}
            aria-label="إيقاف مؤقت"
            className="inline-flex items-center justify-center w-8 h-8 rounded bg-dark-surface-container-high text-dark-on-surface border border-dark-outline-variant hover:bg-dark-surface-bright transition-colors duration-100 cursor-pointer"
          >
            <MaterialIcon name="pause" className="text-base" />
          </button>

          <button
            type="button"
            onClick={handleReplay}
            aria-label="إعادة من البداية"
            className="inline-flex items-center justify-center w-8 h-8 rounded bg-dark-surface-container-high text-dark-on-surface border border-dark-outline-variant hover:bg-dark-surface-bright transition-colors duration-100 cursor-pointer"
          >
            <MaterialIcon name="replay" className="text-base" />
          </button>

          <div className="h-5 w-px bg-dark-outline-variant mx-gutter-xs" />

          <span
            className="font-mono text-mono-sm text-dark-primary tabular-nums px-gutter-xs whitespace-nowrap"
            dir="ltr"
          >
            {timecodeText}
          </span>
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-gutter-sm">
          <label className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded bg-dark-surface-container border border-dark-outline-variant">
            <MaterialIcon name="palette" className="text-base text-dark-primary" />
            <select
              value={studioTheme}
              onChange={(e) => setStudioTheme(e.target.value as StudioThemeKey)}
              aria-label="ألوان الاستوديو"
              className="bg-transparent border-0 p-0 font-label text-label-sm text-dark-on-surface focus:outline-none cursor-pointer"
            >
              <option value="cyber" className="bg-dark-surface-container text-dark-on-surface">
                كحلي سماوي
              </option>
              <option value="noir" className="bg-dark-surface-container text-dark-on-surface">
                ذهب نوار
              </option>
              <option value="emerald" className="bg-dark-surface-container text-dark-on-surface">
                زمردي فاحم
              </option>
              <option value="rose" className="bg-dark-surface-container text-dark-on-surface">
                مخمل مرجاني
              </option>
            </select>
          </label>

          <button
            type="button"
            onClick={handleLoopToggle}
            aria-pressed={loop}
            className={`inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded bg-dark-surface-container-high border font-label text-label-sm transition-colors duration-100 whitespace-nowrap cursor-pointer ${
              loop
                ? 'text-dark-primary border-dark-primary'
                : 'text-dark-on-surface-variant border-dark-outline-variant'
            }`}
          >
            <MaterialIcon name="all_inclusive" className="text-base" />
            <span>تكرار مستمر</span>
          </button>

          <button
            type="button"
            onClick={handleSnapshot}
            className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-xs rounded bg-dark-surface-container-high text-dark-on-surface border border-dark-outline-variant font-label text-label-lg hover:bg-dark-surface-bright transition-colors duration-100 whitespace-nowrap cursor-pointer"
          >
            <MaterialIcon name="photo_camera" className="text-base text-dark-primary" />
            <span>التقاط إطار</span>
          </button>
        </div>
      </header>

      {/* Main Studio Grid */}
      <main className="flex-1 grid grid-cols-1 lg:grid-cols-[410px_1fr] gap-0">
        {/* Right Inspector Column (RTL Start) */}
        <StudioInspector
          pointerTelemetry={pointerTelemetry}
          scenarioTelemetry={scenarioTelemetry}
          onResetFX={resetFX}
          onJumpToScene={jumpToScene}
          onLogoPulse={() => {
            logoPulseRef.current = 1.0;
          }}
          onScenarioLoaded={handleScenarioLoaded}
        />

        {/* Left Stage & Timeline Column */}
        <section className="flex flex-col bg-dark-surface-container-lowest min-w-0">
          {/* Live Stage Area */}
          <div className="flex-1 flex flex-col items-center justify-center p-gutter-xl gap-gutter-md relative">
            {/* Stage HUD Top */}
            <div className="w-full max-w-2xl flex flex-wrap items-center justify-between gap-gutter-sm">
              <div className="flex items-center gap-gutter-sm flex-wrap">
                <span className="px-gutter-md py-gutter-xs rounded-full bg-dark-surface-container border border-dark-outline-variant font-label text-label-sm text-dark-primary whitespace-nowrap">
                  المشهد 0{activeSceneIndex + 1} · {SCENE_NAMES[currentStageScene.type]}
                </span>
                <span className="font-body text-body-sm text-dark-on-surface-variant">
                  {config.interactiveScenarios
                    ? SCENARIO_HINTS[currentStageScene.type]
                    : 'الوضع التلقائي نشط (فعّل التفاعل الحي للتحكم المباشر)'}
                </span>
              </div>
              <div className="flex items-center gap-gutter-xs">
                <button
                  type="button"
                  aria-pressed={config.interactiveScenarios}
                  onClick={() => updateConfig('interactiveScenarios', !config.interactiveScenarios)}
                  className={`inline-flex items-center gap-gutter-xs px-gutter-sm py-0.5 rounded-full bg-dark-surface-container border font-label text-label-sm transition-colors duration-100 whitespace-nowrap cursor-pointer ${
                    config.interactiveScenarios
                      ? 'border-dark-primary text-dark-primary'
                      : 'border-dark-outline-variant text-dark-on-surface-variant'
                  }`}
                >
                  <MaterialIcon name="touch_app" className="text-sm" />
                  <span>تفاعل حي</span>
                </button>
                <button
                  type="button"
                  onClick={resetFX}
                  aria-label="إعادة ضبط التفاعل"
                  className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-dark-surface-container border border-dark-outline-variant text-dark-on-surface-variant hover:text-dark-primary hover:border-dark-primary transition-colors duration-100 cursor-pointer"
                >
                  <MaterialIcon name="refresh" className="text-sm" />
                </button>
                <span
                  className="font-mono text-mono-sm text-dark-on-surface-variant tabular-nums mr-gutter-xs whitespace-nowrap"
                  dir="ltr"
                >
                  1080 × 1350 · 60 FPS
                </span>
              </div>
            </div>

            {/* Canvas Container */}
            <div className="relative w-full max-w-md rounded-lg overflow-hidden border border-dark-outline-variant bg-dark-surface-container-lowest">
              <canvas
                ref={canvasRef}
                width={1080}
                height={1350}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerLeave={() => {
                  pointerRef.current.active = false;
                }}
                className="w-full h-auto block cursor-grab active:cursor-grabbing touch-none"
                aria-label="معاينة الإعلان التفاعلي"
              />
            </div>

            {/* Snapshot Preview Toast */}
            {snapshotUrl && (
              <div className="flex items-center gap-gutter-md px-gutter-lg py-gutter-sm rounded-md bg-dark-surface-container border border-dark-primary">
                <img
                  src={snapshotUrl}
                  alt="لقطة الإطار"
                  className="w-10 h-12 object-cover rounded-sm border border-dark-outline-variant"
                />
                <div className="flex flex-col">
                  <span className="font-label text-label-sm text-dark-primary">
                    تم التقاط الإطار بنجاح
                  </span>
                  <span className="font-body text-body-sm text-dark-on-surface-variant">
                    يمكنك معاينة اللقطة أو تحميلها كصورة PNG.
                  </span>
                </div>
                <a
                  href={snapshotUrl}
                  download={`${(config.productName || 'noir-frame').toLowerCase().replace(/\s+/g, '-')}.png`}
                  className="px-gutter-sm py-gutter-xs rounded bg-dark-primary text-dark-on-primary font-label text-label-sm hover:bg-accent-gold transition-colors duration-100 whitespace-nowrap"
                >
                  حفظ PNG
                </a>
                <button
                  type="button"
                  onClick={() => setSnapshotUrl(null)}
                  aria-label="إغلاق المعاينة"
                  className="text-dark-on-surface-variant hover:text-dark-on-surface cursor-pointer"
                >
                  <MaterialIcon name="close" className="text-base" />
                </button>
              </div>
            )}
          </div>

          {/* Bottom Multi-Scene Timeline */}
          <div className="bg-dark-surface-container-low border-t border-dark-outline-variant p-gutter-md flex flex-col gap-gutter-sm">
            <div className="flex items-center gap-gutter-md">
              <span className="font-label text-label-sm text-dark-on-surface-variant shrink-0">
                الخط الزمني
              </span>
              <input
                type="range"
                min={0}
                max={1000}
                value={scrubberValue}
                onChange={(e) => handleScrub(Number(e.target.value))}
                aria-label="شريط الخط الزمني"
                className="w-full h-1.5 rounded-full bg-dark-surface-container-highest noir-range cursor-pointer"
                dir="ltr"
              />
              <span
                className="font-mono text-mono-sm text-dark-on-surface tabular-nums shrink-0"
                dir="ltr"
              >
                {totalDuration.toFixed(1)}s
              </span>
            </div>

            <div className="flex items-center gap-gutter-sm overflow-x-auto studio-scroll pb-gutter-xs">
              {config.scenes.map((sc, idx) => {
                const active = idx === selectedSceneIndex;
                const clipLabel = sc.stepTitle
                  ? `${SCENE_NAMES[sc.type]} · ${sc.stepTitle}`
                  : SCENE_NAMES[sc.type];
                return (
                  <button
                    key={sc.id}
                    type="button"
                    onClick={() => jumpToScene(idx)}
                    className={`shrink-0 min-w-44 p-gutter-sm rounded border text-right flex flex-col gap-gutter-xs transition-colors duration-100 cursor-pointer ${
                      active
                        ? 'bg-dark-surface-container-high border-dark-primary'
                        : 'bg-dark-surface-container border-dark-outline-variant hover:bg-dark-surface-container-high'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-gutter-sm">
                      <span className="font-mono text-mono-sm text-dark-primary tabular-nums">
                        0{idx + 1}
                      </span>
                      <span className="font-mono text-mono-sm text-dark-on-surface-variant tabular-nums">
                        {sc.duration.toFixed(1)}s
                      </span>
                    </div>
                    <span className="font-label text-label-sm text-dark-on-surface truncate max-w-40">
                      {clipLabel}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
