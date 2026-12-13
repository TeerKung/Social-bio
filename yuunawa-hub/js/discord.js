import { escapeHtml, safeUrl } from './store.js';

const STATUS_LABELS = {
  online: 'Online',
  idle: 'Idle',
  dnd: 'Do Not Disturb',
  offline: 'Offline'
};

function getDiscordAvatarUrl(user) {
  if (!user?.id || !user?.avatar) return '';
  const ext = user.avatar.startsWith('a_') ? 'gif' : 'png';
  return `https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.${ext}?size=128`;
}

function getActivityImage(activity) {
  const large = activity?.assets?.large_image;
  if (!large) return '';
  if (large.startsWith('mp:external/')) {
    return 'https://media.discordapp.net/external/' + large.slice('mp:external/'.length);
  }
  if (activity.application_id) {
    return `https://cdn.discordapp.com/app-assets/${activity.application_id}/${large}.png`;
  }
  return '';
}

function renderDiscordCard(container, config, liveData = null) {
  const username = liveData?.discord_user?.username || config.username || 'akinachan.iv';
  const displayName = liveData?.discord_user?.global_name || liveData?.discord_user?.display_name || username;
  const status = liveData?.discord_status || 'online';
  const isLive = Boolean(liveData);
  const avatarUrl = liveData ? getDiscordAvatarUrl(liveData.discord_user) : '';

  let activityTitle = '';
  let activitySub = '';
  let activityKind = 'DISCORD';
  let activityImg = '';

  if (liveData?.listening_to_spotify && liveData.spotify) {
    activityKind = 'LISTENING TO SPOTIFY';
    activityTitle = liveData.spotify.song;
    activitySub = `by ${liveData.spotify.artist}`;
    activityImg = liveData.spotify.album_art_url || '';
  } else if (Array.isArray(liveData?.activities) && liveData.activities.length) {
    const rich = liveData.activities.find((a) => a.type !== 4) || liveData.activities[0];
    if (rich.type === 4) {
      activityKind = 'CUSTOM STATUS';
      activityTitle = rich.state || config.fallbackStatus || '';
      activitySub = '';
    } else {
      activityKind = rich.type === 2 ? 'LISTENING' : rich.type === 3 ? 'WATCHING' : 'PLAYING';
      activityTitle = rich.name || '';
      activitySub = [rich.details, rich.state].filter(Boolean).join(' · ');
      activityImg = getActivityImage(rich);
    }
  } else {
    activityKind = isLive ? STATUS_LABELS[status] || 'DISCORD' : 'DISCORD PROFILE';
    activityTitle = config.fallbackStatus || 'พร้อมคุยงานและคอลแลบ ทักมาได้เลยใน Discord!';
    activitySub = isLive ? '' : 'เชื่อมต่อ User ID ในหน้าหลังบ้านเพื่อดึงกิจกรรมสดอัตโนมัติ';
  }

  const profileHref = config.userId
    ? `https://discord.com/users/${encodeURIComponent(config.userId)}`
    : safeUrl(config.inviteUrl || 'https://discord.com');

  container.innerHTML = `
    <div class="discord-widget">
      <div class="discord-user-row">
        <div class="discord-avatar-wrap">
          ${avatarUrl
            ? `<img class="discord-avatar" src="${escapeHtml(avatarUrl)}" alt="${escapeHtml(displayName)}">`
            : `<div class="discord-avatar discord-avatar--placeholder" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8.5 7.5c2.2-.8 4.8-.8 7 0"/><path d="M6.5 6.5C4.8 9 4 12.2 4 15.5c1.8 1.5 3.8 2.2 5.8 2.5l.8-1.4"/><path d="M17.5 6.5c1.7 2.5 2.5 5.7 2.5 9-1.8 1.5-3.8 2.2-5.8 2.5l-.8-1.4"/><circle cx="9.5" cy="13" r="1.2" fill="currentColor" stroke="none"/><circle cx="14.5" cy="13" r="1.2" fill="currentColor" stroke="none"/></svg>
              </div>`}
          <span class="discord-dot discord-dot--${escapeHtml(status)}" title="${escapeHtml(STATUS_LABELS[status] || status)}"></span>
        </div>

        <div class="discord-user-meta">
          <div class="discord-top-line">
            <span class="discord-kicker">${escapeHtml(activityKind)}</span>
            ${isLive ? `<span class="discord-live-pill">LIVE</span>` : ''}
          </div>
          <div class="discord-names">
            <strong>${escapeHtml(displayName)}</strong>
            <span class="discord-handle">@${escapeHtml(username)}</span>
          </div>
        </div>

        <div class="discord-actions">
          <button type="button" class="btn btn--sm" data-copy-discord="${escapeHtml(username)}">คัดลอกชื่อ</button>
          ${config.userId ? `<a class="btn btn--sm btn--primary" href="${escapeHtml(profileHref)}" target="_blank" rel="noopener noreferrer">โปรไฟล์</a>` : ''}
        </div>
      </div>

      <div class="discord-activity-box">
        ${activityImg ? `<img class="discord-activity-art" src="${escapeHtml(activityImg)}" alt="">` : ''}
        <div class="discord-activity-text">
          <div class="discord-activity-title">${escapeHtml(activityTitle)}</div>
          ${activitySub ? `<div class="discord-activity-sub">${escapeHtml(activitySub)}</div>` : ''}
        </div>
      </div>
    </div>
  `;
}

export async function mountDiscordActivity(container, config, onCopy) {
  if (!container) return;
  if (!config || config.enabled === false) {
    container.hidden = true;
    container.innerHTML = '';
    return;
  }

  container.hidden = false;
  renderDiscordCard(container, config, null);

  container.onclick = async (e) => {
    const copyBtn = e.target.closest('[data-copy-discord]');
    if (!copyBtn) return;
    const handle = copyBtn.dataset.copyDiscord;
    try {
      await navigator.clipboard.writeText(handle);
      if (onCopy) onCopy(`คัดลอกชื่อ Discord: ${handle} แล้ว!`);
    } catch {
      if (onCopy) onCopy(`Discord: ${handle}`);
    }
  };

  const userId = (config.userId || '').trim();
  if (!/^\d{17,20}$/.test(userId)) {
    return;
  }

  const fetchLive = async () => {
    try {
      const res = await fetch(`https://api.lanyard.rest/v1/users/${encodeURIComponent(userId)}`, { cache: 'no-store' });
      if (!res.ok) return;
      const json = await res.json();
      if (json?.success && json.data) {
        renderDiscordCard(container, config, json.data);
      }
    } catch {
      // Offline or blocked: keep fallback card gracefully
    }
  };

  await fetchLive();
  clearInterval(mountDiscordActivity._timer);
  mountDiscordActivity._timer = setInterval(fetchLive, 30000);
}
