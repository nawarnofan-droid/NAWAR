import { ChangeEvent, useRef } from 'react';
import { MaterialIcon } from '../MaterialIcon';
import { useStudio } from '../../context/StudioContext';
import {
  EasingType,
  IDENTITY_PRESETS,
  IdentityPresetKey,
  InspectorTabKey,
  LogoShape,
  PRODUCT_PRESETS,
  ProductMotion,
  ProductPresetKey,
  SCENARIO_PRESETS,
  ScenarioPresetKey,
  SceneTransition,
  SceneType,
  TitleMotion,
  WorldKey,
  WORLDS,
} from '../../types/studio';

interface StudioInspectorProps {
  pointerTelemetry: string;
  scenarioTelemetry: string;
  onResetFX: () => void;
  onJumpToScene: (idx: number) => void;
  onLogoPulse: () => void;
  onScenarioLoaded: () => void;
}

const WORLD_KEYS: WorldKey[] = ['noir', 'ice', 'neon', 'rose'];
const PRODUCT_KEYS: ProductPresetKey[] = ['watch', 'headphones', 'perfume', 'skincare'];
const IDENTITY_KEYS: IdentityPresetKey[] = [
  'luxury-gold',
  'arctic-tech',
  'cyber-pulse',
  'velvet-beauty',
];
const SCENARIO_KEYS: ScenarioPresetKey[] = ['ice-reveal', 'neon-portal', 'bloom-ocean'];

export function StudioInspector({
  pointerTelemetry,
  scenarioTelemetry,
  onResetFX,
  onJumpToScene,
  onLogoPulse,
  onScenarioLoaded,
}: StudioInspectorProps) {
  const {
    config,
    setConfig,
    updateConfig,
    selectedSceneIndex,
    setSelectedSceneIndex,
    activeTab,
    setActiveTab,
    navigate,
  } = useStudio();

  const productFileRef = useRef<HTMLInputElement | null>(null);
  const stepFileRef = useRef<HTMLInputElement | null>(null);

  const activeScene = config.scenes[selectedSceneIndex] || config.scenes[0];

  const handleProductUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const dataUrl = typeof ev.target?.result === 'string' ? ev.target.result : null;
      if (!dataUrl) return;
      setConfig((prev) => ({
        ...prev,
        uploadedImgSrc: dataUrl,
        uploadedImgName: file.name,
      }));
    };
    reader.readAsDataURL(file);
  };

  const handleStepImageUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const targetIdx = selectedSceneIndex;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const dataUrl = typeof ev.target?.result === 'string' ? ev.target.result : null;
      if (!dataUrl) return;
      setConfig((prev) => {
        const next = [...prev.scenes];
        if (!next[targetIdx]) return prev;
        next[targetIdx] = {
          ...next[targetIdx],
          stepImgSrc: dataUrl,
          stepImgName: file.name,
        };
        return { ...prev, scenes: next };
      });
    };
    reader.readAsDataURL(file);
  };

  const updateActiveScene = (patch: Partial<typeof activeScene>) => {
    setConfig((prev) => {
      const next = [...prev.scenes];
      if (!next[selectedSceneIndex]) return prev;
      next[selectedSceneIndex] = { ...next[selectedSceneIndex], ...patch };
      return { ...prev, scenes: next };
    });
  };

  const handleAddScene = () => {
    const types: SceneType[] = ['pedestal', 'ice', 'neon', 'bloom', 'ocean'];
    const nextType = types[config.scenes.length % types.length];
    const nextIndex = config.scenes.length;
    setConfig((prev) => ({
      ...prev,
      scenes: [
        ...prev.scenes,
        {
          id: Date.now(),
          type: nextType,
          duration: 3.5,
          transition: 'fade',
          stepTitle: '',
          stepSubtitle: '',
          stepSlogan: '',
          stepImgName: '',
          stepImgSrc: null,
        },
      ],
    }));
    setSelectedSceneIndex(nextIndex);
  };

  const handleDupScene = () => {
    const cur = config.scenes[selectedSceneIndex];
    if (!cur) return;
    const nextIndex = selectedSceneIndex + 1;
    setConfig((prev) => {
      const next = [...prev.scenes];
      next.splice(nextIndex, 0, { ...cur, id: Date.now() });
      return { ...prev, scenes: next };
    });
    setSelectedSceneIndex(nextIndex);
  };

  const handleDelScene = () => {
    if (config.scenes.length <= 1) return;
    const nextIndex = Math.max(0, selectedSceneIndex - 1);
    setConfig((prev) => {
      const next = [...prev.scenes];
      next.splice(selectedSceneIndex, 1);
      return { ...prev, scenes: next };
    });
    setSelectedSceneIndex(nextIndex);
    onJumpToScene(nextIndex);
  };

  const handleScenarioPreset = (key: ScenarioPresetKey) => {
    const preset = SCENARIO_PRESETS[key];
    setConfig((prev) => ({
      ...prev,
      world: preset.world,
      interactiveScenarios: true,
      scenes: preset.scenes.map((s) => ({ ...s })),
    }));
    setSelectedSceneIndex(0);
    onScenarioLoaded();
  };

  const handleIdentityPreset = (key: IdentityPresetKey) => {
    const p = IDENTITY_PRESETS[key];
    setConfig((prev) => ({
      ...prev,
      world: p.world,
      identity: {
        preset: key,
        accentOverride: p.accent,
        textOverride: p.text,
        slogan: p.slogan,
      },
    }));
    onLogoPulse();
  };

  const tabClass = (tab: InspectorTabKey, span2 = false) => {
    const active = activeTab === tab;
    return `${span2 ? 'col-span-2' : ''} flex items-center justify-center gap-gutter-xs py-gutter-sm px-gutter-xs rounded font-label text-label-sm transition-colors duration-100 whitespace-nowrap cursor-pointer ${
      active
        ? 'bg-dark-surface-container-high text-dark-primary border border-dark-outline-variant'
        : 'text-dark-on-surface-variant hover:text-dark-on-surface hover:bg-dark-surface-container border border-transparent'
    }`;
  };

  const tabs: { key: InspectorTabKey; icon: string; label: string; span2?: boolean }[] = [
    { key: 'product', icon: 'inventory_2', label: 'المنتج' },
    { key: 'bg', icon: 'layers', label: 'الخلفيات' },
    { key: 'motion', icon: 'animation', label: 'الحركة' },
    { key: 'scenes', icon: 'view_carousel', label: 'خطوات الحملة' },
    { key: 'interact', icon: 'touch_app', label: 'التفاعل' },
    { key: 'fx', icon: 'auto_awesome', label: 'المؤثرات' },
    { key: 'identity', icon: 'diamond', label: 'الهوية واللوغو التفاعلي', span2: true },
  ];

  return (
    <aside className="bg-dark-surface-container-low border-l border-dark-outline-variant flex flex-col lg:max-h-[calc(100vh-65px)] lg:sticky lg:top-[65px]">
      {/* 7-Module Navigation Tabs */}
      <div className="p-gutter-md border-b border-dark-outline-variant">
        <div
          role="tablist"
          aria-label="محركات الاستوديو"
          className="grid grid-cols-3 gap-gutter-xs p-gutter-xs rounded-md bg-dark-surface-container-lowest border border-dark-outline-variant"
        >
          {tabs.map((tab) => (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={tabClass(tab.key, tab.span2)}
            >
              <MaterialIcon name={tab.icon} className="text-base" />
              <span>{tab.label}</span>
            </button>
          ))}
          <button
            type="button"
            onClick={() => navigate('campaign')}
            className="flex items-center justify-center gap-gutter-xs py-gutter-sm px-gutter-xs rounded bg-dark-surface-container border border-dark-outline-variant text-dark-primary hover:border-dark-primary font-label text-label-sm transition-colors duration-100 whitespace-nowrap cursor-pointer"
          >
            <MaterialIcon name="open_in_new" className="text-base" />
            <span>الحملة</span>
          </button>
        </div>
      </div>

      {/* Inspector Panel Content */}
      <div className="p-gutter-lg flex flex-col gap-gutter-lg overflow-y-auto studio-scroll flex-1">
        {/* PANEL 1: Universal Products */}
        {activeTab === 'product' && (
          <section className="flex flex-col gap-gutter-lg">
            <div className="flex flex-col gap-gutter-xs">
              <h2 className="font-headline text-headline-md text-dark-on-surface">
                المنتجات الشاملة
              </h2>
              <p className="font-body text-body-sm text-dark-on-surface-variant">
                ارفع صورة أي منتج أو اختر نموذجاً جاهزاً لتجربة المحرك فوراً.
              </p>
            </div>

            <label className="flex flex-col items-center justify-center gap-gutter-sm p-gutter-lg rounded-md bg-dark-surface-container border border-dashed border-dark-primary cursor-pointer hover:bg-dark-surface-container-high transition-colors duration-100">
              <MaterialIcon name="cloud_upload" className="text-2xl text-dark-primary" />
              <span className="font-label text-label-lg text-dark-on-surface">
                رفع صورة منتجك (PNG / JPG / WebP)
              </span>
              <span className="font-body text-body-sm text-dark-on-surface-variant truncate max-w-full">
                {config.uploadedImgName || 'يدعم الصور الشفافة أو العادية'}
              </span>
              <input
                ref={productFileRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleProductUpload}
                className="sr-only"
              />
            </label>

            <div className="flex flex-col gap-gutter-sm">
              <div className="flex items-center justify-between">
                <span className="font-label text-label-lg text-dark-on-surface">
                  نماذج منتجات جاهزة
                </span>
                {config.uploadedImgSrc && (
                  <button
                    type="button"
                    onClick={() => {
                      updateConfig('uploadedImgSrc', null);
                      updateConfig('uploadedImgName', '');
                      if (productFileRef.current) productFileRef.current.value = '';
                    }}
                    className="font-label text-label-sm text-dark-primary hover:underline cursor-pointer"
                  >
                    العودة للنماذج
                  </button>
                )}
              </div>

              <div className="grid grid-cols-2 gap-gutter-sm">
                {PRODUCT_KEYS.map((key) => {
                  const p = PRODUCT_PRESETS[key];
                  const active = !config.uploadedImgSrc && config.productPreset === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() =>
                        setConfig((prev) => ({
                          ...prev,
                          uploadedImgSrc: null,
                          uploadedImgName: '',
                          productPreset: key,
                          productName: p.name,
                          tagline: p.tagline,
                          brand: p.brand,
                        }))
                      }
                      className={`flex items-center gap-gutter-sm p-gutter-sm rounded bg-dark-surface-container border text-right transition-colors duration-100 cursor-pointer ${
                        active
                          ? 'border-dark-primary'
                          : 'border-dark-outline-variant hover:bg-dark-surface-container-high'
                      }`}
                    >
                      <MaterialIcon
                        name={p.icon}
                        className={`text-lg ${
                          active ? 'text-dark-primary' : 'text-dark-on-surface-variant'
                        }`}
                      />
                      <div className="flex flex-col min-w-0">
                        <span className="font-label text-label-sm text-dark-on-surface truncate">
                          {p.label}
                        </span>
                        <span className="font-body text-body-sm text-dark-on-surface-variant truncate">
                          {p.name}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-col gap-gutter-md pt-gutter-md border-t border-dark-outline-variant">
              <div className="flex flex-col gap-gutter-xs">
                <label
                  htmlFor="input-product-name"
                  className="font-label text-label-sm text-dark-on-surface"
                >
                  اسم المنتج
                </label>
                <input
                  id="input-product-name"
                  type="text"
                  maxLength={28}
                  value={config.productName}
                  onChange={(e) => updateConfig('productName', e.target.value)}
                  className="w-full rounded bg-dark-surface-container border border-dark-outline-variant px-gutter-md py-gutter-sm font-body text-body-md text-dark-on-surface focus:border-dark-primary focus:outline-none"
                />
              </div>

              <div className="flex flex-col gap-gutter-xs">
                <label
                  htmlFor="input-tagline"
                  className="font-label text-label-sm text-dark-on-surface"
                >
                  العنوان الإعلاني
                </label>
                <input
                  id="input-tagline"
                  type="text"
                  maxLength={55}
                  value={config.tagline}
                  onChange={(e) => updateConfig('tagline', e.target.value)}
                  className="w-full rounded bg-dark-surface-container border border-dark-outline-variant px-gutter-md py-gutter-sm font-body text-body-md text-dark-on-surface focus:border-dark-primary focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-gutter-sm">
                <div className="flex flex-col gap-gutter-xs">
                  <label
                    htmlFor="input-brand"
                    className="font-label text-label-sm text-dark-on-surface"
                  >
                    العلامة التجارية
                  </label>
                  <input
                    id="input-brand"
                    type="text"
                    maxLength={24}
                    value={config.brand}
                    onChange={(e) => updateConfig('brand', e.target.value)}
                    className="w-full rounded bg-dark-surface-container border border-dark-outline-variant px-gutter-md py-gutter-sm font-body text-body-sm text-dark-on-surface focus:border-dark-primary focus:outline-none"
                  />
                </div>
                <div className="flex flex-col gap-gutter-xs">
                  <label
                    htmlFor="select-badge"
                    className="font-label text-label-sm text-dark-on-surface"
                  >
                    ختم تسويقي
                  </label>
                  <select
                    id="select-badge"
                    value={config.badge}
                    onChange={(e) => updateConfig('badge', e.target.value)}
                    className="w-full rounded bg-dark-surface-container border border-dark-outline-variant px-gutter-sm py-gutter-sm font-label text-label-sm text-dark-on-surface focus:border-dark-primary focus:outline-none"
                  >
                    <option value="إصدار محدود">إصدار محدود</option>
                    <option value="الأكثر مبيعاً">الأكثر مبيعاً</option>
                    <option value="وصل حديثاً">وصل حديثاً</option>
                    <option value="">بدون ختم</option>
                  </select>
                </div>
              </div>

              <label className="flex flex-col gap-gutter-xs">
                <div className="flex items-center justify-between">
                  <span className="font-label text-label-sm text-dark-on-surface">حجم المنتج</span>
                  <span className="font-mono text-mono-sm text-dark-primary tabular-nums">
                    {Math.round(config.productScale * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={60}
                  max={150}
                  value={Math.round(config.productScale * 100)}
                  onChange={(e) => updateConfig('productScale', Number(e.target.value) / 100)}
                  className="w-full h-1.5 rounded-full bg-dark-surface-container-highest noir-range cursor-pointer"
                />
              </label>
            </div>
          </section>
        )}

        {/* PANEL 2: Background Lab */}
        {activeTab === 'bg' && (
          <section className="flex flex-col gap-gutter-lg">
            <div className="flex flex-col gap-gutter-xs">
              <h2 className="font-headline text-headline-md text-dark-on-surface">
                مختبر الخلفيات الحية
              </h2>
              <p className="font-body text-body-sm text-dark-on-surface-variant">
                اختر عالماً بصرياً وتحكم في طبقات العمق والإضاءة والجزيئات.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-gutter-sm">
              {WORLD_KEYS.map((key) => {
                const w = WORLDS[key];
                const active = config.world === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => updateConfig('world', key)}
                    className={`p-gutter-sm rounded bg-dark-surface-container border text-right flex flex-col gap-gutter-xs transition-colors duration-100 cursor-pointer ${
                      active
                        ? 'border-dark-primary'
                        : 'border-dark-outline-variant hover:bg-dark-surface-container-high'
                    }`}
                  >
                    <span className="font-label text-label-lg text-dark-on-surface">{w.name}</span>
                    <span className="font-body text-body-sm text-dark-on-surface-variant">
                      {w.subtitle}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-col gap-gutter-sm pt-gutter-md border-t border-dark-outline-variant">
              <span className="font-label text-label-lg text-dark-on-surface">
                طبقات الخلفية الحية
              </span>

              <label className="flex items-center justify-between p-gutter-sm rounded bg-dark-surface-container border border-dark-outline-variant cursor-pointer">
                <span className="font-label text-label-sm text-dark-on-surface">
                  هالات ضوئية حجمية (Volumetric Orbs)
                </span>
                <input
                  type="checkbox"
                  checked={config.layers.orbs}
                  onChange={(e) =>
                    updateConfig('layers', { ...config.layers, orbs: e.target.checked })
                  }
                  className="w-4 h-4 rounded noir-check cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between p-gutter-sm rounded bg-dark-surface-container border border-dark-outline-variant cursor-pointer">
                <span className="font-label text-label-sm text-dark-on-surface">
                  شبكة العمق والأفق (3D Horizon Grid)
                </span>
                <input
                  type="checkbox"
                  checked={config.layers.grid}
                  onChange={(e) =>
                    updateConfig('layers', { ...config.layers, grid: e.target.checked })
                  }
                  className="w-4 h-4 rounded noir-check cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between p-gutter-sm rounded bg-dark-surface-container border border-dark-outline-variant cursor-pointer">
                <span className="font-label text-label-sm text-dark-on-surface">
                  جزيئات عائمة (Floating Particles)
                </span>
                <input
                  type="checkbox"
                  checked={config.layers.particles}
                  onChange={(e) =>
                    updateConfig('layers', { ...config.layers, particles: e.target.checked })
                  }
                  className="w-4 h-4 rounded noir-check cursor-pointer"
                />
              </label>

              <label className="flex flex-col gap-gutter-xs mt-gutter-xs">
                <div className="flex items-center justify-between">
                  <span className="font-label text-label-sm text-dark-on-surface">
                    شدة الإضاءة المحيطة
                  </span>
                  <span className="font-mono text-mono-sm text-dark-primary tabular-nums">
                    {Math.round(config.glow * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={Math.round(config.glow * 100)}
                  onChange={(e) => updateConfig('glow', Number(e.target.value) / 100)}
                  className="w-full h-1.5 rounded-full bg-dark-surface-container-highest noir-range cursor-pointer"
                />
              </label>
            </div>
          </section>
        )}

        {/* PANEL 3: Motion Engine */}
        {activeTab === 'motion' && (
          <section className="flex flex-col gap-gutter-lg">
            <div className="flex flex-col gap-gutter-xs">
              <h2 className="font-headline text-headline-md text-dark-on-surface">محرك الحركة</h2>
              <p className="font-body text-body-sm text-dark-on-surface-variant">
                اضبط منحنيات التسارع ومسار حركة المنتج والنصوص.
              </p>
            </div>

            <div className="flex flex-col gap-gutter-md">
              <div className="flex flex-col gap-gutter-xs">
                <label
                  htmlFor="select-easing"
                  className="font-label text-label-sm text-dark-on-surface"
                >
                  منحنى الحركة (Easing Curve)
                </label>
                <select
                  id="select-easing"
                  value={config.easing}
                  onChange={(e) => updateConfig('easing', e.target.value as EasingType)}
                  className="w-full rounded bg-dark-surface-container border border-dark-outline-variant px-gutter-md py-gutter-sm font-label text-label-sm text-dark-on-surface focus:border-dark-primary focus:outline-none"
                >
                  <option value="easeOutCubic">سلس سينمائي (EaseOutCubic)</option>
                  <option value="easeInOutQuart">درامي متسارع (EaseInOutQuart)</option>
                  <option value="spring">نبض مرن (Elastic Spring)</option>
                  <option value="linear">خطي ثابت (Linear)</option>
                </select>
              </div>

              <div className="flex flex-col gap-gutter-xs">
                <label
                  htmlFor="select-product-motion"
                  className="font-label text-label-sm text-dark-on-surface"
                >
                  مسار حركة المنتج
                </label>
                <select
                  id="select-product-motion"
                  value={config.productMotion}
                  onChange={(e) => updateConfig('productMotion', e.target.value as ProductMotion)}
                  className="w-full rounded bg-dark-surface-container border border-dark-outline-variant px-gutter-md py-gutter-sm font-label text-label-sm text-dark-on-surface focus:border-dark-primary focus:outline-none"
                >
                  <option value="float">طفو معلق مع تنفس</option>
                  <option value="rise">دخول صاعد من الأسفل</option>
                  <option value="zoom">تكبير درامي نحو الكاميرا</option>
                  <option value="tilt">إمالة مدارية متأرجحة</option>
                </select>
              </div>

              <div className="flex flex-col gap-gutter-xs">
                <label
                  htmlFor="select-title-motion"
                  className="font-label text-label-sm text-dark-on-surface"
                >
                  حركة العنوان الرئيسي
                </label>
                <select
                  id="select-title-motion"
                  value={config.titleMotion}
                  onChange={(e) => updateConfig('titleMotion', e.target.value as TitleMotion)}
                  className="w-full rounded bg-dark-surface-container border border-dark-outline-variant px-gutter-md py-gutter-sm font-label text-label-sm text-dark-on-surface focus:border-dark-primary focus:outline-none"
                >
                  <option value="rise">ظهور صاعد ناعم</option>
                  <option value="zoom">تكبير سينمائي</option>
                  <option value="glow">نبض ضوئي</option>
                  <option value="slide">انزلاق جانبي</option>
                </select>
              </div>

              <label className="flex flex-col gap-gutter-xs">
                <div className="flex items-center justify-between">
                  <span className="font-label text-label-sm text-dark-on-surface">
                    سرعة المحرك العامة
                  </span>
                  <span className="font-mono text-mono-sm text-dark-primary tabular-nums">
                    {config.speed.toFixed(1)}x
                  </span>
                </div>
                <input
                  type="range"
                  min={50}
                  max={180}
                  value={Math.round(config.speed * 100)}
                  onChange={(e) => updateConfig('speed', Number(e.target.value) / 100)}
                  className="w-full h-1.5 rounded-full bg-dark-surface-container-highest noir-range cursor-pointer"
                />
              </label>

              <label className="flex flex-col gap-gutter-xs">
                <div className="flex items-center justify-between">
                  <span className="font-label text-label-sm text-dark-on-surface">
                    حجم اسم المنتج
                  </span>
                  <span className="font-mono text-mono-sm text-dark-primary tabular-nums">
                    {config.titleSize}px
                  </span>
                </div>
                <input
                  type="range"
                  min={48}
                  max={115}
                  value={config.titleSize}
                  onChange={(e) => updateConfig('titleSize', Number(e.target.value))}
                  className="w-full h-1.5 rounded-full bg-dark-surface-container-highest noir-range cursor-pointer"
                />
              </label>
            </div>
          </section>
        )}

        {/* PANEL 4: Scene Builder */}
        {activeTab === 'scenes' && activeScene && (
          <section className="flex flex-col gap-gutter-lg">
            <div className="flex items-center justify-between gap-gutter-sm">
              <div className="flex flex-col gap-gutter-xs">
                <h2 className="font-headline text-headline-md text-dark-on-surface">
                  تركيب السيناريو
                </h2>
                <p className="font-body text-body-sm text-dark-on-surface-variant">
                  عدّل المشهد المحدد أو اختر سيناريو تفاعلياً جاهزاً.
                </p>
              </div>
              <button
                type="button"
                onClick={handleAddScene}
                className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded bg-dark-primary text-dark-on-primary font-label text-label-sm hover:bg-accent-gold transition-colors duration-100 shrink-0 whitespace-nowrap cursor-pointer"
              >
                <MaterialIcon name="add" className="text-base" />
                <span>إضافة مشهد</span>
              </button>
            </div>

            <div className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-dark-on-surface-variant">
                سيناريوهات تفاعلية جاهزة
              </span>
              <div className="grid grid-cols-3 gap-gutter-xs">
                {SCENARIO_KEYS.map((key) => {
                  const preset = SCENARIO_PRESETS[key];
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => handleScenarioPreset(key)}
                      className="p-gutter-sm rounded bg-dark-surface-container border border-dark-outline-variant hover:border-dark-primary text-center flex flex-col items-center gap-gutter-xs transition-colors duration-100 cursor-pointer"
                    >
                      <MaterialIcon name={preset.icon} className={`text-lg ${preset.toneClass}`} />
                      <span className="font-label text-label-sm text-dark-on-surface whitespace-nowrap">
                        {preset.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="p-gutter-md rounded-md bg-dark-surface-container border border-dark-outline-variant flex flex-col gap-gutter-md">
              <div className="flex items-center justify-between">
                <span className="font-title text-title-md text-dark-primary">
                  تحرير المشهد 0{selectedSceneIndex + 1}
                </span>
                <div className="flex items-center gap-gutter-xs">
                  <button
                    type="button"
                    onClick={handleDupScene}
                    className="px-gutter-sm py-gutter-xs rounded bg-dark-surface-container-high text-dark-on-surface font-label text-label-sm hover:bg-dark-surface-bright cursor-pointer"
                  >
                    تكرار
                  </button>
                  <button
                    type="button"
                    onClick={handleDelScene}
                    disabled={config.scenes.length <= 1}
                    className="px-gutter-sm py-gutter-xs rounded bg-dark-surface-container-high text-dark-error font-label text-label-sm hover:bg-dark-surface-bright disabled:opacity-40 cursor-pointer"
                  >
                    حذف
                  </button>
                </div>
              </div>

              <div className="flex flex-col gap-gutter-xs">
                <label
                  htmlFor="select-scene-type"
                  className="font-label text-label-sm text-dark-on-surface"
                >
                  نمط المشهد البصري
                </label>
                <select
                  id="select-scene-type"
                  value={activeScene.type}
                  onChange={(e) => updateActiveScene({ type: e.target.value as SceneType })}
                  className="w-full rounded bg-dark-surface-container-low border border-dark-outline-variant px-gutter-md py-gutter-sm font-label text-label-sm text-dark-on-surface focus:border-dark-primary focus:outline-none"
                >
                  <option value="pedestal">منصة العرض الذهبية (تدوير حر)</option>
                  <option value="ice">سرّ الجليد المتشقق (تحطيم تفاعلي)</option>
                  <option value="neon">بوابة النيون الضوئية (شحن بالضغط)</option>
                  <option value="bloom">تفتّح البتلات (تفريق بالمؤشر)</option>
                  <option value="ocean">موجة الانتعاش (تحريك الأمواج)</option>
                </select>
              </div>

              <div className="flex flex-col gap-gutter-xs">
                <label
                  htmlFor="select-scene-transition"
                  className="font-label text-label-sm text-dark-on-surface"
                >
                  الانتقال إلى المشهد التالي
                </label>
                <select
                  id="select-scene-transition"
                  value={activeScene.transition}
                  onChange={(e) =>
                    updateActiveScene({ transition: e.target.value as SceneTransition })
                  }
                  className="w-full rounded bg-dark-surface-container-low border border-dark-outline-variant px-gutter-md py-gutter-sm font-label text-label-sm text-dark-on-surface focus:border-dark-primary focus:outline-none"
                >
                  <option value="fade">تلاشي سينمائي ناعم</option>
                  <option value="zoom">انتقال عدسة سريع</option>
                  <option value="flash">ومضة ضوئية ذهبية</option>
                  <option value="cut">قطع مباشر</option>
                </select>
              </div>

              <label className="flex flex-col gap-gutter-xs">
                <div className="flex items-center justify-between">
                  <span className="font-label text-label-sm text-dark-on-surface">مدة المشهد</span>
                  <span className="font-mono text-mono-sm text-dark-primary tabular-nums">
                    {activeScene.duration.toFixed(1)}s
                  </span>
                </div>
                <input
                  type="range"
                  min={20}
                  max={60}
                  step={5}
                  value={Math.round(activeScene.duration * 10)}
                  onChange={(e) => updateActiveScene({ duration: Number(e.target.value) / 10 })}
                  className="w-full h-1.5 rounded-full bg-dark-surface-container-highest noir-range cursor-pointer"
                />
              </label>

              <div className="pt-gutter-md border-t border-dark-outline-variant flex flex-col gap-gutter-sm">
                <span className="font-label text-label-sm text-dark-primary">
                  محتوى هذه الخطوة (الكلام، الشعار، الصورة)
                </span>

                <div className="flex flex-col gap-gutter-xs">
                  <label
                    htmlFor="input-step-title"
                    className="font-label text-label-sm text-dark-on-surface"
                  >
                    عنوان الخطوة الرئيسي
                  </label>
                  <input
                    id="input-step-title"
                    type="text"
                    maxLength={32}
                    placeholder="اتركه فارغاً لاستخدام اسم المنتج"
                    value={activeScene.stepTitle}
                    onChange={(e) => updateActiveScene({ stepTitle: e.target.value })}
                    className="w-full rounded bg-dark-surface-container-low border border-dark-outline-variant px-gutter-md py-gutter-xs font-body text-body-sm text-dark-on-surface focus:border-dark-primary focus:outline-none"
                  />
                </div>

                <div className="flex flex-col gap-gutter-xs">
                  <label
                    htmlFor="input-step-subtitle"
                    className="font-label text-label-sm text-dark-on-surface"
                  >
                    النص الإعلاني للخطوة
                  </label>
                  <input
                    id="input-step-subtitle"
                    type="text"
                    maxLength={55}
                    placeholder="اتركه فارغاً لاستخدام العنوان الإعلاني"
                    value={activeScene.stepSubtitle}
                    onChange={(e) => updateActiveScene({ stepSubtitle: e.target.value })}
                    className="w-full rounded bg-dark-surface-container-low border border-dark-outline-variant px-gutter-md py-gutter-xs font-body text-body-sm text-dark-on-surface focus:border-dark-primary focus:outline-none"
                  />
                </div>

                <div className="flex flex-col gap-gutter-xs">
                  <label
                    htmlFor="input-step-slogan"
                    className="font-label text-label-sm text-dark-on-surface"
                  >
                    شعار أو ختم الخطوة
                  </label>
                  <input
                    id="input-step-slogan"
                    type="text"
                    maxLength={24}
                    placeholder="مثال: إصدار محدود / شحن مجاني"
                    value={activeScene.stepSlogan}
                    onChange={(e) => updateActiveScene({ stepSlogan: e.target.value })}
                    className="w-full rounded bg-dark-surface-container-low border border-dark-outline-variant px-gutter-md py-gutter-xs font-body text-body-sm text-dark-on-surface focus:border-dark-primary focus:outline-none"
                  />
                </div>

                <div className="flex items-center gap-gutter-xs">
                  <label className="flex-1 flex items-center justify-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded bg-dark-surface-container-low border border-dashed border-dark-outline hover:border-dark-primary cursor-pointer font-label text-label-sm text-dark-on-surface min-w-0">
                    <MaterialIcon
                      name="add_photo_alternate"
                      className="text-base text-dark-primary shrink-0"
                    />
                    <span className="truncate">
                      {activeScene.stepImgName || 'صورة مخصصة للخطوة'}
                    </span>
                    <input
                      ref={stepFileRef}
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      onChange={handleStepImageUpload}
                      className="sr-only"
                    />
                  </label>
                  {activeScene.stepImgSrc && (
                    <button
                      type="button"
                      onClick={() => {
                        updateActiveScene({ stepImgSrc: null, stepImgName: '' });
                        if (stepFileRef.current) stepFileRef.current.value = '';
                      }}
                      className="px-gutter-sm py-gutter-xs rounded bg-dark-surface-container-high text-dark-error font-label text-label-sm cursor-pointer shrink-0"
                    >
                      إزالة
                    </button>
                  )}
                </div>
              </div>
            </div>
          </section>
        )}

        {/* PANEL 5: Interaction Lab */}
        {activeTab === 'interact' && (
          <section className="flex flex-col gap-gutter-lg">
            <div className="flex flex-col gap-gutter-xs">
              <h2 className="font-headline text-headline-md text-dark-on-surface">
                مختبر التفاعل والكاميرا
              </h2>
              <p className="font-body text-body-sm text-dark-on-surface-variant">
                حرّك الماوس، اسحب، أو اضغط مطولاً على المسرح للتفاعل مع السيناريو.
              </p>
            </div>

            <label className="flex items-center justify-between gap-gutter-md p-gutter-md rounded bg-dark-surface-container border border-dark-primary cursor-pointer">
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-lg text-dark-primary">
                  سيناريوهات تفاعلية حية
                </span>
                <span className="font-body text-body-sm text-dark-on-surface-variant">
                  كسر الجليد، شحن البوابة، تدوير المنصة، وتفريق البتلات
                </span>
              </div>
              <input
                type="checkbox"
                checked={config.interactiveScenarios}
                onChange={(e) => updateConfig('interactiveScenarios', e.target.checked)}
                className="w-4 h-4 rounded noir-check cursor-pointer shrink-0"
              />
            </label>

            <label className="flex items-center justify-between gap-gutter-md p-gutter-md rounded bg-dark-surface-container border border-dark-outline-variant cursor-pointer">
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-lg text-dark-on-surface">
                  تتبع الماوس ثلاثي الأبعاد
                </span>
                <span className="font-body text-body-sm text-dark-on-surface-variant">
                  إمالة المنتج وتوجيه بقعة الضوء مع المؤشر
                </span>
              </div>
              <input
                type="checkbox"
                checked={config.mouseTrack}
                onChange={(e) => updateConfig('mouseTrack', e.target.checked)}
                className="w-4 h-4 rounded noir-check cursor-pointer shrink-0"
              />
            </label>

            <label className="flex items-center justify-between gap-gutter-md p-gutter-md rounded bg-dark-surface-container border border-dark-outline-variant cursor-pointer">
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-lg text-dark-on-surface">
                  كاميرا حية تلقائية
                </span>
                <span className="font-body text-body-sm text-dark-on-surface-variant">
                  حركة تنفس وعمق سينمائي مستمر للكاميرا
                </span>
              </div>
              <input
                type="checkbox"
                checked={config.autoCam}
                onChange={(e) => updateConfig('autoCam', e.target.checked)}
                className="w-4 h-4 rounded noir-check cursor-pointer shrink-0"
              />
            </label>

            <label className="flex flex-col gap-gutter-xs">
              <div className="flex items-center justify-between">
                <span className="font-label text-label-sm text-dark-on-surface">
                  تقريب الكاميرا (Camera Zoom)
                </span>
                <span className="font-mono text-mono-sm text-dark-primary tabular-nums">
                  {config.camZoom.toFixed(2)}x
                </span>
              </div>
              <input
                type="range"
                min={80}
                max={140}
                value={Math.round(config.camZoom * 100)}
                onChange={(e) => updateConfig('camZoom', Number(e.target.value) / 100)}
                className="w-full h-1.5 rounded-full bg-dark-surface-container-highest noir-range cursor-pointer"
              />
            </label>

            <label className="flex flex-col gap-gutter-xs">
              <div className="flex items-center justify-between">
                <span className="font-label text-label-sm text-dark-on-surface">
                  زاوية الكاميرا (Camera Tilt)
                </span>
                <span className="font-mono text-mono-sm text-dark-primary tabular-nums">
                  {config.camTilt}°
                </span>
              </div>
              <input
                type="range"
                min={-20}
                max={20}
                value={config.camTilt}
                onChange={(e) => updateConfig('camTilt', Number(e.target.value))}
                className="w-full h-1.5 rounded-full bg-dark-surface-container-highest noir-range cursor-pointer"
              />
            </label>

            <div className="p-gutter-md rounded bg-dark-surface-container-lowest border border-dark-outline-variant flex flex-col gap-gutter-sm">
              <div className="flex items-center justify-between">
                <span className="font-body text-body-sm text-dark-on-surface-variant">
                  إحداثيات المؤشر الحية
                </span>
                <span className="font-mono text-mono-sm text-dark-tertiary tabular-nums" dir="ltr">
                  {pointerTelemetry}
                </span>
              </div>
              <div className="flex items-center justify-between pt-gutter-xs border-t border-dark-outline-variant">
                <span className="font-label text-label-sm text-dark-primary">
                  {scenarioTelemetry}
                </span>
                <button
                  type="button"
                  onClick={onResetFX}
                  className="px-gutter-sm py-0.5 rounded bg-dark-surface-container-high border border-dark-outline-variant font-label text-label-sm text-dark-on-surface hover:border-dark-primary cursor-pointer"
                >
                  إعادة ضبط
                </button>
              </div>
            </div>
          </section>
        )}

        {/* PANEL 6: Creative Effects */}
        {activeTab === 'fx' && (
          <section className="flex flex-col gap-gutter-lg">
            <div className="flex flex-col gap-gutter-xs">
              <h2 className="font-headline text-headline-md text-dark-on-surface">
                المؤثرات الإبداعية
              </h2>
              <p className="font-body text-body-sm text-dark-on-surface-variant">
                أضف لمسات سينمائية من التوهج، الإطار الداكن، والومضات الضوئية.
              </p>
            </div>

            <label className="flex flex-col gap-gutter-xs">
              <div className="flex items-center justify-between">
                <span className="font-label text-label-sm text-dark-on-surface">
                  توهج سينمائي (Bloom)
                </span>
                <span className="font-mono text-mono-sm text-dark-primary tabular-nums">
                  {Math.round(config.bloom * 100)}%
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={Math.round(config.bloom * 100)}
                onChange={(e) => updateConfig('bloom', Number(e.target.value) / 100)}
                className="w-full h-1.5 rounded-full bg-dark-surface-container-highest noir-range cursor-pointer"
              />
            </label>

            <label className="flex flex-col gap-gutter-xs">
              <div className="flex items-center justify-between">
                <span className="font-label text-label-sm text-dark-on-surface">
                  تعتيم الحواف (Vignette)
                </span>
                <span className="font-mono text-mono-sm text-dark-primary tabular-nums">
                  {Math.round(config.vignette * 100)}%
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={Math.round(config.vignette * 100)}
                onChange={(e) => updateConfig('vignette', Number(e.target.value) / 100)}
                className="w-full h-1.5 rounded-full bg-dark-surface-container-highest noir-range cursor-pointer"
              />
            </label>

            <label className="flex items-center justify-between p-gutter-md rounded bg-dark-surface-container border border-dark-outline-variant cursor-pointer">
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-lg text-dark-on-surface">
                  ومضة ضوئية عابرة (Light Sweep)
                </span>
                <span className="font-body text-body-sm text-dark-on-surface-variant">
                  شعاع ضوء يمسح المنتج دورياً
                </span>
              </div>
              <input
                type="checkbox"
                checked={config.sweep}
                onChange={(e) => updateConfig('sweep', e.target.checked)}
                className="w-4 h-4 rounded noir-check cursor-pointer shrink-0"
              />
            </label>

            <label className="flex items-center justify-between p-gutter-md rounded bg-dark-surface-container border border-dark-outline-variant cursor-pointer">
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-lg text-dark-on-surface">
                  حبيبات الفيلم (Film Shimmer)
                </span>
                <span className="font-body text-body-sm text-dark-on-surface-variant">
                  نسيج سينمائي دقيق في الخلفية
                </span>
              </div>
              <input
                type="checkbox"
                checked={config.grain}
                onChange={(e) => updateConfig('grain', e.target.checked)}
                className="w-4 h-4 rounded noir-check cursor-pointer shrink-0"
              />
            </label>
          </section>
        )}

        {/* PANEL 7: Interactive Logo & Brand Visual Identity */}
        {activeTab === 'identity' && (
          <section className="flex flex-col gap-gutter-lg">
            <div className="flex flex-col gap-gutter-xs">
              <h2 className="font-headline text-headline-md text-dark-on-surface">
                الهوية البصرية واللوغو التفاعلي
              </h2>
              <p className="font-body text-body-sm text-dark-on-surface-variant">
                صمّم لوغو المنتج واسحبه مباشرة فوق المسرح لتحديد موضعه.
              </p>
            </div>

            <div className="p-gutter-md rounded-md bg-dark-surface-container border border-dark-outline-variant flex flex-col gap-gutter-md">
              <div className="flex items-center justify-between">
                <span className="font-title text-title-md text-dark-primary">
                  تصميم اللوغو التفاعلي
                </span>
                <label className="inline-flex items-center gap-gutter-xs cursor-pointer">
                  <span className="font-label text-label-sm text-dark-on-surface-variant">
                    إظهار
                  </span>
                  <input
                    type="checkbox"
                    checked={config.logo.visible}
                    onChange={(e) =>
                      updateConfig('logo', { ...config.logo, visible: e.target.checked })
                    }
                    className="w-4 h-4 rounded noir-check cursor-pointer"
                  />
                </label>
              </div>

              <div className="grid grid-cols-2 gap-gutter-sm">
                <div className="flex flex-col gap-gutter-xs">
                  <label
                    htmlFor="input-logo-text"
                    className="font-label text-label-sm text-dark-on-surface"
                  >
                    أحرف / نص اللوغو
                  </label>
                  <input
                    id="input-logo-text"
                    type="text"
                    maxLength={10}
                    value={config.logo.text}
                    onChange={(e) => {
                      updateConfig('logo', { ...config.logo, text: e.target.value.toUpperCase() });
                      onLogoPulse();
                    }}
                    className="w-full rounded bg-dark-surface-container-low border border-dark-outline-variant px-gutter-sm py-gutter-xs font-mono text-mono-sm text-dark-on-surface focus:border-dark-primary focus:outline-none"
                    dir="ltr"
                  />
                </div>
                <div className="flex flex-col gap-gutter-xs">
                  <label
                    htmlFor="select-logo-shape"
                    className="font-label text-label-sm text-dark-on-surface"
                  >
                    شكل الشعار
                  </label>
                  <select
                    id="select-logo-shape"
                    value={config.logo.shape}
                    onChange={(e) => {
                      updateConfig('logo', { ...config.logo, shape: e.target.value as LogoShape });
                      onLogoPulse();
                    }}
                    className="w-full rounded bg-dark-surface-container-low border border-dark-outline-variant px-gutter-sm py-gutter-xs font-label text-label-sm text-dark-on-surface focus:border-dark-primary focus:outline-none"
                  >
                    <option value="hexagon">سداسي هندسي</option>
                    <option value="circle">خاتم دائري</option>
                    <option value="crown">تاج ماسي</option>
                    <option value="shield">درع ملكي</option>
                    <option value="minimal">إطار خطي</option>
                  </select>
                </div>
              </div>

              <label className="flex flex-col gap-gutter-xs">
                <div className="flex items-center justify-between">
                  <span className="font-label text-label-sm text-dark-on-surface">حجم اللوغو</span>
                  <span className="font-mono text-mono-sm text-dark-primary tabular-nums">
                    {Math.round(config.logo.scale * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={60}
                  max={160}
                  value={Math.round(config.logo.scale * 100)}
                  onChange={(e) =>
                    updateConfig('logo', { ...config.logo, scale: Number(e.target.value) / 100 })
                  }
                  className="w-full h-1.5 rounded-full bg-dark-surface-container-highest noir-range cursor-pointer"
                />
              </label>

              <div className="flex items-center justify-between pt-gutter-xs border-t border-dark-outline-variant">
                <span className="font-body text-body-sm text-dark-on-surface-variant">
                  اسحب اللوغو على المسرح لتحريكه
                </span>
                <button
                  type="button"
                  onClick={() => {
                    updateConfig('logo', { ...config.logo, x: 540, y: 80 });
                    onLogoPulse();
                  }}
                  className="px-gutter-sm py-0.5 rounded bg-dark-surface-container-high border border-dark-outline-variant font-label text-label-sm text-dark-on-surface hover:border-dark-primary cursor-pointer"
                >
                  إعادة التمركز
                </button>
              </div>
            </div>

            <div className="flex flex-col gap-gutter-sm">
              <span className="font-label text-label-lg text-dark-on-surface">
                الهوية البصرية للعلامة
              </span>
              <div className="grid grid-cols-2 gap-gutter-xs">
                {IDENTITY_KEYS.map((key) => {
                  const p = IDENTITY_PRESETS[key];
                  const active = config.identity.preset === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => handleIdentityPreset(key)}
                      className={`p-gutter-sm rounded bg-dark-surface-container border text-right flex flex-col gap-gutter-xs transition-colors duration-100 cursor-pointer ${
                        active
                          ? 'border-dark-primary'
                          : 'border-dark-outline-variant hover:border-dark-primary'
                      }`}
                    >
                      <span className="font-label text-label-sm text-dark-on-surface">
                        {p.label}
                      </span>
                      <span className="font-body text-body-sm text-dark-on-surface-variant">
                        {p.desc}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-2 gap-gutter-sm pt-gutter-xs">
                <label className="flex items-center justify-between p-gutter-sm rounded bg-dark-surface-container border border-dark-outline-variant cursor-pointer">
                  <span className="font-label text-label-sm text-dark-on-surface">لون الهوية</span>
                  <input
                    type="color"
                    value={config.identity.accentOverride || WORLDS[config.world].accent}
                    onChange={(e) =>
                      updateConfig('identity', {
                        ...config.identity,
                        accentOverride: e.target.value,
                      })
                    }
                    className="w-7 h-7 rounded border-0 bg-transparent cursor-pointer"
                  />
                </label>
                <label className="flex items-center justify-between p-gutter-sm rounded bg-dark-surface-container border border-dark-outline-variant cursor-pointer">
                  <span className="font-label text-label-sm text-dark-on-surface">لون النصوص</span>
                  <input
                    type="color"
                    value={config.identity.textOverride || WORLDS[config.world].text}
                    onChange={(e) =>
                      updateConfig('identity', {
                        ...config.identity,
                        textOverride: e.target.value,
                      })
                    }
                    className="w-7 h-7 rounded border-0 bg-transparent cursor-pointer"
                  />
                </label>
              </div>

              <div className="flex flex-col gap-gutter-xs">
                <label
                  htmlFor="input-brand-slogan"
                  className="font-label text-label-sm text-dark-on-surface"
                >
                  شعار الهوية (Brand Slogan)
                </label>
                <input
                  id="input-brand-slogan"
                  type="text"
                  maxLength={40}
                  value={config.identity.slogan}
                  onChange={(e) =>
                    updateConfig('identity', { ...config.identity, slogan: e.target.value })
                  }
                  className="w-full rounded bg-dark-surface-container border border-dark-outline-variant px-gutter-md py-gutter-xs font-body text-body-sm text-dark-on-surface focus:border-dark-primary focus:outline-none"
                />
              </div>
            </div>
          </section>
        )}
      </div>
    </aside>
  );
}
