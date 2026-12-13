const DATA_PATH = 'data/site-data.json';

function utf8ToBase64(str) {
  const bytes = new TextEncoder().encode(str);
  let binary = '';
  for (const b of bytes) {
    binary += String.fromCharCode(b);
  }
  return btoa(binary);
}

export function detectGitHubRepo() {
  const host = window.location.hostname;
  if (!host.endsWith('.github.io')) {
    return { owner: '', repo: '', branch: 'main' };
  }
  const owner = host.replace('.github.io', '');
  const segments = window.location.pathname.split('/').filter(Boolean);
  const repo = segments.length > 0 ? segments[0] : `${owner}.github.io`;
  return { owner, repo, branch: 'main' };
}

export async function testGitHubConnection({ owner, repo, branch, token }) {
  if (!owner || !repo || !token) {
    throw new Error('กรุณากรอก Owner, Repository และ GitHub Token ให้ครบถ้วน');
  }

  const url = `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`;
  const res = await fetch(url, {
    headers: {
      Accept: 'application/vnd.github+json',
      Authorization: `Bearer ${token}`,
      'X-GitHub-Api-Version': '2022-11-28'
    }
  });

  if (!res.ok) {
    if (res.status === 401) throw new Error('Token ไม่ถูกต้องหรือหมดอายุแล้ว (401)');
    if (res.status === 404) throw new Error('ไม่พบ Repository นี้ หรือ Token ไม่มีสิทธิ์เข้าถึง (404)');
    throw new Error(`เชื่อมต่อ GitHub ไม่สำเร็จ (HTTP ${res.status})`);
  }

  const repoInfo = await res.json();
  return {
    fullName: repoInfo.full_name,
    defaultBranch: repoInfo.default_branch || branch || 'main',
    canPush: Boolean(repoInfo.permissions?.push ?? true)
  };
}

async function putGitHubFile({ owner, repo, branch = 'main', token }, path, base64Content, message) {
  const endpoint = `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/contents/${path}`;
  const headers = {
    Accept: 'application/vnd.github+json',
    Authorization: `Bearer ${token}`,
    'X-GitHub-Api-Version': '2022-11-28'
  };

  let sha;
  const getRes = await fetch(`${endpoint}?ref=${encodeURIComponent(branch)}`, { headers });
  if (getRes.ok) {
    const existing = await getRes.json();
    sha = existing.sha;
  } else if (getRes.status !== 404) {
    if (getRes.status === 401) throw new Error('Token ไม่ถูกต้องหรือหมดอายุแล้ว (401)');
    throw new Error(`อ่านไฟล์เดิมไม่สำเร็จ (HTTP ${getRes.status})`);
  }

  const payload = { message, content: base64Content, branch };
  if (sha) payload.sha = sha;

  const putRes = await fetch(endpoint, {
    method: 'PUT',
    headers: { ...headers, 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });

  if (!putRes.ok) {
    const errBody = await putRes.json().catch(() => ({}));
    if (putRes.status === 401) throw new Error('Token ไม่ถูกต้อง (401)');
    if (putRes.status === 403) {
      throw new Error('Token ไม่มีสิทธิ์เขียนไฟล์ (ต้องเปิดสิทธิ์ Contents: Read and write)');
    }
    throw new Error(errBody.message || `บันทึกไม่สำเร็จ (HTTP ${putRes.status})`);
  }

  return putRes.json();
}

export async function publishDataToGitHub(config, data) {
  if (!config.owner || !config.repo || !config.token) {
    throw new Error('กรุณาตั้งค่า Owner, Repository และ GitHub Token ก่อนเผยแพร่');
  }
  const prettyJson = JSON.stringify(data, null, 2) + '\n';
  const result = await putGitHubFile(
    config,
    DATA_PATH,
    utf8ToBase64(prettyJson),
    'chore(site): update site data via Admin Panel'
  );
  return {
    commitUrl: result.commit?.html_url || '',
    sha: result.content?.sha || ''
  };
}

export async function uploadAssetToGitHub(config, filename, base64Content) {
  if (!config.owner || !config.repo || !config.token) {
    throw new Error('กรุณาตั้งค่า GitHub Token ก่อนอัปโหลดไฟล์ขึ้น Repo');
  }
  const safeName = filename.replace(/[^a-zA-Z0-9._-]/g, '-').toLowerCase();
  const path = `assets/${safeName}`;
  await putGitHubFile(config, path, base64Content, `feat(assets): upload ${safeName} via Admin Panel`);
  return path;
}
