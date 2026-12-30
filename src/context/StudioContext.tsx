import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import {
  AppView,
  CampaignRecord,
  DEFAULT_STUDIO_CONFIG,
  InspectorTabKey,
  SceneItem,
  StudioConfig,
  StudioThemeKey,
  WorldKey,
  WORLDS,
} from '../types/studio';

const STORAGE_KEY = 'noir_studio_config_v1';

interface StudioContextValue {
  view: AppView;
  navigate: (view: AppView, options?: { world?: WorldKey; scene?: number; tab?: InspectorTabKey }) => void;
  studioTheme: StudioThemeKey;
  setStudioTheme: (theme: StudioThemeKey) => void;
  config: StudioConfig;
  updateConfig: <K extends keyof StudioConfig>(key: K, value: StudioConfig[K]) => void;
  setConfig: React.Dispatch<React.SetStateAction<StudioConfig>>;
  selectedSceneIndex: number;
  setSelectedSceneIndex: (index: number) => void;
  activeTab: InspectorTabKey;
  setActiveTab: (tab: InspectorTabKey) => void;
  campaign: CampaignRecord;
  duplicateCampaign: () => CampaignRecord;
  resetCampaign: () => void;
}

const StudioContext = createContext<StudioContextValue | null>(null);

function loadPersistedConfig(): StudioConfig {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STUDIO_CONFIG;
    const parsed = JSON.parse(raw) as Partial<StudioConfig>;
    return {
      ...DEFAULT_STUDIO_CONFIG,
      ...parsed,
      layers: { ...DEFAULT_STUDIO_CONFIG.layers, ...(parsed.layers || {}) },
      logo: { ...DEFAULT_STUDIO_CONFIG.logo, ...(parsed.logo || {}) },
      identity: { ...DEFAULT_STUDIO_CONFIG.identity, ...(parsed.identity || {}) },
      scenes:
        Array.isArray(parsed.scenes) && parsed.scenes.length > 0
          ? parsed.scenes.map((s) => ({ ...s, stepImgSrc: s.stepImgSrc ?? null }))
          : DEFAULT_STUDIO_CONFIG.scenes,
    };
  } catch {
    return DEFAULT_STUDIO_CONFIG;
  }
}

export function StudioProvider({ children }: { children: ReactNode }) {
  const [config, setConfig] = useState<StudioConfig>(loadPersistedConfig);
  const [view, setView] = useState<AppView>('landing');
  const [studioTheme, setStudioTheme] = useState<StudioThemeKey>('cyber');
  const [selectedSceneIndex, setSelectedSceneIndex] = useState(0);
  const [activeTab, setActiveTab] = useState<InspectorTabKey>('identity');
  const [campaign, setCampaign] = useState<CampaignRecord>({
    id: 'chrono-x-gold',
    title: 'حملة CHRONO X — الإطلاق الذهبي',
    status: 'جاهز للعرض',
    updatedLabel: 'آخر تحديث اليوم',
    copyNumber: 1,
  });

  // Read initial query params on mount
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const v = params.get('view');
    const worldParam = params.get('world') as WorldKey | null;
    const sceneParam = params.get('scene');

    if (worldParam && WORLDS[worldParam]) {
      setConfig((prev) => ({ ...prev, world: worldParam }));
      if (worldParam === 'ice') setSelectedSceneIndex(1);
      else if (worldParam === 'neon') setSelectedSceneIndex(2);
      else if (worldParam === 'rose') {
        setConfig((prev) => {
          const nextScenes = [...prev.scenes];
          if (nextScenes[0]) nextScenes[0] = { ...nextScenes[0], type: 'bloom' };
          return { ...prev, world: worldParam, scenes: nextScenes };
        });
        setSelectedSceneIndex(0);
      }
    }

    if (sceneParam !== null) {
      const idx = Number(sceneParam);
      if (Number.isInteger(idx) && idx >= 0) {
        setSelectedSceneIndex(idx);
        setActiveTab('scenes');
      }
    }

    if (v === 'studio' || v === 'campaign' || v === 'landing') {
      setView(v);
    }
  }, []);

  // Persist non-binary config cleanly to localStorage
  useEffect(() => {
    try {
      const serializable: StudioConfig = {
        ...config,
        uploadedImgSrc: config.uploadedImgSrc && config.uploadedImgSrc.length < 300_000 ? config.uploadedImgSrc : null,
        scenes: config.scenes.map((s) => ({
          ...s,
          stepImgSrc: s.stepImgSrc && s.stepImgSrc.length < 300_000 ? s.stepImgSrc : null,
        })),
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(serializable));
    } catch {
      // Ignore quota errors gracefully
    }
  }, [config]);

  // Apply studio theme attribute on root element
  useEffect(() => {
    const root = document.documentElement;
    if (view === 'studio' && studioTheme !== 'cyber') {
      root.setAttribute('data-studio-theme', studioTheme);
    } else {
      root.removeAttribute('data-studio-theme');
    }
  }, [studioTheme, view]);

  // Keep selectedSceneIndex within bounds
  useEffect(() => {
    if (selectedSceneIndex >= config.scenes.length) {
      setSelectedSceneIndex(Math.max(0, config.scenes.length - 1));
    }
  }, [config.scenes.length, selectedSceneIndex]);

  const navigate = useCallback(
    (
      nextView: AppView,
      options?: { world?: WorldKey; scene?: number; tab?: InspectorTabKey }
    ) => {
      if (options?.world && WORLDS[options.world]) {
        const w = options.world;
        setConfig((prev) => {
          const nextScenes: SceneItem[] = [...prev.scenes];
          if (w === 'rose' && nextScenes[0]) {
            nextScenes[0] = { ...nextScenes[0], type: 'bloom' };
          }
          return { ...prev, world: w, scenes: nextScenes };
        });
        if (options.scene === undefined) {
          if (w === 'ice') setSelectedSceneIndex(1);
          else if (w === 'neon') setSelectedSceneIndex(2);
          else setSelectedSceneIndex(0);
        }
      }

      if (options?.scene !== undefined) {
        setSelectedSceneIndex(options.scene);
        setActiveTab(options.tab || 'scenes');
      } else if (options?.tab) {
        setActiveTab(options.tab);
      }

      setView(nextView);
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });

      const url = new URL(window.location.href);
      url.searchParams.set('view', nextView);
      if (options?.world) url.searchParams.set('world', options.world);
      else url.searchParams.delete('world');
      if (options?.scene !== undefined) url.searchParams.set('scene', String(options.scene));
      else url.searchParams.delete('scene');
      window.history.replaceState({}, '', url.toString());
    },
    []
  );

  const updateConfig = useCallback(<K extends keyof StudioConfig>(key: K, value: StudioConfig[K]) => {
    setConfig((prev) => ({ ...prev, [key]: value }));
  }, []);

  const duplicateCampaign = useCallback(() => {
    const nextNum = campaign.copyNumber + 1;
    const nextRecord: CampaignRecord = {
      ...campaign,
      id: `${campaign.id}-${nextNum}`,
      title: `حملة ${config.productName || 'CHRONO X'} (نسخة ${nextNum})`,
      updatedLabel: 'تم النسخ الآن',
      copyNumber: nextNum,
    };
    setCampaign(nextRecord);
    return nextRecord;
  }, [campaign, config.productName]);

  const resetCampaign = useCallback(() => {
    setConfig(DEFAULT_STUDIO_CONFIG);
    setSelectedSceneIndex(0);
    setCampaign({
      id: 'chrono-x-gold',
      title: 'حملة CHRONO X — الإطلاق الذهبي',
      status: 'جاهز للعرض',
      updatedLabel: 'آخر تحديث اليوم',
      copyNumber: 1,
    });
  }, []);

  return (
    <StudioContext.Provider
      value={{
        view,
        navigate,
        studioTheme,
        setStudioTheme,
        config,
        updateConfig,
        setConfig,
        selectedSceneIndex,
        setSelectedSceneIndex,
        activeTab,
        setActiveTab,
        campaign,
        duplicateCampaign,
        resetCampaign,
      }}
    >
      {children}
    </StudioContext.Provider>
  );
}

export function useStudio() {
  const ctx = useContext(StudioContext);
  if (!ctx) throw new Error('useStudio must be used inside StudioProvider');
  return ctx;
}
