export type AppView = 'landing' | 'studio' | 'campaign';

export type WorldKey = 'noir' | 'ice' | 'neon' | 'rose';
export type StudioThemeKey = 'cyber' | 'noir' | 'emerald' | 'rose';
export type ProductPresetKey = 'watch' | 'headphones' | 'perfume' | 'skincare';
export type SceneType = 'pedestal' | 'ice' | 'neon' | 'bloom' | 'ocean';
export type SceneTransition = 'fade' | 'zoom' | 'flash' | 'cut';
export type EasingType = 'easeOutCubic' | 'easeInOutQuart' | 'spring' | 'linear';
export type ProductMotion = 'float' | 'rise' | 'zoom' | 'tilt';
export type TitleMotion = 'rise' | 'zoom' | 'glow' | 'slide';
export type LogoShape = 'hexagon' | 'circle' | 'crown' | 'shield' | 'minimal';
export type IdentityPresetKey = 'luxury-gold' | 'arctic-tech' | 'cyber-pulse' | 'velvet-beauty';
export type ScenarioPresetKey = 'ice-reveal' | 'neon-portal' | 'bloom-ocean';
export type InspectorTabKey =
  | 'product'
  | 'bg'
  | 'motion'
  | 'scenes'
  | 'interact'
  | 'fx'
  | 'identity';

export interface WorldConfig {
  key: WorldKey;
  name: string;
  subtitle: string;
  description: string;
  icon: string;
  bg0: string;
  bg1: string;
  accent: string;
  secondary: string;
  text: string;
}

export interface ProductPreset {
  name: string;
  label: string;
  tagline: string;
  brand: string;
  icon: string;
}

export interface IdentityPreset {
  world: WorldKey;
  label: string;
  desc: string;
  accent: string;
  text: string;
  slogan: string;
}

export interface SceneItem {
  id: number;
  type: SceneType;
  duration: number;
  transition: SceneTransition;
  stepTitle: string;
  stepSubtitle: string;
  stepSlogan: string;
  stepImgName: string;
  stepImgSrc: string | null;
}

export interface LogoConfig {
  visible: boolean;
  text: string;
  shape: LogoShape;
  scale: number;
  x: number;
  y: number;
}

export interface IdentityConfig {
  preset: IdentityPresetKey;
  accentOverride: string | null;
  textOverride: string | null;
  slogan: string;
}

export interface StudioConfig {
  productPreset: ProductPresetKey;
  uploadedImgSrc: string | null;
  uploadedImgName: string;
  productName: string;
  tagline: string;
  brand: string;
  badge: string;
  productScale: number;
  world: WorldKey;
  layers: {
    orbs: boolean;
    grid: boolean;
    particles: boolean;
  };
  glow: number;
  easing: EasingType;
  productMotion: ProductMotion;
  titleMotion: TitleMotion;
  speed: number;
  titleSize: number;
  mouseTrack: boolean;
  autoCam: boolean;
  camZoom: number;
  camTilt: number;
  bloom: number;
  vignette: number;
  sweep: boolean;
  grain: boolean;
  logo: LogoConfig;
  identity: IdentityConfig;
  scenes: SceneItem[];
  interactiveScenarios: boolean;
}

export interface CampaignRecord {
  id: string;
  title: string;
  status: string;
  updatedLabel: string;
  copyNumber: number;
}

export interface IceCrack {
  x: number;
  y: number;
  angle: number;
  len: number;
}

export interface IceShard {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rot: number;
  alpha: number;
}

export interface Ripple {
  x: number;
  y: number;
  age: number;
}

export interface ScenarioFXState {
  pedestalSpin: number;
  pedestalVel: number;
  iceBreak: number;
  iceCracks: IceCrack[];
  iceShards: IceShard[];
  portalCharge: number;
  portalBurst: number;
  bloomSpread: number;
  waveImpulse: number;
}

export const WORLDS: Record<WorldKey, WorldConfig> = {
  noir: {
    key: 'noir',
    name: 'ذهب نوار',
    subtitle: 'أوبسيديان وإضاءة ذهبية',
    description: 'أوبسيديان داكن مع توهج ذهبي دافئ للساعات والعطور الفاخرة.',
    icon: 'workspace_premium',
    bg0: '#0B0907',
    bg1: '#1D1710',
    accent: '#EDBF73',
    secondary: '#C49A52',
    text: '#FFF8F0',
  },
  ice: {
    key: 'ice',
    name: 'جليد قطبي',
    subtitle: 'أزرق بلوري متجمد',
    description: 'بلورات جليدية متشققة وإضاءة زرقاء نقية للمنتجات المنعشة.',
    icon: 'ac_unit',
    bg0: '#051426',
    bg1: '#113A5E',
    accent: '#8BE8FF',
    secondary: '#4CCEEF',
    text: '#FFFFFF',
  },
  neon: {
    key: 'neon',
    name: 'نيون سايبر',
    subtitle: 'سماوي كهربائي وعمق داكن',
    description: 'حلقات ضوئية كهربائية مثالية للإلكترونيات والسماعات.',
    icon: 'bolt',
    bg0: '#0A071B',
    bg1: '#21124D',
    accent: '#00E5FF',
    secondary: '#AAC8FB',
    text: '#F5FAFF',
  },
  rose: {
    key: 'rose',
    name: 'مخمل مرجاني',
    subtitle: 'وردي دافئ وظلال ناعمة',
    description: 'بتلات متحركة وظلال ناعمة لمستحضرات العناية والجمال.',
    icon: 'local_florist',
    bg0: '#260B1A',
    bg1: '#5E1E42',
    accent: '#FFB1D1',
    secondary: '#F15CAA',
    text: '#FFF5FA',
  },
};

export const SCENE_NAMES: Record<SceneType, string> = {
  pedestal: 'منصة العرض الذهبية',
  ice: 'سرّ الجليد المتشقق',
  neon: 'بوابة النيون الضوئية',
  bloom: 'تفتّح البتلات',
  ocean: 'موجة الانتعاش',
};

export const TRANSITION_LABELS: Record<SceneTransition, string> = {
  fade: 'تلاشي ناعم',
  zoom: 'عدسة سريع',
  flash: 'ومضة ذهبية',
  cut: 'قطع مباشر',
};

export const SCENARIO_HINTS: Record<SceneType, string> = {
  pedestal: 'اسحب أفقياً لتدوير المنصة والمنتج',
  ice: 'انقر أو اسحب لتحطيم طبقة الجليد',
  neon: 'اضغط مطولاً لشحن بوابة النيون ثم أفلت',
  bloom: 'حرّك المؤشر لتفتيح ونثر البتلات',
  ocean: 'اسحب فوق الأمواج لتحريك موجة الانتعاش',
};

export const PRODUCT_PRESETS: Record<ProductPresetKey, ProductPreset> = {
  watch: {
    name: 'CHRONO X',
    label: 'ساعة فاخرة',
    tagline: 'دقة تتجاوز حدود الزمن',
    brand: 'NOIR ATELIER',
    icon: 'watch',
  },
  headphones: {
    name: 'AURA PRO',
    label: 'سماعة ستوديو',
    tagline: 'نقاء صوتي يغمر الحواس',
    brand: 'SONIC LAB',
    icon: 'headphones',
  },
  perfume: {
    name: 'NOIR ELIXIR',
    label: 'زجاجة عطر',
    tagline: 'اترك أثراً لا يُنسى',
    brand: 'MAISON NOVA',
    icon: 'fragrance',
  },
  skincare: {
    name: 'LUMINA 24K',
    label: 'سيروم عناية',
    tagline: 'إشراقة متجددة كل صباح',
    brand: 'BOTANICA',
    icon: 'water_drop',
  },
};

export const IDENTITY_PRESETS: Record<IdentityPresetKey, IdentityPreset> = {
  'luxury-gold': {
    world: 'noir',
    label: 'فخامة ذهبية',
    desc: 'ذهب · أوبسيديان',
    accent: '#EDBF73',
    text: '#FFF8F0',
    slogan: 'فخامة خالدة في كل تفصيل',
  },
  'arctic-tech': {
    world: 'ice',
    label: 'تقنية قطبية',
    desc: 'ثلجي · كحلي',
    accent: '#8BE8FF',
    text: '#FFFFFF',
    slogan: 'دقة باردة وأداء متفوق',
  },
  'cyber-pulse': {
    world: 'neon',
    label: 'طاقة نيون',
    desc: 'سماوي · ليلي',
    accent: '#00E5FF',
    text: '#F5FAFF',
    slogan: 'طاقة المستقبل بين يديك',
  },
  'velvet-beauty': {
    world: 'rose',
    label: 'أناقة مخملية',
    desc: 'مرجاني · عنابي',
    accent: '#FFB1D1',
    text: '#FFF5FA',
    slogan: 'نعومة تترك أثراً لا يُنسى',
  },
};

export const SCENARIO_PRESETS: Record<
  ScenarioPresetKey,
  { label: string; icon: string; toneClass: string; world: WorldKey; scenes: SceneItem[] }
> = {
  'ice-reveal': {
    label: 'كسر الجليد',
    icon: 'ac_unit',
    toneClass: 'text-dark-tertiary',
    world: 'ice',
    scenes: [
      { id: 101, type: 'ice', duration: 4.5, transition: 'fade', stepTitle: '', stepSubtitle: '', stepSlogan: '', stepImgName: '', stepImgSrc: null },
      { id: 102, type: 'pedestal', duration: 3.5, transition: 'zoom', stepTitle: '', stepSubtitle: '', stepSlogan: '', stepImgName: '', stepImgSrc: null },
    ],
  },
  'neon-portal': {
    label: 'شحن البوابة',
    icon: 'bolt',
    toneClass: 'text-dark-primary',
    world: 'neon',
    scenes: [
      { id: 201, type: 'neon', duration: 4.5, transition: 'flash', stepTitle: '', stepSubtitle: '', stepSlogan: '', stepImgName: '', stepImgSrc: null },
      { id: 202, type: 'pedestal', duration: 3.5, transition: 'fade', stepTitle: '', stepSubtitle: '', stepSlogan: '', stepImgName: '', stepImgSrc: null },
    ],
  },
  'bloom-ocean': {
    label: 'تفتّح وموج',
    icon: 'local_florist',
    toneClass: 'text-dark-secondary',
    world: 'rose',
    scenes: [
      { id: 301, type: 'bloom', duration: 4.0, transition: 'fade', stepTitle: '', stepSubtitle: '', stepSlogan: '', stepImgName: '', stepImgSrc: null },
      { id: 302, type: 'ocean', duration: 4.0, transition: 'zoom', stepTitle: '', stepSubtitle: '', stepSlogan: '', stepImgName: '', stepImgSrc: null },
    ],
  },
};

export const DEFAULT_STUDIO_CONFIG: StudioConfig = {
  productPreset: 'watch',
  uploadedImgSrc: null,
  uploadedImgName: '',
  productName: 'CHRONO X',
  tagline: 'دقة تتجاوز حدود الزمن',
  brand: 'NOIR ATELIER',
  badge: 'إصدار محدود',
  productScale: 1.0,
  world: 'noir',
  layers: { orbs: true, grid: true, particles: true },
  glow: 0.75,
  easing: 'easeOutCubic',
  productMotion: 'float',
  titleMotion: 'rise',
  speed: 1.0,
  titleSize: 82,
  mouseTrack: true,
  autoCam: true,
  camZoom: 1.0,
  camTilt: 0,
  bloom: 0.55,
  vignette: 0.45,
  sweep: true,
  grain: true,
  logo: {
    visible: true,
    text: 'NX',
    shape: 'hexagon',
    scale: 1.0,
    x: 540,
    y: 80,
  },
  identity: {
    preset: 'luxury-gold',
    accentOverride: null,
    textOverride: null,
    slogan: 'صُمم ليدوم للأبد',
  },
  scenes: [
    { id: 1, type: 'pedestal', duration: 3.5, transition: 'fade', stepTitle: '', stepSubtitle: '', stepSlogan: '', stepImgName: '', stepImgSrc: null },
    { id: 2, type: 'ice', duration: 3.5, transition: 'zoom', stepTitle: 'تحت الجليد', stepSubtitle: 'صلابة تتحدى البرودة', stepSlogan: 'اكتشف القوة', stepImgName: '', stepImgSrc: null },
    { id: 3, type: 'neon', duration: 3.5, transition: 'flash', stepTitle: 'طاقة بلا حدود', stepSubtitle: 'إشراقة تخطف الأنظار', stepSlogan: 'اطلب الآن', stepImgName: '', stepImgSrc: null },
  ],
  interactiveScenarios: true,
};

export function createInitialFX(): ScenarioFXState {
  return {
    pedestalSpin: 0,
    pedestalVel: 0,
    iceBreak: 0.15,
    iceCracks: [],
    iceShards: [],
    portalCharge: 0.2,
    portalBurst: 0,
    bloomSpread: 0,
    waveImpulse: 0,
  };
}

export function applyEasing(t: number, type: EasingType): number {
  const clamped = Math.max(0, Math.min(1, t));
  if (type === 'linear') return clamped;
  if (type === 'easeOutCubic') return 1 - Math.pow(1 - clamped, 3);
  if (type === 'easeInOutQuart') {
    return clamped < 0.5
      ? 8 * clamped * clamped * clamped * clamped
      : 1 - Math.pow(-2 * clamped + 2, 4) / 2;
  }
  if (type === 'spring') {
    const c4 = (2 * Math.PI) / 3;
    return clamped === 0
      ? 0
      : clamped === 1
        ? 1
        : Math.pow(2, -10 * clamped) * Math.sin((clamped * 10 - 0.75) * c4) + 1;
  }
  return clamped;
}

export function hexAlpha(hex: string, alpha: number): string {
  const clean = hex.startsWith('#') ? hex.slice(0, 7) : '#EDBF73';
  const a = Math.max(0, Math.min(255, Math.round(alpha * 255)));
  return clean + a.toString(16).padStart(2, '0');
}
