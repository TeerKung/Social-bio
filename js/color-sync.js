function rgbToHsl(r, g, b) {
  r /= 255;
  g /= 255;
  b /= 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = (g - b) / d + (g < b ? 6 : 0); break;
      case g: h = (b - r) / d + 2; break;
      default: h = (r - g) / d + 4; break;
    }
    h *= 60;
  }
  return { h: Math.round(h), s: Math.round(s * 100), l: Math.round(l * 100) };
}

function hexToRgb(hex) {
  const clean = (hex || '#5E90DC').replace('#', '');
  const full = clean.length === 3
    ? clean.split('').map((c) => c + c).join('')
    : clean.padEnd(6, '0').slice(0, 6);
  const num = parseInt(full, 16);
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255
  };
}

function rgbToHex(r, g, b) {
  return '#' + [r, g, b].map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
}

/**
 * Extracts a vivid, harmonious accent hex color from an image URL using an offscreen canvas.
 * Works reliably on same-origin assets (assets/*), data URLs, and CORS-enabled external URLs.
 */
export function extractAccentFromImage(imageUrl) {
  return new Promise((resolve) => {
    if (!imageUrl) {
      resolve(null);
      return;
    }

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const size = 48;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        ctx.drawImage(img, 0, 0, size, size);
        const { data } = ctx.getImageData(0, 0, size, size);

        // Bucket colors by hue (12-degree slices) weighted by saturation so pastel/vivid hues win over white/black
        const buckets = new Map();
        for (let i = 0; i < data.length; i += 4) {
          const a = data[i + 3];
          if (a < 140) continue;
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];
          const { h, s, l } = rgbToHsl(r, g, b);
          if (s < 14 || l < 14 || l > 93) continue;

          const key = Math.floor(h / 12);
          const weight = (s / 100) * (1 - Math.abs(l - 58) / 70);
          const entry = buckets.get(key) || { w: 0, r: 0, g: 0, b: 0 };
          entry.w += weight;
          entry.r += r * weight;
          entry.g += g * weight;
          entry.b += b * weight;
          buckets.set(key, entry);
        }

        let best = null;
        for (const entry of buckets.values()) {
          if (!best || entry.w > best.w) best = entry;
        }

        if (!best || best.w <= 0) {
          resolve(null);
          return;
        }
        resolve(rgbToHex(best.r / best.w, best.g / best.w, best.b / best.w));
      } catch {
        // Canvas tainted by cross-origin image without CORS headers
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = imageUrl;
  });
}

/**
 * Generates a full pastel-packaging theme from a single accent hex color and updates CSS custom properties.
 */
export function applyThemeColors(accentHex, theme = {}) {
  const { r, g, b } = hexToRgb(accentHex || '#5E90DC');
  const { h, s } = rgbToHsl(r, g, b);

  const sat = Math.max(38, Math.min(82, s));
  const root = document.documentElement;

  root.style.setProperty('--theme-hue', String(h));
  root.style.setProperty('--bg-box', `hsl(${h} ${Math.min(78, sat)}% 90%)`);
  root.style.setProperty('--bg-box-soft', `hsl(${h} ${Math.min(82, sat)}% 95%)`);
  root.style.setProperty('--bg-subtle', `hsl(${h} ${Math.min(75, sat)}% 97%)`);
  root.style.setProperty('--ribbon-light', `hsl(${h} ${Math.min(80, sat)}% 84%)`);
  root.style.setProperty('--ribbon-mid', `hsl(${h} ${Math.min(76, sat)}% 74%)`);
  root.style.setProperty('--ribbon-accent', `hsl(${h} ${Math.min(72, sat)}% 60%)`);
  root.style.setProperty('--ribbon-deep', `hsl(${h} ${Math.min(68, sat)}% 47%)`);
  root.style.setProperty('--border', `hsla(${h}, ${sat}%, 58%, 0.24)`);
  root.style.setProperty('--border-strong', `hsla(${h}, ${sat}%, 55%, 0.44)`);

  const blurPx = Number.isFinite(Number(theme.backgroundBlur)) ? Number(theme.backgroundBlur) : 14;
  const tintPct = Number.isFinite(Number(theme.backgroundTint)) ? Number(theme.backgroundTint) : 52;

  root.style.setProperty('--bg-blur', `${Math.max(0, Math.min(36, blurPx))}px`);
  root.style.setProperty('--bg-tint-alpha', (Math.max(0, Math.min(92, tintPct)) / 100).toFixed(2));

  // Apply background image layer if present on the page
  const bgLayer = document.getElementById('bg-image-layer');
  if (bgLayer) {
    if (theme.backgroundUrl && theme.backgroundUrl.trim()) {
      bgLayer.style.backgroundImage = `url("${theme.backgroundUrl.replaceAll('"', '\\"')}")`;
      bgLayer.classList.add('has-image');
    } else {
      bgLayer.style.backgroundImage = 'none';
      bgLayer.classList.remove('has-image');
    }
  }
}

export async function syncAndApplyTheme(state) {
  const theme = state.theme || {};
  let effectiveAccent = theme.accentColor || '#5E90DC';

  if (theme.syncWithAvatar && state.profile?.avatarUrl) {
    const extracted = await extractAccentFromImage(state.profile.avatarUrl);
    if (extracted) {
      effectiveAccent = extracted;
    }
  }

  applyThemeColors(effectiveAccent, theme);
  return effectiveAccent;
}
