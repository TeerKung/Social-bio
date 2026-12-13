import { getPlatformIcon, BOW_SVG } from './icons.js';
import { loadSiteState, safeUrl, escapeHtml } from './store.js';
import { syncAndApplyTheme } from './color-sync.js';
import { mountDiscordActivity } from './discord.js';

const $ = (sel) => document.querySelector(sel);

function showToast(msg) {
  const toast = $('#toast');
  toast.textContent = msg;
  toast.classList.add('is-shown');
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => toast.classList.remove('is-shown'), 2600);
}

function renderStorefront(state) {
  const { profile, socials, partners } = state;

  document.title = `${profile.name} · ${profile.studio}`;
  $('#header-studio').textContent = profile.studio || 'Yuunawa Studio';
  $('#hero-watermark').textContent = profile.name || 'AKINA YUUNA';
  $('#hero-name').textContent = profile.name || 'AKINA YUUNA';
  $('#hero-tagline').textContent = profile.tagline || '';
  $('#hero-bio').textContent = profile.bio || '';

  const statusEl = $('#hero-status');
  if (profile.status) {
    statusEl.textContent = profile.status;
    statusEl.hidden = false;
  } else {
    statusEl.hidden = true;
  }

  const avatarEl = $('#hero-avatar');
  if (profile.avatarUrl && profile.avatarUrl.trim()) {
    avatarEl.innerHTML = `<img src="${escapeHtml(safeUrl(profile.avatarUrl))}" alt="${escapeHtml(profile.name)}">`;
  } else {
    const monogram = (profile.avatarMonogram || profile.name.slice(0, 2) || 'AY').toUpperCase();
    avatarEl.innerHTML = `
      <div class="avatar-monogram">
        <span class="bow-mini">${BOW_SVG}</span>
        <span>${escapeHtml(monogram)}</span>
      </div>`;
  }

  $('#footer-credits').textContent = profile.footerCredits || '';
  $('#footer-spec').textContent = profile.footerSpec || '';

  // Social Links
  const visibleSocials = (socials || []).filter((s) => s.visible !== false);
  $('#social-count').textContent = `${visibleSocials.length} ช่องทาง`;
  const socialGrid = $('#social-grid');

  if (visibleSocials.length === 0) {
    socialGrid.innerHTML = `<div class="empty-state" style="grid-column:1/-1;">ยังไม่มีลิงก์โซเชียลที่เปิดแสดงผล — ไปที่หน้า <a href="admin.html" style="text-decoration:underline;font-weight:700;">หลังบ้าน</a> เพื่อเพิ่มลิงก์</div>`;
  } else {
    socialGrid.innerHTML = visibleSocials.map((item) => {
      const href = safeUrl(item.url);
      const isExternal = /^https?:/i.test(href);
      return `
        <a class="social-card" href="${escapeHtml(href)}" ${isExternal ? 'target="_blank" rel="noopener noreferrer"' : ''}>
          <div class="social-icon">${getPlatformIcon(item.platform)}</div>
          <div class="social-info">
            <div class="social-title-row">
              <span class="social-label">${escapeHtml(item.label)}</span>
              ${item.badge ? `<span class="social-badge">${escapeHtml(item.badge)}</span>` : ''}
            </div>
            <div class="social-handle">${escapeHtml(item.handle || item.url)}</div>
          </div>
          <svg class="social-arrow" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7"/><path d="M7 7h10v10"/></svg>
        </a>`;
    }).join('');
  }

  // Partners
  const visiblePartners = (partners || []).filter((p) => p.visible !== false);
  $('#partners-count').textContent = `${visiblePartners.length} พาร์ทเนอร์`;
  const partnersGrid = $('#partners-grid');

  if (visiblePartners.length === 0) {
    partnersGrid.innerHTML = `<div class="empty-state" style="grid-column:1/-1;">ยังไม่มีพาร์ทเนอร์ที่เปิดแสดงผล — ไปที่หน้า <a href="admin.html" style="text-decoration:underline;font-weight:700;">หลังบ้าน</a> เพื่อเพิ่มข้อมูล</div>`;
  } else {
    partnersGrid.innerHTML = visiblePartners.map((p) => {
      const href = safeUrl(p.url);
      const accent = /^#[0-9a-fA-F]{6}$/.test(p.accent || '') ? p.accent : '#6B9CE3';
      const logoMarkup = p.logoUrl && p.logoUrl.trim()
        ? `<img src="${escapeHtml(safeUrl(p.logoUrl))}" alt="${escapeHtml(p.name)}">`
        : escapeHtml((p.monogram || p.name.slice(0, 2)).toUpperCase());

      return `
        <article class="partner-card">
          <div class="partner-top">
            <div class="partner-logo" style="background:${accent};">${logoMarkup}</div>
            <div class="partner-head">
              <span class="partner-tier">${escapeHtml(p.tier || 'Partner')}</span>
              <h3 class="partner-name">${escapeHtml(p.name)}</h3>
            </div>
          </div>
          <p class="partner-desc">${escapeHtml(p.description || '')}</p>
          <a class="partner-link" href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer">
            <span>เยี่ยมชมเว็บไซต์</span>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7"/><path d="M7 7h10v10"/></svg>
          </a>
        </article>`;
    }).join('');
  }
}

async function init() {
  $('#header-bow').innerHTML = BOW_SVG;
  $('#hero-bow').innerHTML = BOW_SVG;

  const { state, hasDraft } = await loadSiteState();
  $('#draft-pill').classList.toggle('is-visible', hasDraft);

  renderStorefront(state);
  await syncAndApplyTheme(state);

  const discordSection = $('#discord-section');
  if (state.discord?.enabled === false) {
    discordSection.hidden = true;
  } else {
    discordSection.hidden = false;
    await mountDiscordActivity($('#discord-mount'), state.discord, showToast);
  }

  $('#share-btn').addEventListener('click', async () => {
    const url = window.location.origin + window.location.pathname;
    try {
      await navigator.clipboard.writeText(url);
      showToast('คัดลอกลิงก์หน้าเว็บเรียบร้อยแล้ว!');
    } catch {
      showToast('คัดลอกลิงก์: ' + url);
    }
  });
}

init();
