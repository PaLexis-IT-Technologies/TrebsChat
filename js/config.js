const SUPABASE_URL = 'https://tbkqkozxghopwsajtbeg.supabase.co';
const SUPABASE_KEY = 'sb_publishable_azLi6g1BLT7qtHbo00-5NA_h0GxBFjK';
const APP_VERSION = '0.1.0';
const CALL_MILE_PER_MINUTE = 0.12;
const MILE_TO_TREB_RATE = 25;
const MAX_UPLOAD_BYTES = 50 * 1024 * 1024;
const PREMIUM_MAX_UPLOAD_BYTES = 100 * 1024 * 1024;
const ONLINE_WINDOW_MS = 65000;
const OFFICIAL_CHANNEL_NAME = 'Trebs Chat';
const SYSTEM_CHANNEL_USERNAME = 'TrebsChat';
const SYSTEM_CHANNEL_OWNER_USERNAME = 'Zadi';
const CHANNEL_REACTIONS = ['👍', '❤️', '🔥', '🎉', '👏', '😂', '😮'];
const PREMIUM_REACTIONS = ['💎', '⚡', '🚀', '👑', '🌟'];
const PREMIUM_PLANS = [
  { months: 1, days: 30, price: 499, label: '1 месяц', discount: 0, badge: '' },
  { months: 3, days: 90, price: 1299, label: '3 месяца', discount: 13.2, badge: '−13%' },
  { months: 6, days: 180, price: 2399, label: '6 месяцев', discount: 19.9, badge: '−20%' },
  { months: 12, days: 360, price: 4599, label: '12 месяцев', discount: 23.2, badge: '−23%' }
];
const DEFAULT_CUSTOM_THEME = {
  bg: '#09090b',
  surface: '#111114',
  surface2: '#1a1a1f',
  border: '#27272e',
  text: '#f1efea',
  muted: '#8f8d88',
  accent: '#ff4d1c',
  bubbleOut: '#ff4d1c',
  bubbleIn: '#18181d'
};

const ICE_SERVERS = [
  { urls: 'stun:stun.l.google.com:19302' },
  { urls: 'stun:stun1.l.google.com:19302' },
  { urls: 'stun:stun2.l.google.com:19302' },
  { urls: 'stun:stun.cloudflare.com:3478' }
];

function getActiveSupabaseUrl() {
  const custom = (localStorage.getItem('trebs_proxy_url') || '').trim().replace(/\/+$/, '');
  if (/^https?:\/\//i.test(custom)) return custom;
  return SUPABASE_URL;
}

const sb = window.supabase.createClient(getActiveSupabaseUrl(), SUPABASE_KEY);

const state = {
  user: null,
  profile: null,
  isRegister: false,
  mfaFactorId: null,
  mfaChallengeId: null,
  mfaEnrollId: null,
  pendingVerifyEmail: '',
  pendingVerifyUsername: '',
  pendingVerifyDisplayName: '',
  pendingResetEmail: '',
  rooms: [],
  allRooms: [],
  lastSentAt: 0,
  profilesMap: new Map(),
  contactsSet: new Set(),
  mutedRooms: new Set(JSON.parse(localStorage.getItem('trebs_muted_rooms') || '[]')),
  activeRoomId: null,
  activeFilter: 'all',
  searchQuery: '',
  chatSearchQuery: '',
  messages: [],
  viewsMap: new Map(),
  reactionsMap: new Map(),
  replyToMessage: null,
  editingMessage: null,
  forwardingMessage: null,
  typingUsers: new Map(),
  typingTimers: new Map(),
  lastTypingSentAt: 0,
  typingChannel: null,
  silentPostMode: false,
  mediaRecorder: null,
  recordChunks: [],
  recordMode: null,
  pc: null,
  localStream: null,
  screenStream: null,
  callRoomId: null,
  callPeerId: null,
  callStartTime: null,
  callTimerInterval: null,
  callRewardInterval: null,
  callPollInterval: null,
  idleCallPollInterval: null,
  callRingTimeout: null,
  callConnectTimeout: null,
  callIceRestartTimer: null,
  callAudioCtx: null,
  callAnalyser: null,
  callMeterRaf: null,
  callRingInterval: null,
  callFacingMode: 'user',
  callSinceIso: null,
  callWasConnected: false,
  callIsIncoming: false,
  callIsVideo: false,
  remoteHasVideo: false,
  seenSignalIds: new Set(),
  presenceInterval: null,
  realtimeChannel: null,
  isMuted: false,
  isCamOff: true,
  isScreenSharing: false,
  pendingOffer: null,
  pendingIceCandidates: [],
  shopItems: [],
  userInventory: [],
  userGifts: [],
  isSpinningCase: false
};

const el = (id) => document.getElementById(id);

function showToast(title, text, onClick) {
  const container = el('toast-container');
  if (!container) return;
  const item = document.createElement('div');
  item.className = 'toast';
  const t = document.createElement('strong');
  t.textContent = title;
  const s = document.createElement('span');
  s.textContent = text;
  item.appendChild(t);
  item.appendChild(s);
  if (onClick) item.onclick = () => { onClick(); item.remove(); };
  container.appendChild(item);
  setTimeout(() => item.remove(), 5000);
}

function setAuthMessages(errText, infoText) {
  el('auth-error').textContent = errText || '';
  el('auth-info').textContent = infoText || '';
}

function showAuthPane(pane) {
  el('auth-tabs').classList.toggle('hidden', pane !== 'form');
  el('auth-form').classList.toggle('hidden', pane !== 'form');
  el('mfa-verify-box').classList.toggle('hidden', pane !== 'mfa');
  el('email-verify-box').classList.toggle('hidden', pane !== 'verify');
  el('reset-request-box').classList.toggle('hidden', pane !== 'reset-request');
  el('reset-confirm-box').classList.toggle('hidden', pane !== 'reset-confirm');
}

function openModal(id) {
  const node = el(id);
  if (node) node.classList.remove('hidden');
}

function closeModal(id) {
  const node = el(id);
  if (!node) return;
  node.classList.add('hidden');
  if (id === 'lightbox-modal') {
    const vid = el('lightbox-video');
    vid.pause();
    vid.src = '';
  }
}

function closeAllModals() {
  document.querySelectorAll('.modal').forEach((m) => {
    if (!m.classList.contains('hidden')) closeModal(m.id);
  });
}

function isMobileView() {
  return window.innerWidth <= 820;
}

function openMobileChat() {
  const app = el('app-screen');
  if (app && isMobileView()) app.classList.add('mobile-chat-open');
}

function closeMobileChat() {
  const app = el('app-screen');
  if (app) app.classList.remove('mobile-chat-open');
  document.body.classList.remove('chat-open');
}

function setMobileNavActive(key) {
  document.querySelectorAll('.mobile-nav-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.mnav === key);
  });
}

function isUserFrozen(profile) {
  if (!profile?.frozen_until) return false;
  return new Date(profile.frozen_until).getTime() > Date.now();
}

function isUserBannedOrFrozen(profile) {
  if (!profile) return false;
  if (isOwnerAdminProfile(profile)) return false;
  return !!profile.is_banned || isUserFrozen(profile);
}

function isOwnerAdminProfile(profile) {
  const uname = (profile?.username || '').replace(/^@/, '').toLowerCase();
  return uname === SYSTEM_CHANNEL_OWNER_USERNAME.toLowerCase();
}

function isOwnerAdmin() {
  return isOwnerAdminProfile(state.profile);
}

function isUserPremium(profile) {
  if (!profile?.premium_until) return false;
  return new Date(profile.premium_until).getTime() > Date.now();
}

function formatPremiumUntil(iso) {
  if (!iso) return '';
  return new Date(iso).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' });
}

function formatDateTimeRu(iso) {
  if (!iso) return '';
  return new Date(iso).toLocaleString('ru-RU', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

function getPremiumBadgeEmoji(profile) {
  if (!isUserPremium(profile)) return '';
  return profile.premium_badge_emoji || '⭐';
}

function appendPremiumBadge(container, profile) {
  if (!container) return;
  const old = container.querySelector('.premium-badge');
  if (old) old.remove();
  if (!isUserPremium(profile)) return;
  const badge = document.createElement('span');
  badge.className = 'premium-badge';
  badge.title = 'Trebs Premium';
  badge.textContent = getPremiumBadgeEmoji(profile);
  container.appendChild(badge);
}

function clearCustomThemeVars() {
  const keys = ['--bg', '--surface', '--surface-2', '--border', '--text', '--muted', '--accent', '--accent-hover', '--bubble-out', '--bubble-in'];
  keys.forEach((k) => document.body.style.removeProperty(k));
}

function applyCustomThemeVars(ct) {
  const c = { ...DEFAULT_CUSTOM_THEME, ...(ct || {}) };
  document.body.style.setProperty('--bg', c.bg);
  document.body.style.setProperty('--surface', c.surface);
  document.body.style.setProperty('--surface-2', c.surface2);
  document.body.style.setProperty('--border', c.border);
  document.body.style.setProperty('--text', c.text);
  document.body.style.setProperty('--muted', c.muted);
  document.body.style.setProperty('--accent', c.accent);
  document.body.style.setProperty('--accent-hover', c.accent);
  document.body.style.setProperty('--bubble-out', c.bubbleOut);
  document.body.style.setProperty('--bubble-in', c.bubbleIn);
}

function applyTheme(theme) {
  const t = theme || localStorage.getItem('trebs_theme') || 'monolith';
  if (t === 'custom') {
    let ct = state.profile?.custom_theme || null;
    if (!ct) {
      try { ct = JSON.parse(localStorage.getItem('trebs_custom_theme') || 'null'); } catch (e) { ct = null; }
    }
    if (ct && (!state.profile || isUserPremium(state.profile))) {
      document.body.setAttribute('data-theme', 'custom');
      localStorage.setItem('trebs_theme', 'custom');
      localStorage.setItem('trebs_custom_theme', JSON.stringify(ct));
      applyCustomThemeVars(ct);
    } else if (state.profile) {
      clearCustomThemeVars();
      document.body.setAttribute('data-theme', 'monolith');
      localStorage.setItem('trebs_theme', 'monolith');
    }
  } else {
    clearCustomThemeVars();
    document.body.setAttribute('data-theme', t);
    localStorage.setItem('trebs_theme', t);
  }
  const active = document.body.getAttribute('data-theme') || 'monolith';
  document.querySelectorAll('.theme-chip').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.theme === active);
  });
}

function applyProfileBg(node, bgValue) {
  if (!node) return;
  if (!bgValue) {
    node.style.backgroundImage = '';
    node.style.backgroundColor = '';
    node.classList.remove('has-custom-bg');
    return;
  }
  node.classList.add('has-custom-bg');
  const val = String(bgValue).trim();
  if (/^https?:\/\//i.test(val)) {
    node.style.backgroundColor = '';
    node.style.backgroundImage = `linear-gradient(180deg, rgba(9, 9, 11, 0.58), rgba(9, 9, 11, 0.82)), url("${val}")`;
    return;
  }
  const [c1, c2] = parseBannerColors(val);
  if (c1 === c2) {
    node.style.backgroundImage = '';
    node.style.backgroundColor = c1;
  } else {
    node.style.backgroundColor = c1;
    node.style.backgroundImage = `linear-gradient(160deg, ${c1}, ${c2})`;
  }
}

async function isAnimatedMedia(file) {
  if (!file) return false;
  const type = (file.type || '').toLowerCase();
  const name = (file.name || '').toLowerCase();
  if (type === 'image/gif' || name.endsWith('.gif')) return true;
  if (type.startsWith('video/') || name.endsWith('.mp4') || name.endsWith('.webm')) return true;
  if (type === 'image/webp' || name.endsWith('.webp')) {
    try {
      const buf = new Uint8Array(await file.slice(0, 256).arrayBuffer());
      const str = String.fromCharCode(...buf);
      if (str.includes('ANIM')) return true;
    } catch (e) {}
  }
  return false;
}

function parseBannerColors(val) {
  if (!val) return ['#ff4d1c', '#18181d'];
  const parts = String(val).split(',').map((s) => s.trim()).filter(Boolean);
  if (parts.length >= 2) return [parts[0], parts[1]];
  return [parts[0], parts[0]];
}

function applyBannerStyle(node, bannerUrl, bannerColor) {
  if (!node) return;
  if (bannerUrl) {
    node.style.backgroundColor = '';
    node.style.backgroundImage = `url("${bannerUrl}")`;
    return;
  }
  const [c1, c2] = parseBannerColors(bannerColor);
  if (c1 === c2) {
    node.style.backgroundImage = '';
    node.style.backgroundColor = c1;
  } else {
    node.style.backgroundColor = c1;
    node.style.backgroundImage = `linear-gradient(90deg, ${c1}, ${c2})`;
  }
}

function autoResizeMsgInput() {
  const input = el('msg-input');
  if (!input) return;
  input.style.height = 'auto';
  const maxH = 110;
  if (input.scrollHeight <= maxH) {
    input.style.height = Math.max(40, input.scrollHeight) + 'px';
    input.style.overflowY = 'hidden';
  } else {
    input.style.height = maxH + 'px';
    input.style.overflowY = 'auto';
  }
}

function isOnline(lastSeen) {
  if (!lastSeen) return false;
  return Date.now() - new Date(lastSeen).getTime() < ONLINE_WINDOW_MS;
}

function formatDateDivider(iso) {
  const d = new Date(iso);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const target = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const diff = (today - target) / 86400000;
  if (diff === 0) return 'Сегодня';
  if (diff === 1) return 'Вчера';
  return d.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' });
}

function formatTime(iso) {
  return new Date(iso).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
}

function renderAvatar(node, data, fallbackName) {
  if (!node) return;
  const label = (fallbackName || data?.display_name || data?.username || 'U').trim();
  node.style.backgroundImage = '';
  node.textContent = '';
  node.style.backgroundColor = data?.avatar_color || '#ff4d1c';
  node.className = node.className.replace(/\bpstyle-[a-z0-9_-]+/g, '').trim();
  if (data?.active_profile_style) {
    node.classList.add('pstyle-' + data.active_profile_style);
  }
  const avatarUrl = safeImageUrl(data?.avatar_url);
  if (avatarUrl) {
    node.style.backgroundImage = `url("${avatarUrl}")`;
  } else {
    node.textContent = data?.avatar_emoji || label.charAt(0).toUpperCase();
  }
}

function getOtherMemberId(room) {
  if (!room || room.is_group || room.is_channel) return null;
  const other = (room.members || []).find((m) => m.user_id !== state.user.id);
  return other ? other.user_id : null;
}

function getRoomDisplay(room) {
  if (room.is_channel || room.is_group) {
    const sys = isSystemChannel(room);
    return {
      title: sys ? 'Trebs Chat' : (room.name || 'Чат'),
      avatarData: sys ? { ...room, avatar_color: room.avatar_color || '#ff4d1c', avatar_emoji: room.avatar_emoji || 'T' } : room,
      online: false,
      isSystem: sys,
      subtitle: room.last_message_preview
        ? room.last_message_preview
        : (sys
          ? 'Системные сообщения • @TrebsChat'
          : (room.is_channel
            ? `${room.is_public ? 'Публичный канал' : 'Приватный канал'} • ${(room.members || []).length} подп.`
            : `${(room.members || []).length} участн.`))
    };
  }
  const otherId = getOtherMemberId(room);
  const p = state.profilesMap.get(otherId);
  const online = isOnline(p?.last_seen);
  return {
    title: p?.display_name || p?.username || room.name || 'Личный чат',
    avatarData: p || {},
    online,
    subtitle: room.last_message_preview
      ? room.last_message_preview
      : `${p?.username ? '@' + p.username.replace(/^@/, '') + ' • ' : ''}${online ? 'в сети' : 'не в сети'}`
  };
}

function getMyRoleInRoom(room) {
  if (!room) return 'member';
  if (room.created_by === state.user.id) return 'owner';
  const mem = (room.members || []).find((m) => m.user_id === state.user.id);
  return mem?.role || 'member';
}

function isChannelAdmin(room) {
  if (!room || !room.is_channel) return false;
  if (isOwnerAdmin()) return true;
  if (isSystemChannel(room)) return canPostInSystemChannel();
  const role = getMyRoleInRoom(room);
  return role === 'owner' || role === 'admin';
}

function isGroupAdmin(room) {
  if (!room || !room.is_group) return false;
  if (isOwnerAdmin()) return true;
  const role = getMyRoleInRoom(room);
  return role === 'owner' || role === 'admin';
}

async function pingPresence() {
  if (!state.user) return;
  await sb.from('profiles').update({ last_seen: new Date().toISOString() }).eq('id', state.user.id);
}

function isSystemChannel(room) {
  if (!room) return false;
  if (room.is_system) return true;
  const uname = (room.channel_username || '').replace(/^@/, '').toLowerCase();
  return !!room.is_channel && uname === SYSTEM_CHANNEL_USERNAME.toLowerCase();
}

function canPostInSystemChannel() {
  const uname = (state.profile?.username || '').replace(/^@/, '').toLowerCase();
  return uname === SYSTEM_CHANNEL_OWNER_USERNAME.toLowerCase();
}

function safeUrl(url) {
  if (!url || typeof url !== 'string') return '';
  const trimmed = url.trim();
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return '';
}

function safeImageUrl(url) {
  if (!url || typeof url !== 'string') return '';
  const trimmed = url.trim();
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (/^data:image\/(png|jpe?g|gif|webp);base64,/i.test(trimmed)) return trimmed;
  return '';
}

function validateUploadFile(file) {
  if (!file) return false;
  const blockedExt = /\.(html?|js|mjs|cjs|exe|bat|cmd|sh|ps1|svg|php|py)$/i;
  if (blockedExt.test(file.name || '')) {
    showToast('Безопасность', 'Этот тип файла запрещён для загрузки');
    return false;
  }
  return true;
}

function hexToRgb(hex) {
  const clean = (hex || '#ff4d1c').replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean.padEnd(6, '0').slice(0, 6);
  const num = parseInt(full, 16);
  return { r: (num >> 16) & 255, g: (num >> 8) & 255, b: num & 255 };
}

function mixHex(hex1, hex2, ratio) {
  const a = hexToRgb(hex1);
  const b = hexToRgb(hex2);
  const mix = (x, y) => Math.round(x + (y - x) * ratio);
  const toHex = (n) => Math.max(0, Math.min(255, n)).toString(16).padStart(2, '0');
  return '#' + toHex(mix(a.r, b.r)) + toHex(mix(a.g, b.g)) + toHex(mix(a.b, b.b));
}

function generateThemeFromAccent(accentHex, isLight) {
  const accent = /^#[0-9a-f]{6}$/i.test(accentHex || '') ? accentHex : '#ff4d1c';
  if (isLight) {
    return {
      bg: mixHex('#f1efea', accent, 0.04),
      surface: mixHex('#faf9f6', accent, 0.02),
      surface2: mixHex('#e7e4dc', accent, 0.06),
      border: mixHex('#d1cdc2', accent, 0.14),
      text: '#0d0d10',
      muted: '#5e5c56',
      accent,
      bubbleOut: accent,
      bubbleIn: mixHex('#e7e4dc', accent, 0.05)
    };
  }
  return {
    bg: mixHex('#09090b', accent, 0.06),
    surface: mixHex('#111114', accent, 0.08),
    surface2: mixHex('#1a1a1f', accent, 0.10),
    border: mixHex('#27272e', accent, 0.16),
    text: '#f1efea',
    muted: '#8f8d88',
    accent,
    bubbleOut: accent,
    bubbleIn: mixHex('#18181d', accent, 0.09)
  };
}

function formatCoin(value) {
  const num = Number(value || 0);
  return num.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

async function checkEndpointPing(url) {
  const target = (url || getActiveSupabaseUrl()).trim().replace(/\/+$/, '');
  const start = performance.now();
  try {
    const res = await fetch(`${target}/auth/v1/health`, {
      method: 'GET',
      headers: { apikey: SUPABASE_KEY }
    });
    const ms = Math.round(performance.now() - start);
    if (!res.ok) return { ok: false, ms, error: `HTTP ${res.status}` };
    return { ok: true, ms };
  } catch (err) {
    return { ok: false, ms: 0, error: err?.message || 'Нет соединения' };
  }
}

function updateDynamicIsland(mode, text) {
  const island = el('dynamic-island');
  if (!island) return;
  if (!mode || !text) {
    island.classList.add('hidden');
    island.textContent = '';
    island.dataset.mode = '';
    return;
  }
  island.dataset.mode = mode;
  island.textContent = text;
  island.classList.remove('hidden');
}