import { PLATFORM_META, getPlatformIcon, BOW_SVG } from './icons.js';
import {
  GH_CFG_KEY,
  GH_TOKEN_KEY,
  loadSiteState,
  saveDraftState,
  clearDraftState,
  normalizeData,
  safeUrl,
  escapeHtml
} from './store.js';
import { syncAndApplyTheme } from './color-sync.js';
import { mountDiscordActivity } from './discord.js';
import {
  detectGitHubRepo,
  testGitHubConnection,
  publishDataToGitHub,
  uploadAssetToGitHub
} from './github-api.js';

const $ = (sel) => document.querySelector(sel);

let baseData;
let state;
let hasDraft = false;

function showToast(msg) {
  const toast = $('#toast');
  toast.textContent = msg;
  toast.classList.add('is-shown');
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => toast.classList.remove('is-shown'), 2600);
}

function persistDraft() {
  saveDraftState(state);
  hasDraft = true;
  $('#draft-pill').classList.add('is-visible');
}

async function refreshThemePreview() {
  const accent = await syncAndApplyTheme(state);
  $('#active-color-swatch').style.background = accent;
  $('#active-color-label').textContent = state.theme.syncWithAvatar
    ? `ซิงค์อัตโนมัติจากรูปโปรไฟล์ (${accent.toUpperCase()})`
    : `ใช้สีธีมที่เลือกเอง (${accent.toUpperCase()})`;
}

function renderAssetGallery() {
  const gallery = $('#asset-gallery');
  const currentAvatar = state.profile.avatarUrl || '';
  const currentBg = state.theme.backgroundUrl || '';

  if (!state.assets.length) {
    gallery.innerHTML = `<div class="empty-state" style="grid-column:1/-1;">ยังไม่มีรูปในคลัง กด "+ เลือกรูปจากเครื่อง" เพื่อเพิ่มได้เลย</div>`;
    return;
  }

  gallery.innerHTML = state.assets.map((asset, idx) => {
    const isAv = currentAvatar === asset.path;
    const isBg = currentBg === asset.path;
    return `
      <div class="asset-tile">
        <div class="asset-thumb">
          <img src="${escapeHtml(safeUrl(asset.path))}" alt="${escapeHtml(asset.name)}" loading="lazy">
        </div>
        <div class="asset-meta">
          <div class="asset-name" title="${escapeHtml(asset.path)}">${escapeHtml(asset.name)}</div>
          <div class="asset-actions">
            <button type="button" class="btn btn--sm ${isAv ? 'btn--active' : ''}" data-asset-action="set-avatar" data-idx="${idx}">
              ${isAv ? '✓ โปรไฟล์' : 'ตั้งโปรไฟล์'}
            </button>
            <button type="button" class="btn btn--sm ${isBg ? 'btn--active' : ''}" data-asset-action="set-bg" data-idx="${idx}">
              ${isBg ? '✓ พื้นหลัง' : 'ตั้งพื้นหลัง'}
            </button>
          </div>
        </div>
      </div>`;
  }).join('');
}

function populateAllForms() {
  // Theme controls
  $('#th-sync-avatar').checked = state.theme.syncWithAvatar !== false;
  $('#th-accent-color').value = state.theme.accentColor || '#5E90DC';
  $('#th-bg-blur').value = state.theme.backgroundBlur ?? 14;
  $('#th-bg-blur-val').textContent = `${$('#th-bg-blur').value}px`;
  $('#th-bg-tint').value = state.theme.backgroundTint ?? 52;
  $('#th-bg-tint-val').textContent = `${$('#th-bg-tint').value}%`;

  // Profile
  const p = state.profile;
  $('#pf-name').value = p.name || '';
  $('#pf-studio').value = p.studio || '';
  $('#pf-tagline').value = p.tagline || '';
  $('#pf-bio').value = p.bio || '';
  $('#pf-status').value = p.status || '';
  $('#pf-monogram').value = p.avatarMonogram || '';
  $('#pf-avatar').value = p.avatarUrl || '';
  $('#pf-credits').value = p.footerCredits || '';
  $('#pf-spec').value = p.footerSpec || '';

  // Discord
  const dc = state.discord;
  $('#dc-enabled').checked = dc.enabled !== false;
  $('#dc-username').value = dc.username || 'akinachan.iv';
  $('#dc-userid').value = dc.userId || '';
  $('#dc-fallback').value = dc.fallbackStatus || '';
  mountDiscordActivity($('#discord-preview-mount'), dc, showToast);

  renderAssetGallery();
  renderAdminSocialList();
  renderAdminPartnerList();
}

function renderAdminSocialList() {
  const list = $('#admin-social-list');
  if (!state.socials.length) {
    list.innerHTML = `<div class="empty-state">ยังไม่มีลิงก์โซเชียล กด "+ เพิ่มลิงก์ใหม่" เพื่อเริ่มต้น</div>`;
    return;
  }

  list.innerHTML = state.socials.map((item, idx) => `
    <div class="admin-item ${item.visible === false ? 'is-hidden' : ''}">
      <div class="admin-item-main">
        <div class="admin-item-badge">${getPlatformIcon(item.platform)}</div>
        <div class="admin-item-text">
          <div class="admin-item-title">${escapeHtml(item.label)} ${item.badge ? `· [${escapeHtml(item.badge)}]` : ''}</div>
          <div class="admin-item-sub">${escapeHtml(item.handle || item.url)}</div>
        </div>
      </div>
      <div class="admin-item-actions">
        <button type="button" class="btn btn--sm" data-action="move-social" data-idx="${idx}" data-dir="-1" ${idx === 0 ? 'disabled' : ''} aria-label="เลื่อนขึ้น">↑</button>
        <button type="button" class="btn btn--sm" data-action="move-social" data-idx="${idx}" data-dir="1" ${idx === state.socials.length - 1 ? 'disabled' : ''} aria-label="เลื่อนลง">↓</button>
        <button type="button" class="btn btn--sm" data-action="toggle-social" data-idx="${idx}">${item.visible === false ? 'แสดง' : 'ซ่อน'}</button>
        <button type="button" class="btn btn--sm" data-action="edit-social" data-idx="${idx}">แก้ไข</button>
        <button type="button" class="btn btn--sm btn--danger" data-action="delete-social" data-idx="${idx}">ลบ</button>
      </div>
    </div>`).join('');
}

function renderAdminPartnerList() {
  const list = $('#admin-partner-list');
  if (!state.partners.length) {
    list.innerHTML = `<div class="empty-state">ยังไม่มีพาร์ทเนอร์ กด "+ เพิ่มพาร์ทเนอร์" เพื่อเริ่มต้น</div>`;
    return;
  }

  list.innerHTML = state.partners.map((p, idx) => {
    const accent = /^#[0-9a-fA-F]{6}$/.test(p.accent || '') ? p.accent : '#6B9CE3';
    return `
      <div class="admin-item ${p.visible === false ? 'is-hidden' : ''}">
        <div class="admin-item-main">
          <div class="admin-item-badge" style="background:${accent};color:#fff;">${escapeHtml((p.monogram || p.name.slice(0, 2)).toUpperCase())}</div>
          <div class="admin-item-text">
            <div class="admin-item-title">${escapeHtml(p.name)} · <span style="color:var(--ribbon-deep);font-weight:600;">${escapeHtml(p.tier)}</span></div>
            <div class="admin-item-sub">${escapeHtml(p.description || p.url)}</div>
          </div>
        </div>
        <div class="admin-item-actions">
          <button type="button" class="btn btn--sm" data-action="move-partner" data-idx="${idx}" data-dir="-1" ${idx === 0 ? 'disabled' : ''} aria-label="เลื่อนขึ้น">↑</button>
          <button type="button" class="btn btn--sm" data-action="move-partner" data-idx="${idx}" data-dir="1" ${idx === state.partners.length - 1 ? 'disabled' : ''} aria-label="เลื่อนลง">↓</button>
          <button type="button" class="btn btn--sm" data-action="toggle-partner" data-idx="${idx}">${p.visible === false ? 'แสดง' : 'ซ่อน'}</button>
          <button type="button" class="btn btn--sm" data-action="edit-partner" data-idx="${idx}">แก้ไข</button>
          <button type="button" class="btn btn--sm btn--danger" data-action="delete-partner" data-idx="${idx}">ลบ</button>
        </div>
      </div>`;
  }).join('');
}

function openSocialEditor(item = null) {
  const form = $('#social-editor-form');
  form.reset();
  form.hidden = false;
  $('#social-editor-title').textContent = item ? 'แก้ไขลิงก์โซเชียล' : 'เพิ่มลิงก์โซเชียลใหม่';
  $('#se-id').value = item ? item.id : '';
  $('#se-platform').value = item ? item.platform : 'youtube';
  $('#se-label').value = item ? item.label : '';
  $('#se-handle').value = item ? item.handle : '';
  $('#se-badge').value = item ? item.badge : '';
  $('#se-url').value = item ? item.url : '';
  $('#se-label').focus();
}

function openPartnerEditor(item = null) {
  const form = $('#partner-editor-form');
  form.reset();
  form.hidden = false;
  $('#partner-editor-title').textContent = item ? 'แก้ไขข้อมูลพาร์ทเนอร์' : 'เพิ่มพาร์ทเนอร์ใหม่';
  $('#pe-id').value = item ? item.id : '';
  $('#pe-name').value = item ? item.name : '';
  $('#pe-tier').value = item ? item.tier : 'Official Partner';
  $('#pe-desc').value = item ? item.description : '';
  $('#pe-url').value = item ? item.url : '';
  $('#pe-logo').value = item ? item.logoUrl : '';
  $('#pe-monogram').value = item ? item.monogram : '';
  $('#pe-accent').value = item?.accent || '#6B9CE3';
  $('#pe-name').focus();
}

function loadGitHubConfig() {
  const detected = detectGitHubRepo();
  let saved = {};
  try {
    saved = JSON.parse(localStorage.getItem(GH_CFG_KEY) || '{}');
  } catch {
    saved = {};
  }
  $('#gh-owner').value = saved.owner || detected.owner || '';
  $('#gh-repo').value = saved.repo || detected.repo || '';
  $('#gh-branch').value = saved.branch || detected.branch || 'main';
  $('#gh-token').value = sessionStorage.getItem(GH_TOKEN_KEY) || '';
}

function getGitHubConfig() {
  const cfg = {
    owner: $('#gh-owner').value.trim(),
    repo: $('#gh-repo').value.trim(),
    branch: $('#gh-branch').value.trim() || 'main',
    token: $('#gh-token').value.trim()
  };
  localStorage.setItem(GH_CFG_KEY, JSON.stringify({ owner: cfg.owner, repo: cfg.repo, branch: cfg.branch }));
  if (cfg.token) sessionStorage.setItem(GH_TOKEN_KEY, cfg.token);
  return cfg;
}

function setSyncStatus(message, isError = false) {
  const banner = $('#gh-status-banner');
  banner.textContent = message;
  banner.className = `status-banner is-visible ${isError ? 'status-banner--err' : 'status-banner--ok'}`;
}

function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('อ่านไฟล์รูปไม่สำเร็จ'));
    reader.readAsDataURL(file);
  });
}

function setupAccessibleValidation() {
  const supportsUserInvalid = CSS.supports('selector(:user-invalid)');
  const linkError = (el, shown) => {
    const errorId = el.dataset.error;
    if (!errorId) return;
    const ids = (el.getAttribute('aria-describedby') || '').split(/\s+/).filter((id) => id && id !== errorId);
    if (shown) ids.push(errorId);
    if (ids.length) el.setAttribute('aria-describedby', ids.join(' '));
    else el.removeAttribute('aria-describedby');
  };

  const syncField = (el) => {
    if (!el.matches?.('input, select, textarea')) return;
    const invalid = supportsUserInvalid ? el.matches(':user-invalid') : el.classList.contains('user-invalid-fallback');
    el.setAttribute('aria-invalid', invalid ? 'true' : 'false');
    linkError(el, invalid);
  };

  document.querySelectorAll('input, select, textarea').forEach((el) => el.setAttribute('aria-invalid', 'false'));
  document.addEventListener('blur', (e) => syncField(e.target), true);
  document.addEventListener('input', (e) => syncField(e.target));
  document.addEventListener('invalid', (e) => syncField(e.target), true);
}

async function init() {
  $('#admin-header-bow').innerHTML = BOW_SVG;

  $('#se-platform').innerHTML = Object.entries(PLATFORM_META)
    .map(([key, meta]) => `<option value="${key}">${meta.name}</option>`)
    .join('');

  const loaded = await loadSiteState();
  baseData = loaded.baseData;
  state = loaded.state;
  hasDraft = loaded.hasDraft;
  $('#draft-pill').classList.toggle('is-visible', hasDraft);

  loadGitHubConfig();
  populateAllForms();
  await refreshThemePreview();
  setupAccessibleValidation();

  // Sidebar Tabs
  const tabs = document.querySelectorAll('.nav-tab');
  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      tabs.forEach((t) => {
        const active = t === tab;
        t.setAttribute('aria-selected', String(active));
        const panel = document.getElementById(t.getAttribute('aria-controls'));
        if (panel) panel.hidden = !active;
      });
    });
  });

  // Asset Gallery Actions (Select Avatar or Background)
  $('#asset-gallery').addEventListener('click', async (e) => {
    const btn = e.target.closest('button[data-asset-action]');
    if (!btn) return;
    const asset = state.assets[Number(btn.dataset.idx)];
    if (!asset) return;

    if (btn.dataset.assetAction === 'set-avatar') {
      state.profile.avatarUrl = asset.path;
      $('#pf-avatar').value = asset.path;
      persistDraft();
      renderAssetGallery();
      await refreshThemePreview();
      showToast(`ตั้ง "${asset.name}" เป็นรูปโปรไฟล์และซิงค์สีธีมแล้ว!`);
    } else if (btn.dataset.assetAction === 'set-bg') {
      state.theme.backgroundUrl = asset.path;
      persistDraft();
      renderAssetGallery();
      await refreshThemePreview();
      showToast(`ตั้ง "${asset.name}" เป็นภาพพื้นหลังแล้ว!`);
    }
  });

  $('#clear-bg-btn').addEventListener('click', async () => {
    state.theme.backgroundUrl = '';
    persistDraft();
    renderAssetGallery();
    await refreshThemePreview();
    showToast('ปิดภาพพื้นหลังแล้ว (ใช้สีธีมพาสเทลล้วน)');
  });

  // Upload Local Image -> Add to Asset Gallery (and push to GitHub assets/ if token is set)
  $('#asset-upload-input').addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await fileToDataUrl(file);
      const base64Body = dataUrl.split(',')[1];
      const gh = getGitHubConfig();
      let assetPath = dataUrl;
      let uploadedToGh = false;

      if (gh.owner && gh.repo && gh.token) {
        showToast('กำลังอัปโหลดรูปเข้าโฟลเดอร์ assets/ บน GitHub...');
        assetPath = await uploadAssetToGitHub(gh, file.name, base64Body);
        uploadedToGh = true;
      }

      const cleanName = file.name.replace(/\.[^.]+$/, '');
      state.assets.unshift({
        id: `asset-${Date.now()}`,
        name: cleanName,
        path: assetPath,
        kind: 'both'
      });

      persistDraft();
      renderAssetGallery();
      showToast(uploadedToGh
        ? `อัปโหลดเข้า ${assetPath} บน GitHub เรียบร้อย!`
        : `เพิ่ม "${cleanName}" เข้าคลังตัวอย่างแล้ว (กดเลือกใช้ได้เลย)`);
    } catch (err) {
      showToast(err.message || 'อัปโหลดรูปไม่สำเร็จ');
    } finally {
      e.target.value = '';
    }
  });

  // Theme Color Sync & Blur Sliders
  $('#th-sync-avatar').addEventListener('change', async (e) => {
    state.theme.syncWithAvatar = e.target.checked;
    persistDraft();
    await refreshThemePreview();
  });

  $('#th-accent-color').addEventListener('input', async (e) => {
    state.theme.accentColor = e.target.value;
    state.theme.syncWithAvatar = false;
    $('#th-sync-avatar').checked = false;
    persistDraft();
    await refreshThemePreview();
  });

  $('#th-bg-blur').addEventListener('input', async (e) => {
    state.theme.backgroundBlur = Number(e.target.value);
    $('#th-bg-blur-val').textContent = `${e.target.value}px`;
    persistDraft();
    await refreshThemePreview();
  });

  $('#th-bg-tint').addEventListener('input', async (e) => {
    state.theme.backgroundTint = Number(e.target.value);
    $('#th-bg-tint-val').textContent = `${e.target.value}%`;
    persistDraft();
    await refreshThemePreview();
  });

  // Profile Form
  $('#profile-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!e.target.reportValidity()) return;
    state.profile = {
      name: $('#pf-name').value.trim(),
      studio: $('#pf-studio').value.trim(),
      tagline: $('#pf-tagline').value.trim(),
      bio: $('#pf-bio').value.trim(),
      status: $('#pf-status').value.trim(),
      avatarMonogram: $('#pf-monogram').value.trim().toUpperCase(),
      avatarUrl: $('#pf-avatar').value.trim(),
      footerCredits: $('#pf-credits').value.trim(),
      footerSpec: $('#pf-spec').value.trim()
    };
    persistDraft();
    renderAssetGallery();
    await refreshThemePreview();
    showToast('บันทึกข้อมูลโปรไฟล์แล้ว!');
  });

  // Discord Form
  $('#dc-enabled').addEventListener('change', (e) => {
    state.discord.enabled = e.target.checked;
    persistDraft();
    mountDiscordActivity($('#discord-preview-mount'), state.discord, showToast);
  });

  $('#discord-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!e.target.reportValidity()) return;
    state.discord = {
      ...state.discord,
      enabled: $('#dc-enabled').checked,
      username: $('#dc-username').value.trim(),
      userId: $('#dc-userid').value.trim(),
      fallbackStatus: $('#dc-fallback').value.trim()
    };
    persistDraft();
    await mountDiscordActivity($('#discord-preview-mount'), state.discord, showToast);
    showToast('บันทึกการตั้งค่า Discord Activity แล้ว!');
  });

  // Social CRUD
  $('#add-social-btn').addEventListener('click', () => openSocialEditor(null));
  $('#se-cancel').addEventListener('click', () => { $('#social-editor-form').hidden = true; });

  $('#social-editor-form').addEventListener('submit', (e) => {
    e.preventDefault();
    if (!e.target.reportValidity()) return;
    const id = $('#se-id').value || `soc-${Date.now()}`;
    const entry = {
      id,
      platform: $('#se-platform').value,
      label: $('#se-label').value.trim(),
      handle: $('#se-handle').value.trim(),
      badge: $('#se-badge').value.trim(),
      url: $('#se-url').value.trim(),
      visible: true
    };
    const idx = state.socials.findIndex((s) => s.id === id);
    if (idx >= 0) {
      entry.visible = state.socials[idx].visible;
      state.socials[idx] = entry;
    } else {
      state.socials.push(entry);
    }
    $('#social-editor-form').hidden = true;
    persistDraft();
    renderAdminSocialList();
    showToast('บันทึกลิงก์โซเชียลแล้ว');
  });

  $('#admin-social-list').addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-action]');
    if (!btn) return;
    const idx = Number(btn.dataset.idx);
    const action = btn.dataset.action;

    if (action === 'move-social') {
      const target = idx + Number(btn.dataset.dir);
      if (target < 0 || target >= state.socials.length) return;
      [state.socials[idx], state.socials[target]] = [state.socials[target], state.socials[idx]];
    } else if (action === 'toggle-social') {
      state.socials[idx].visible = state.socials[idx].visible === false;
    } else if (action === 'edit-social') {
      openSocialEditor(state.socials[idx]);
      return;
    } else if (action === 'delete-social') {
      state.socials.splice(idx, 1);
    }
    persistDraft();
    renderAdminSocialList();
  });

  // Partner CRUD
  $('#add-partner-btn').addEventListener('click', () => openPartnerEditor(null));
  $('#pe-cancel').addEventListener('click', () => { $('#partner-editor-form').hidden = true; });

  $('#partner-editor-form').addEventListener('submit', (e) => {
    e.preventDefault();
    if (!e.target.reportValidity()) return;
    const id = $('#pe-id').value || `prt-${Date.now()}`;
    const name = $('#pe-name').value.trim();
    const entry = {
      id,
      name,
      tier: $('#pe-tier').value.trim(),
      description: $('#pe-desc').value.trim(),
      url: $('#pe-url').value.trim(),
      logoUrl: $('#pe-logo').value.trim(),
      monogram: ($('#pe-monogram').value.trim() || name.slice(0, 2)).toUpperCase(),
      accent: $('#pe-accent').value || '#6B9CE3',
      visible: true
    };
    const idx = state.partners.findIndex((p) => p.id === id);
    if (idx >= 0) {
      entry.visible = state.partners[idx].visible;
      state.partners[idx] = entry;
    } else {
      state.partners.push(entry);
    }
    $('#partner-editor-form').hidden = true;
    persistDraft();
    renderAdminPartnerList();
    showToast('บันทึกข้อมูลพาร์ทเนอร์แล้ว');
  });

  $('#admin-partner-list').addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-action]');
    if (!btn) return;
    const idx = Number(btn.dataset.idx);
    const action = btn.dataset.action;

    if (action === 'move-partner') {
      const target = idx + Number(btn.dataset.dir);
      if (target < 0 || target >= state.partners.length) return;
      [state.partners[idx], state.partners[target]] = [state.partners[target], state.partners[idx]];
    } else if (action === 'toggle-partner') {
      state.partners[idx].visible = state.partners[idx].visible === false;
    } else if (action === 'edit-partner') {
      openPartnerEditor(state.partners[idx]);
      return;
    } else if (action === 'delete-partner') {
      state.partners.splice(idx, 1);
    }
    persistDraft();
    renderAdminPartnerList();
  });

  // GitHub Sync
  $('#gh-test-btn').addEventListener('click', async () => {
    if (!$('#github-form').reportValidity()) return;
    const cfg = getGitHubConfig();
    const btn = $('#gh-test-btn');
    btn.disabled = true;
    try {
      const info = await testGitHubConnection(cfg);
      setSyncStatus(`เชื่อมต่อสำเร็จ: ${info.fullName} (branch: ${info.defaultBranch})`, false);
    } catch (err) {
      setSyncStatus(err.message, true);
    } finally {
      btn.disabled = false;
    }
  });

  $('#gh-publish-btn').addEventListener('click', async () => {
    if (!$('#github-form').reportValidity()) return;
    const cfg = getGitHubConfig();
    const btn = $('#gh-publish-btn');
    btn.disabled = true;
    btn.textContent = 'กำลังเผยแพร่...';
    try {
      await publishDataToGitHub(cfg, state);
      baseData = structuredClone(state);
      clearDraftState();
      hasDraft = false;
      $('#draft-pill').classList.remove('is-visible');
      setSyncStatus('เผยแพร่ขึ้น GitHub สำเร็จ! หน้าเว็บจริงจะอัปเดตภายใน ~30-60 วินาที', false);
      showToast('เผยแพร่ขึ้น GitHub เรียบร้อย!');
    } catch (err) {
      setSyncStatus(err.message, true);
    } finally {
      btn.disabled = false;
      btn.textContent = 'บันทึกและเผยแพร่ขึ้น GitHub';
    }
  });

  // Export / Import / Reset
  $('#export-json-btn').addEventListener('click', () => {
    const blob = new Blob([JSON.stringify(state, null, 2) + '\n'], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'site-data.json';
    a.click();
    URL.revokeObjectURL(url);
    showToast('ดาวน์โหลด site-data.json แล้ว');
  });

  $('#import-json-input').addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const parsed = normalizeData(JSON.parse(await file.text()));
      state = parsed;
      persistDraft();
      populateAllForms();
      await refreshThemePreview();
      showToast('นำเข้าข้อมูล JSON สำเร็จ');
    } catch {
      showToast('ไม่สามารถอ่านไฟล์ JSON ได้');
    } finally {
      e.target.value = '';
    }
  });

  $('#reset-draft-btn').addEventListener('click', async () => {
    state = structuredClone(baseData);
    clearDraftState();
    hasDraft = false;
    $('#draft-pill').classList.remove('is-visible');
    populateAllForms();
    await refreshThemePreview();
    showToast('ล้าง Draft กลับเป็นค่าเดิมแล้ว');
  });
}

init();
