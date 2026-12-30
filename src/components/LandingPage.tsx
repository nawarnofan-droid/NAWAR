import { useEffect, useRef, useState } from 'react';
import { MaterialIcon } from './MaterialIcon';
import { useStudio } from '../context/StudioContext';
import { DEMO_CHAPTERS, drawHeroPreview, drawStudioDemoFrame } from '../lib/canvasDrawers';
import { WorldKey, WORLDS } from '../types/studio';

const ENGINES = [
  {
    icon: 'animation',
    title: 'Motion Engine · محرك الحركة',
    description: 'منحنيات تسارع احترافية (Cubic, Quart, Spring) ومسارات دخول وطفو مخصصة للمنتج والنصوص.',
  },
  {
    icon: 'layers',
    title: 'Background Lab · مختبر الخلفيات',
    description: 'خلفيات حية متعددة الطبقات: هالات ضوئية حجمية، شبكة أفق ثلاثية الأبعاد، وجزيئات متحركة.',
  },
  {
    icon: 'view_carousel',
    title: 'Scene Builder · تركيب السيناريو',
    description: 'خط زمني لتركيب إعلان كامل من عدة مشاهد متتابعة مع التحكم في مدة كل مشهد وانتقالاته.',
  },
  {
    icon: 'touch_app',
    title: 'Interaction Lab · مختبر التفاعل',
    description: 'استجابة فورية لحركة الماوس بإمالة المنتج وبقعة ضوء ديناميكية وموجات تفاعلية عند النقر.',
  },
  {
    icon: 'auto_awesome',
    title: 'Creative Effects · المؤثرات الإبداعية',
    description: 'لمسات بصرية سينمائية تشمل التوهج (Bloom)، تعتيم الحواف (Vignette)، والومضات الضوئية العابرة.',
  },
  {
    icon: 'inventory_2',
    title: 'Universal Products · أي منتج',
    description: 'مفتوحة لجميع المنتجات: ساعات، إلكترونيات، عطور، مستحضرات عناية، أو أي صورة ترفعها من جهازك.',
  },
];

const WORKFLOW_STEPS = [
  {
    icon: 'cloud_upload',
    title: 'أدخل صورة منتجك وبياناته',
    description: 'ارفع صورة المنتج بصيغة PNG أو JPG أو اختر من النماذج الجاهزة، وأضف الاسم والعنوان التسويقي.',
  },
  {
    icon: 'palette',
    title: 'اختر العالم البصري وطبقات العمق',
    description: 'خصص الإضاءة المحيطة، الهالات الضوئية، وشبكة المنظور لتناسب هوية علامتك التجارية.',
  },
  {
    icon: 'movie_edit',
    title: 'ركّب المشاهد وشغّل الإعلان',
    description: 'رتّب تسلسل المشاهد على الخط الزمني واضبط حركة الكاميرا والمؤثرات في الوقت الفعلي.',
  },
];

const WORLD_KEYS: WorldKey[] = ['noir', 'ice', 'neon', 'rose'];

export function LandingPage() {
  const { navigate } = useStudio();
  const [activeWorld, setActiveWorld] = useState<WorldKey>('noir');

  const heroCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef({ x: 0, y: 0 });
  const activeWorldRef = useRef<WorldKey>(activeWorld);
  activeWorldRef.current = activeWorld;

  // Walkthrough demo video state
  const demoCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const demoElapsedRef = useRef(0);
  const demoPlayingRef = useRef(true);
  const [demoPlaying, setDemoPlaying] = useState(true);
  const [demoChapter, setDemoChapter] = useState(0);
  const [demoScrubber, setDemoScrubber] = useState(0);
  const [demoSeconds, setDemoSeconds] = useState(0);

  // Hero Interactive Stage Loop
  useEffect(() => {
    const canvas = heroCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    const render = (now: number) => {
      drawHeroPreview(
        ctx,
        canvas.width,
        canvas.height,
        now,
        activeWorldRef.current,
        pointerRef.current.x,
        pointerRef.current.y
      );
      rafId = requestAnimationFrame(render);
    };
    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, []);

  // Walkthrough Demo Canvas Loop (16s, 4 chapters)
  useEffect(() => {
    const demoCanvas = demoCanvasRef.current;
    if (!demoCanvas) return;
    const dctx = demoCanvas.getContext('2d');
    if (!dctx) return;

    const DEMO_DURATION = 16.0;
    let demoLast: number | null = null;
    let lastSec = -1;
    let lastCh = -1;
    let lastScrub = -1;
    let rafId = 0;

    const renderDemo = (now: number) => {
      const dt = demoLast === null ? 0 : Math.min(0.1, (now - demoLast) / 1000);
      demoLast = now;
      if (demoPlayingRef.current) {
        demoElapsedRef.current = (demoElapsedRef.current + dt) % DEMO_DURATION;
      }

      const elapsed = demoElapsedRef.current;
      const chIdx = Math.min(3, Math.floor(elapsed / 4.0));
      const chP = (elapsed % 4.0) / 4.0;
      const sec = Math.floor(elapsed);
      const scrub = Math.round((elapsed / DEMO_DURATION) * 1000);

      if (sec !== lastSec) {
        lastSec = sec;
        setDemoSeconds(sec);
      }
      if (chIdx !== lastCh) {
        lastCh = chIdx;
        setDemoChapter(chIdx);
      }
      if (Math.abs(scrub - lastScrub) >= 4) {
        lastScrub = scrub;
        setDemoScrubber(scrub);
      }

      drawStudioDemoFrame(dctx, now, chIdx, chP);
      rafId = requestAnimationFrame(renderDemo);
    };

    rafId = requestAnimationFrame(renderDemo);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const toggleDemoPlay = () => {
    const next = !demoPlayingRef.current;
    demoPlayingRef.current = next;
    setDemoPlaying(next);
  };

  const restartDemo = () => {
    demoElapsedRef.current = 0;
    demoPlayingRef.current = true;
    setDemoPlaying(true);
    setDemoChapter(0);
    setDemoSeconds(0);
    setDemoScrubber(0);
  };

  const jumpToChapter = (idx: number) => {
    demoElapsedRef.current = idx * 4.0 + 0.05;
    demoPlayingRef.current = true;
    setDemoPlaying(true);
    setDemoChapter(idx);
    setDemoSeconds(idx * 4);
    setDemoScrubber(Math.round(((idx * 4.0 + 0.05) / 16.0) * 1000));
  };

  const handleScrub = (val: number) => {
    demoElapsedRef.current = (val / 1000) * 16.0;
    setDemoScrubber(val);
    setDemoSeconds(Math.floor(demoElapsedRef.current));
    setDemoChapter(Math.min(3, Math.floor(demoElapsedRef.current / 4.0)));
  };

  const handleHeroPointerMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    pointerRef.current.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointerRef.current.y = ((e.clientY - rect.top) / rect.height) * 2 - 1;
  };

  const handleHeroPointerLeave = () => {
    pointerRef.current.x = 0;
    pointerRef.current.y = 0;
  };

  return (
    <div className="min-h-screen flex flex-col bg-dark-background text-dark-on-background">
      {/* Top Site Navigation */}
      <header className="sticky top-0 z-30 bg-dark-surface-container-low border-b border-dark-outline-variant px-gutter-xl py-gutter-md">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-gutter-lg">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="flex items-center gap-gutter-md shrink-0"
          >
            <div className="w-9 h-9 rounded bg-dark-primary text-dark-on-primary flex items-center justify-center">
              <MaterialIcon name="movie_filter" className="text-xl" />
            </div>
            <div className="flex items-center gap-gutter-sm">
              <span className="font-title text-title-md text-dark-on-surface tracking-wide whitespace-nowrap">
                NOIR STUDIO
              </span>
              <span className="px-gutter-sm py-0.5 rounded-full bg-dark-surface-container-high border border-dark-outline-variant font-label text-label-sm text-dark-primary whitespace-nowrap">
                2.0
              </span>
            </div>
          </a>

          <nav aria-label="التنقل الرئيسي" className="hidden md:flex items-center gap-gutter-xl">
            <a
              href="#engines"
              className="font-label text-label-lg text-dark-on-surface-variant hover:text-dark-on-surface transition-colors duration-100 whitespace-nowrap"
            >
              المحركات
            </a>
            <a
              href="#studio-video"
              className="font-label text-label-lg text-dark-on-surface-variant hover:text-dark-on-surface transition-colors duration-100 whitespace-nowrap"
            >
              فيديو الشرح
            </a>
            <a
              href="#worlds"
              className="font-label text-label-lg text-dark-on-surface-variant hover:text-dark-on-surface transition-colors duration-100 whitespace-nowrap"
            >
              العوالم
            </a>
            <a
              href="#pricing"
              className="font-label text-label-lg text-dark-on-surface-variant hover:text-dark-on-surface transition-colors duration-100 whitespace-nowrap"
            >
              الأسعار
            </a>
            <button
              type="button"
              onClick={() => navigate('campaign')}
              className="font-label text-label-lg text-dark-on-surface-variant hover:text-dark-primary transition-colors duration-100 whitespace-nowrap cursor-pointer"
            >
              نموذج حملة
            </button>
          </nav>

          <div className="flex items-center gap-gutter-sm shrink-0">
            <button
              type="button"
              onClick={() => navigate('studio', { world: activeWorld })}
              className="inline-flex items-center justify-center gap-gutter-xs px-gutter-lg py-gutter-sm rounded bg-dark-primary text-dark-on-primary font-label text-label-lg hover:bg-accent-gold transition-colors duration-100 whitespace-nowrap cursor-pointer"
            >
              <span>افتح الاستوديو</span>
              <MaterialIcon name="arrow_back" className="text-base" />
            </button>
          </div>
        </div>
      </header>

      <main id="top" className="flex-1">
        {/* Hero Section with Live Interactive Stage Preview */}
        <section className="px-gutter-xl py-section border-b border-dark-outline-variant">
          <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-[1.1fr_0.9fr] gap-section items-center">
            {/* Hero Copy */}
            <div className="flex flex-col gap-gutter-xl items-start">
              <div className="flex flex-col gap-gutter-md">
                <h1 className="font-display text-display-lg-mobile md:text-display-lg text-dark-on-surface text-balance">
                  حوّل صورة أي منتج إلى إعلان متحرك تفاعلي في دقائق
                </h1>
                <p className="font-body text-body-md text-dark-on-surface-variant max-w-prose text-pretty">
                  منصة إنتاج إعلانات حركية متكاملة: ارفع صورة منتجك، اختر عالماً بصرياً حياً، ركّب
                  سيناريو من عدة مشاهد، وتحكم في تفاعل الكاميرا والماوس والمؤثرات السينمائية مباشرة
                  في المتصفح.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-gutter-md">
                <button
                  type="button"
                  onClick={() => navigate('studio', { world: activeWorld })}
                  className="inline-flex items-center justify-center gap-gutter-sm px-gutter-xl py-gutter-md rounded bg-dark-primary text-dark-on-primary font-label text-label-lg hover:bg-accent-gold transition-colors duration-100 whitespace-nowrap cursor-pointer"
                >
                  <MaterialIcon name="play_circle" className="text-lg" />
                  <span>ابدأ في الاستوديو الآن</span>
                </button>

                <a
                  href="#engines"
                  className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-md rounded bg-dark-surface-container-high text-dark-on-surface border border-dark-outline-variant font-label text-label-lg hover:bg-dark-surface-bright transition-colors duration-100 whitespace-nowrap"
                >
                  <MaterialIcon name="explore" className="text-lg text-dark-primary" />
                  <span>استكشف المحركات</span>
                </a>
              </div>

              {/* Interactive World Switcher for Hero Demo */}
              <div className="flex flex-col gap-gutter-sm pt-gutter-md border-t border-dark-outline-variant w-full">
                <span className="font-label text-label-sm text-dark-on-surface-variant">
                  جرّب تبديل العالم البصري وحرّك الماوس فوق العرض:
                </span>
                <div className="flex flex-wrap items-center gap-gutter-sm">
                  {WORLD_KEYS.map((key) => {
                    const isActive = activeWorld === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setActiveWorld(key)}
                        className={`px-gutter-md py-gutter-xs rounded font-label text-label-sm border transition-colors duration-100 whitespace-nowrap cursor-pointer ${
                          isActive
                            ? 'bg-dark-surface-container-high border-dark-primary text-dark-primary'
                            : 'bg-dark-surface-container border-dark-outline-variant text-dark-on-surface-variant hover:text-dark-on-surface'
                        }`}
                      >
                        {WORLDS[key].name}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Live Interactive Hero Canvas */}
            <div className="flex flex-col gap-gutter-sm items-center">
              <div className="w-full max-w-md rounded-lg overflow-hidden border border-dark-outline-variant bg-dark-surface-container-lowest">
                <canvas
                  ref={heroCanvasRef}
                  width={900}
                  height={1050}
                  onMouseMove={handleHeroPointerMove}
                  onMouseLeave={handleHeroPointerLeave}
                  className="w-full h-auto block cursor-crosshair"
                  aria-label="عرض حي تفاعلي للمنتج"
                />
              </div>
              <div className="w-full max-w-md flex items-center justify-between px-gutter-xs">
                <span className="font-body text-body-sm text-dark-on-surface-variant">
                  معاينة حية من محرك NOIR
                </span>
                <span className="font-mono text-mono-sm text-dark-primary tabular-nums" dir="ltr">
                  INTERACTIVE · 60 FPS
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* 6 Core Studio Engines */}
        <section
          id="engines"
          className="px-gutter-xl py-section bg-dark-surface-container-low border-b border-dark-outline-variant"
        >
          <div className="max-w-6xl mx-auto flex flex-col gap-gutter-xl">
            <div className="flex flex-col gap-gutter-xs max-w-2xl">
              <h2 className="font-headline text-headline-lg text-dark-on-surface">
                ستة محركات حقيقية داخل استوديو واحد
              </h2>
              <p className="font-body text-body-md text-dark-on-surface-variant">
                كل أداة في NOIR مصممة لتعمل فعلياً وتمنحك تحكماً كاملاً في الحركة، الخلفية، والتفاعل.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-lg items-stretch">
              {ENGINES.map((engine) => (
                <article
                  key={engine.title}
                  className="h-full rounded-md bg-dark-surface-container border border-dark-outline-variant p-gutter-xl flex flex-col gap-gutter-md"
                >
                  <div className="w-10 h-10 rounded bg-dark-surface-container-high border border-dark-outline-variant flex items-center justify-center text-dark-primary">
                    <MaterialIcon name={engine.icon} className="text-xl" />
                  </div>
                  <header className="flex flex-col gap-gutter-xs">
                    <h3 className="font-title text-title-md text-dark-on-surface">
                      {engine.title}
                    </h3>
                    <p className="font-body text-body-sm text-dark-on-surface-variant">
                      {engine.description}
                    </p>
                  </header>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Interactive Studio Walkthrough Video Showcase */}
        <section id="studio-video" className="px-gutter-xl py-section border-b border-dark-outline-variant">
          <div className="max-w-5xl mx-auto flex flex-col gap-gutter-xl">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md">
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm text-dark-primary">
                  عرض فيديو تفاعلي · 16 ثانية
                </span>
                <h2 className="font-headline text-headline-lg text-dark-on-surface">
                  شاهد كيف يعمل الاستوديو من الداخل
                </h2>
                <p className="font-body text-body-md text-dark-on-surface-variant">
                  جولة مرئية تشرح رفع المنتج، بناء الهوية واللوغو، تركيب الخط الزمني، والتفاعل الحي.
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigate('studio', { world: activeWorld })}
                className="inline-flex items-center justify-center gap-gutter-xs px-gutter-lg py-gutter-sm rounded bg-dark-surface-container-high border border-dark-outline-variant text-dark-primary font-label text-label-lg hover:border-dark-primary transition-colors duration-100 shrink-0 whitespace-nowrap cursor-pointer"
              >
                <MaterialIcon name="open_in_new" className="text-base" />
                <span>جرّب الخطوات مباشرة</span>
              </button>
            </div>

            {/* Cinema Video Frame */}
            <div className="rounded-lg overflow-hidden border border-dark-outline-variant bg-dark-surface-container-lowest flex flex-col">
              <div className="relative w-full aspect-video bg-dark-surface-container-lowest">
                <canvas
                  ref={demoCanvasRef}
                  width={1280}
                  height={720}
                  className="w-full h-full block"
                  aria-label="فيديو توضيحي لكيفية عمل الاستوديو"
                />
              </div>

              {/* Video Player Controls & Chapter Pills */}
              <div className="bg-dark-surface-container-low border-t border-dark-outline-variant p-gutter-md flex flex-col gap-gutter-md">
                <div className="flex items-center gap-gutter-md">
                  <button
                    type="button"
                    onClick={toggleDemoPlay}
                    aria-label="تشغيل أو إيقاف الفيديو"
                    className="inline-flex items-center justify-center w-9 h-9 rounded bg-dark-primary text-dark-on-primary hover:bg-accent-gold transition-colors duration-100 shrink-0 cursor-pointer"
                  >
                    <MaterialIcon name={demoPlaying ? 'pause' : 'play_arrow'} className="text-lg" />
                  </button>
                  <button
                    type="button"
                    onClick={restartDemo}
                    aria-label="إعادة الفيديو"
                    className="inline-flex items-center justify-center w-9 h-9 rounded bg-dark-surface-container-high border border-dark-outline-variant text-dark-on-surface hover:border-dark-primary transition-colors duration-100 shrink-0 cursor-pointer"
                  >
                    <MaterialIcon name="replay" className="text-lg" />
                  </button>
                  <input
                    type="range"
                    min={0}
                    max={1000}
                    value={demoScrubber}
                    onChange={(e) => handleScrub(Number(e.target.value))}
                    aria-label="شريط تقدم الفيديو"
                    className="w-full h-1.5 rounded-full bg-dark-surface-container-highest noir-range cursor-pointer"
                    dir="ltr"
                  />
                  <span
                    className="font-mono text-mono-sm text-dark-primary tabular-nums shrink-0"
                    dir="ltr"
                  >
                    00:{String(demoSeconds).padStart(2, '0')} / 00:16
                  </span>
                </div>

                {/* 4 Clickable Video Chapters */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-gutter-sm">
                  {DEMO_CHAPTERS.map((ch, idx) => {
                    const isActive = demoChapter === idx;
                    return (
                      <button
                        key={ch.time}
                        type="button"
                        onClick={() => jumpToChapter(idx)}
                        className={`p-gutter-sm rounded border text-right flex flex-col gap-gutter-xs transition-colors duration-100 cursor-pointer ${
                          isActive
                            ? 'bg-dark-surface-container-high border-dark-primary'
                            : 'bg-dark-surface-container border-dark-outline-variant hover:border-dark-primary'
                        }`}
                      >
                        <span
                          className={`font-mono text-mono-sm tabular-nums ${
                            isActive ? 'text-dark-primary' : 'text-dark-on-surface-variant'
                          }`}
                        >
                          {ch.time}
                        </span>
                        <span className="font-label text-label-sm text-dark-on-surface">
                          {ch.shortTitle}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3-Step Workflow & Visual Worlds */}
        <section id="workflow" className="px-gutter-xl py-section border-b border-dark-outline-variant">
          <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-section items-start">
            {/* Workflow Steps */}
            <div className="flex flex-col gap-gutter-xl">
              <div className="flex flex-col gap-gutter-xs">
                <h2 className="font-headline text-headline-lg text-dark-on-surface">
                  من صورة ثابتة إلى إعلان حي في ثلاث خطوات
                </h2>
                <p className="font-body text-body-md text-dark-on-surface-variant">
                  مسار عمل مباشر دون برامج مونتاج معقدة.
                </p>
              </div>

              <div className="flex flex-col gap-gutter-md">
                {WORKFLOW_STEPS.map((step) => (
                  <div
                    key={step.title}
                    className="p-gutter-lg rounded-md bg-dark-surface-container border border-dark-outline-variant flex items-start gap-gutter-md"
                  >
                    <MaterialIcon name={step.icon} className="text-2xl text-dark-primary shrink-0" />
                    <div className="flex flex-col gap-gutter-xs">
                      <h3 className="font-title text-title-md text-dark-on-surface">{step.title}</h3>
                      <p className="font-body text-body-sm text-dark-on-surface-variant">
                        {step.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Visual Worlds Preview Grid */}
            <div id="worlds" className="flex flex-col gap-gutter-xl">
              <div className="flex flex-col gap-gutter-xs">
                <h2 className="font-headline text-headline-lg text-dark-on-surface">
                  عوالم بصرية جاهزة للإطلاق
                </h2>
                <p className="font-body text-body-md text-dark-on-surface-variant">
                  كل عالم يضبط الإضاءة، الجزيئات، ونغمة العرض تلقائياً.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-gutter-md">
                {WORLD_KEYS.map((key) => {
                  const w = WORLDS[key];
                  const isTertiary = key === 'ice' || key === 'neon';
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => navigate('studio', { world: key })}
                      className="p-gutter-lg rounded-md bg-dark-surface-container border border-dark-outline-variant hover:border-dark-primary transition-colors duration-100 flex flex-col gap-gutter-sm text-right cursor-pointer"
                    >
                      <MaterialIcon
                        name={w.icon}
                        className={`text-2xl ${isTertiary ? 'text-dark-tertiary' : 'text-dark-primary'}`}
                      />
                      <h3 className="font-title text-title-md text-dark-on-surface">{w.name}</h3>
                      <p className="font-body text-body-sm text-dark-on-surface-variant">
                        {w.description}
                      </p>
                      <span
                        className={`mt-auto pt-gutter-xs font-label text-label-sm ${
                          isTertiary ? 'text-dark-tertiary' : 'text-dark-primary'
                        }`}
                      >
                        جرّب هذا العالم ←
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* Ad Design Pricing Section */}
        <section
          id="pricing"
          className="px-gutter-xl py-section bg-dark-surface-container-low border-b border-dark-outline-variant"
        >
          <div className="max-w-6xl mx-auto flex flex-col gap-gutter-xl">
            <div className="flex flex-col gap-gutter-xs max-w-2xl">
              <span className="font-label text-label-sm text-dark-primary">أسعار تصميم الإعلان</span>
              <h2 className="font-headline text-headline-lg text-dark-on-surface">
                باقات واضحة لتصميم إعلانك الاحترافي
              </h2>
              <p className="font-body text-body-md text-dark-on-surface-variant">
                سواء كنت تطلق منتجاً واحداً أو حملة متكاملة من عدة مشاهد، اختر الخطة المناسبة وابدأ فوراً.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch">
              {/* Tier 1 */}
              <article className="h-full rounded-md bg-dark-surface-container border border-dark-outline-variant p-gutter-xl flex flex-col gap-gutter-lg">
                <div className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-sm text-dark-on-surface-variant">
                    إعلان واحد
                  </span>
                  <h3 className="font-title text-title-md text-dark-on-surface">
                    باقة الإعلان السريع
                  </h3>
                  <div className="flex items-center gap-gutter-xs pt-gutter-xs">
                    <span className="font-mono text-display-lg text-dark-on-surface tabular-nums" dir="ltr">
                      $49
                    </span>
                    <span className="font-body text-body-sm text-dark-on-surface-variant">
                      / إعلان
                    </span>
                  </div>
                </div>

                <ul className="flex flex-col gap-gutter-sm text-body-sm text-dark-on-surface-variant flex-1">
                  <li className="flex items-center gap-gutter-xs">
                    <MaterialIcon name="check_circle" className="text-base text-dark-primary" />
                    <span>مشهد حركي تفاعلي واحد (1080×1350)</span>
                  </li>
                  <li className="flex items-center gap-gutter-xs">
                    <MaterialIcon name="check_circle" className="text-base text-dark-primary" />
                    <span>تصميم لوغو المنتج وإدراج الهوية</span>
                  </li>
                  <li className="flex items-center gap-gutter-xs">
                    <MaterialIcon name="check_circle" className="text-base text-dark-primary" />
                    <span>مؤثرات إضاءة وتوهج سينمائي</span>
                  </li>
                </ul>

                <button
                  type="button"
                  onClick={() => navigate('studio', { world: 'noir' })}
                  className="w-full inline-flex items-center justify-center gap-gutter-xs px-gutter-lg py-gutter-sm rounded bg-dark-surface-container-high border border-dark-outline-variant text-dark-on-surface font-label text-label-lg hover:border-dark-primary transition-colors duration-100 cursor-pointer"
                >
                  <span>صمّم إعلانك الآن</span>
                </button>
              </article>

              {/* Tier 2 (Featured) */}
              <article className="h-full rounded-md bg-dark-surface-container border-2 border-dark-primary p-gutter-xl flex flex-col gap-gutter-lg">
                <div className="flex flex-col gap-gutter-xs">
                  <div className="flex items-center justify-between gap-gutter-xs">
                    <span className="font-label text-label-sm text-dark-primary">
                      الأكثر طلباً للحملات
                    </span>
                    <span className="px-gutter-sm py-0.5 rounded-full bg-dark-surface-container-high border border-dark-primary text-dark-primary font-label text-label-sm">
                      موصى به
                    </span>
                  </div>
                  <h3 className="font-title text-title-md text-dark-on-surface">
                    باقة الحملة المتكاملة
                  </h3>
                  <div className="flex items-center gap-gutter-xs pt-gutter-xs">
                    <span className="font-mono text-display-lg text-dark-primary tabular-nums" dir="ltr">
                      $129
                    </span>
                    <span className="font-body text-body-sm text-dark-on-surface-variant">
                      / حملة
                    </span>
                  </div>
                </div>

                <ul className="flex flex-col gap-gutter-sm text-body-sm text-dark-on-surface flex-1">
                  <li className="flex items-center gap-gutter-xs">
                    <MaterialIcon name="check_circle" className="text-base text-dark-primary" />
                    <span>حتى 5 خطوات ومشاهد مترابطة</span>
                  </li>
                  <li className="flex items-center gap-gutter-xs">
                    <MaterialIcon name="check_circle" className="text-base text-dark-primary" />
                    <span>سيناريوهات تفاعلية (جليد، نيون، بتلات)</span>
                  </li>
                  <li className="flex items-center gap-gutter-xs">
                    <MaterialIcon name="check_circle" className="text-base text-dark-primary" />
                    <span>تخصيص صور ونصوص وشعار كل خطوة</span>
                  </li>
                  <li className="flex items-center gap-gutter-xs">
                    <MaterialIcon name="check_circle" className="text-base text-dark-primary" />
                    <span>ملف مشروع مفتوح للتعديل في الاستوديو</span>
                  </li>
                </ul>

                <button
                  type="button"
                  onClick={() => navigate('studio', { world: 'noir' })}
                  className="w-full inline-flex items-center justify-center gap-gutter-xs px-gutter-lg py-gutter-sm rounded bg-dark-primary text-dark-on-primary font-label text-label-lg hover:bg-accent-gold transition-colors duration-100 cursor-pointer"
                >
                  <span>ابدأ حملتك الآن</span>
                </button>
              </article>

              {/* Tier 3 */}
              <article className="h-full rounded-md bg-dark-surface-container border border-dark-outline-variant p-gutter-xl flex flex-col gap-gutter-lg">
                <div className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-sm text-dark-on-surface-variant">
                    للشركات والوكالات
                  </span>
                  <h3 className="font-title text-title-md text-dark-on-surface">
                    باقة العلامات التجارية
                  </h3>
                  <div className="flex items-center gap-gutter-xs pt-gutter-xs">
                    <span className="font-mono text-display-lg text-dark-on-surface tabular-nums" dir="ltr">
                      $299
                    </span>
                    <span className="font-body text-body-sm text-dark-on-surface-variant">
                      / شهرياً
                    </span>
                  </div>
                </div>

                <ul className="flex flex-col gap-gutter-sm text-body-sm text-dark-on-surface-variant flex-1">
                  <li className="flex items-center gap-gutter-xs">
                    <MaterialIcon name="check_circle" className="text-base text-dark-primary" />
                    <span>إعلانات وحملات غير محدودة</span>
                  </li>
                  <li className="flex items-center gap-gutter-xs">
                    <MaterialIcon name="check_circle" className="text-base text-dark-primary" />
                    <span>نظام هوية بصرية ولوغو تفاعلي خاص</span>
                  </li>
                  <li className="flex items-center gap-gutter-xs">
                    <MaterialIcon name="check_circle" className="text-base text-dark-primary" />
                    <span>أولوية الدعم والتصدير الفوري</span>
                  </li>
                </ul>

                <button
                  type="button"
                  onClick={() => navigate('campaign')}
                  className="w-full inline-flex items-center justify-center gap-gutter-xs px-gutter-lg py-gutter-sm rounded bg-dark-surface-container-high border border-dark-outline-variant text-dark-on-surface font-label text-label-lg hover:border-dark-primary transition-colors duration-100 cursor-pointer"
                >
                  <span>استعرض نموذج الحملة</span>
                </button>
              </article>
            </div>
          </div>
        </section>

        {/* Final CTA Section */}
        <section className="px-gutter-xl py-section">
          <div className="max-w-4xl mx-auto rounded-lg bg-dark-surface-container border border-dark-outline-variant p-section flex flex-col md:flex-row items-center justify-between gap-gutter-xl">
            <div className="flex flex-col gap-gutter-xs">
              <h2 className="font-headline text-headline-lg text-dark-on-surface">
                جاهز لتجربة NOIR Studio بنفسك؟
              </h2>
              <p className="font-body text-body-md text-dark-on-surface-variant">
                انتقل مباشرة إلى مساحة العمل وابدأ بتحريك منتجك الآن.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-gutter-sm shrink-0">
              <button
                type="button"
                onClick={() => navigate('campaign')}
                className="inline-flex items-center justify-center gap-gutter-xs px-gutter-lg py-gutter-md rounded bg-dark-surface-container-high text-dark-on-surface border border-dark-outline-variant font-label text-label-lg hover:bg-dark-surface-bright transition-colors duration-100 whitespace-nowrap cursor-pointer"
              >
                <span>معاينة حملة جاهزة</span>
              </button>
              <button
                type="button"
                onClick={() => navigate('studio', { world: activeWorld })}
                className="inline-flex items-center justify-center gap-gutter-sm px-gutter-xl py-gutter-md rounded bg-dark-primary text-dark-on-primary font-label text-label-lg hover:bg-accent-gold transition-colors duration-100 whitespace-nowrap cursor-pointer"
              >
                <span>الدخول إلى الاستوديو</span>
                <MaterialIcon name="arrow_back" className="text-lg" />
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-dark-surface-container-low border-t border-dark-outline-variant px-gutter-xl py-gutter-lg">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-gutter-md">
          <span className="font-body text-body-sm text-dark-on-surface-variant">
            NOIR Motion Studio · منصة الإعلانات الحركية التفاعلية
          </span>
          <span className="font-mono text-mono-sm text-dark-on-surface-variant" dir="ltr">
            BUILT WITH NOIR ENGINE
          </span>
        </div>
      </footer>
    </div>
  );
}
