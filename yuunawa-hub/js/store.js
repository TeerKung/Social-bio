export const DRAFT_KEY = 'yuunawa_hub_draft_v2';
export const GH_CFG_KEY = 'yuunawa_hub_gh_cfg_v1';
export const GH_TOKEN_KEY = 'yuunawa_hub_gh_token_v1';

export const DEFAULT_DATA = {
  profile: {
    name: 'AKINA YUUNA',
    studio: 'Yuunawa Studio',
    tagline: "LET'S MAKE TODAY AN AMAZING ADVENTURE!",
    bio: 'ครีเอเตอร์และสตูดิโอสร้างสรรค์งานศิลปะ คาแรกเตอร์ และคอนเทนต์สุดน่ารัก ติดตามทุกช่องทางและพาร์ทเนอร์ของเราได้ที่นี่',
    status: 'Open for Collabs',
    avatarUrl: 'assets/avatar-akina-ribbon.svg',
    avatarMonogram: 'AY',
    footerCredits: 'YUUNAWA STUDIO · ALL RIGHTS RESERVED',
    footerSpec: 'EDITION 01 · HOSTED ON GITHUB PAGES'
  },
  theme: {
    syncWithAvatar: true,
    accentColor: '#5E90DC',
    backgroundUrl: 'assets/bg-ribbon-sky.svg',
    backgroundBlur: 14,
    backgroundTint: 52
  },
  discord: {
    enabled: true,
    username: 'akinachan.iv',
    userId: '',
    fallbackStatus: 'พร้อมคุยงานและคอลแลบ ทักมาได้เลยใน Discord!',
    inviteUrl: 'https://discord.com/users/'
  },
  assets: [
    { id: 'asset-avatar-ribbon', name: 'Akina Ribbon Avatar', path: 'assets/avatar-akina-ribbon.svg', kind: 'avatar' },
    { id: 'asset-package', name: 'Akina Yuuna Package Art', path: 'assets/akina-package.jpg', kind: 'both' },
    { id: 'asset-bg-sky', name: 'Pastel Ribbon Sky BG', path: 'assets/bg-ribbon-sky.svg', kind: 'background' },
    { id: 'asset-bg-sakura', name: 'Sakura Mist BG', path: 'assets/bg-sakura-mist.svg', kind: 'background' }
  ],
  socials: [
    { id: 'soc-youtube', platform: 'youtube', label: 'YouTube', handle: '@AkinaYuuna', url: 'https://youtube.com', badge: 'MAIN', visible: true },
    { id: 'soc-x', platform: 'x', label: 'X (Twitter)', handle: '@akinayuuna_ch', url: 'https://x.com', badge: 'UPDATES', visible: true },
    { id: 'soc-instagram', platform: 'instagram', label: 'Instagram', handle: '@yuunawa.studio', url: 'https://instagram.com', badge: '', visible: true },
    { id: 'soc-tiktok', platform: 'tiktok', label: 'TikTok', handle: '@akinayuuna', url: 'https://tiktok.com', badge: 'NEW', visible: true },
    { id: 'soc-discord', platform: 'discord', label: 'Discord', handle: 'akinachan.iv', url: 'https://discord.gg', badge: 'CHAT', visible: true },
    { id: 'soc-email', platform: 'email', label: 'Business & Work', handle: 'hello@yuunawa.studio', url: 'mailto:hello@yuunawa.studio', badge: '', visible: true }
  ],
  partners: [
    { id: 'prt-1', name: 'Yuunawa Studio', tier: 'Production & Planning', description: 'สตูดิโอหลักด้านการออกแบบคาแรกเตอร์ แพ็คเกจ และสินค้าคอลเลกชันพิเศษ', url: 'https://example.com/yuunawa', logoUrl: '', monogram: 'YS', accent: '#6B9CE3', visible: true },
    { id: 'prt-2', name: 'Studio Color Lab', tier: 'Official Partner', description: 'พาร์ทเนอร์ด้านงานสี การพิมพ์ และควบคุมคุณภาพงานผลิตระดับพรีเมียม', url: 'https://example.com/colorlab', logoUrl: '', monogram: 'CL', accent: '#7EAEEB', visible: true }
  ]
};

export function normalizeData(raw) {
  const d = raw && typeof raw === 'object' ? raw : {};
  return {
    profile: { ...DEFAULT_DATA.profile, ...(d.profile || {}) },
    theme: { ...DEFAULT_DATA.theme, ...(d.theme || {}) },
    discord: { ...DEFAULT_DATA.discord, ...(d.discord || {}) },
    assets: Array.isArray(d.assets) && d.assets.length ? d.assets : structuredClone(DEFAULT_DATA.assets),
    socials: Array.isArray(d.socials) ? d.socials : structuredClone(DEFAULT_DATA.socials),
    partners: Array.isArray(d.partners) ? d.partners : structuredClone(DEFAULT_DATA.partners)
  };
}

export async function loadSiteState() {
  let baseData = structuredClone(DEFAULT_DATA);
  try {
    const res = await fetch('data/site-data.json', { cache: 'no-store' });
    if (res.ok) {
      baseData = normalizeData(await res.json());
    }
  } catch {
    // Fallback when opened locally without HTTP server
  }

  let state = structuredClone(baseData);
  let hasDraft = false;
  const savedDraft = localStorage.getItem(DRAFT_KEY);
  if (savedDraft) {
    try {
      state = normalizeData(JSON.parse(savedDraft));
      hasDraft = true;
    } catch {
      state = structuredClone(baseData);
    }
  }

  return { baseData, state, hasDraft };
}

export function saveDraftState(state) {
  localStorage.setItem(DRAFT_KEY, JSON.stringify(state));
}

export function clearDraftState() {
  localStorage.removeItem(DRAFT_KEY);
}

export function safeUrl(raw) {
  if (!raw || typeof raw !== 'string') return '#';
  const trimmed = raw.trim();
  if (/^(https?:|mailto:|data:image\/(png|jpeg|webp|gif|svg\+xml);base64,)/i.test(trimmed)) {
    return trimmed;
  }
  if (/^[a-zA-Z0-9._/-]+$/.test(trimmed)) return trimmed;
  return '#';
}

export function escapeHtml(str = '') {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}
