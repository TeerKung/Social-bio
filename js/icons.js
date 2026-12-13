export const PLATFORM_META = {
  youtube: {
    name: 'YouTube',
    svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="5.5" width="19" height="13" rx="4"/><polygon points="10,9.5 15.5,12 10,14.5" fill="currentColor" stroke="none"/></svg>`
  },
  x: {
    name: 'X (Twitter)',
    svg: `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M18.244 3H21l-6.02 6.88L22 21h-5.48l-4.29-5.61L7.32 21H4.56l6.44-7.36L4 3h5.62l3.88 5.13L18.244 3Zm-.96 16.2h1.52L8.79 4.72H7.16L17.284 19.2Z"/></svg>`
  },
  instagram: {
    name: 'Instagram',
    svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg>`
  },
  tiktok: {
    name: 'TikTok',
    svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 4v10.5a3.5 3.5 0 1 1-2.5-3.35"/><path d="M14 5.5c1.2 1.8 2.9 2.9 5 3"/></svg>`
  },
  facebook: {
    name: 'Facebook',
    svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 3h-2.5A4.5 4.5 0 0 0 8 7.5V10H5v4h3v7h4v-7h3l1-4h-4V7.5c0-.8.7-1.5 1.5-1.5H15V3Z"/></svg>`
  },
  twitch: {
    name: 'Twitch',
    svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 4h16v11l-4 4h-4l-3 2v-2H4V4Z"/><line x1="11" y1="8.5" x2="11" y2="12.5"/><line x1="15.5" y1="8.5" x2="15.5" y2="12.5"/></svg>`
  },
  discord: {
    name: 'Discord',
    svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8.5 7.5c2.2-.8 4.8-.8 7 0"/><path d="M6.5 6.5C4.8 9 4 12.2 4 15.5c1.8 1.5 3.8 2.2 5.8 2.5l.8-1.4"/><path d="M17.5 6.5c1.7 2.5 2.5 5.7 2.5 9-1.8 1.5-3.8 2.2-5.8 2.5l-.8-1.4"/><circle cx="9.5" cy="13" r="1.2" fill="currentColor" stroke="none"/><circle cx="14.5" cy="13" r="1.2" fill="currentColor" stroke="none"/></svg>`
  },
  github: {
    name: 'GitHub',
    svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 19c-4.5 1.4-4.5-2.3-6-3m12 5v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12.3 12.3 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21"/></svg>`
  },
  line: {
    name: 'LINE',
    svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 11.2c0-4-3.7-7.2-8-7.2s-8 3.2-8 7.2c0 3.5 2.8 6.4 6.6 7 .4.1.6.3.6.7l-.2 1.6c0 .4.4.7.8.4 3.9-2.2 8.2-5.6 8.2-9.7Z"/></svg>`
  },
  email: {
    name: 'Email',
    svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="m4 7 8 6 8-6"/></svg>`
  },
  website: {
    name: 'Website',
    svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3a13 13 0 0 1 0 18 13 13 0 0 1 0-18Z"/></svg>`
  }
};

export function getPlatformIcon(platform) {
  return (PLATFORM_META[platform] || PLATFORM_META.website).svg;
}

export const BOW_SVG = `<svg viewBox="0 0 64 48" fill="none" aria-hidden="true">
  <path d="M30 22C23 11 10 8 7 15C4 22 14 29 28 25" fill="currentColor" opacity="0.92"/>
  <path d="M34 22C41 11 54 8 57 15C60 22 50 29 36 25" fill="currentColor" opacity="0.92"/>
  <path d="M29 26L18 41L25 39L31 28" fill="currentColor" opacity="0.82"/>
  <path d="M35 26L46 41L39 39L33 28" fill="currentColor" opacity="0.82"/>
  <rect x="27" y="19" width="10" height="9" rx="4.5" fill="currentColor"/>
</svg>`;
