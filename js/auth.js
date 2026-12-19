async function initSession() {
  try {
    const { data } = await sb.auth.getSession();
    if (data?.session?.user) {
      const { data: aal } = await sb.auth.mfa.getAuthenticatorAssuranceLevel();
      if (aal?.nextLevel === 'aal2' && aal.currentLevel !== 'aal2') {
        const { data: factors } = await sb.auth.mfa.listFactors();
        const verified = (factors?.totp || []).find((f) => f.status === 'verified');
        if (verified) {
          state.mfaFactorId = verified.id;
          const { data: ch } = await sb.auth.mfa.challenge({ factorId: verified.id });
          state.mfaChallengeId = ch?.id;
          showAuthPane('mfa');
          return;
        }
      }
      state.user = data.session.user;
      await enterApp();
    } else {
      el('auth-screen').classList.remove('hidden');
      el('app-screen').classList.add('hidden');
      showAuthPane('form');
    }
  } catch (err) {
    setAuthMessages(err.message || 'Ошибка проверки сессии', '');
  }
}

async function enterApp() {
  try {
    el('auth-screen').classList.add('hidden');
    el('app-screen').classList.remove('hidden');
    el('app-version').textContent = APP_VERSION;
    await loadMyProfile();
    await loadContacts();
    await loadAllProfiles();
    await loadRooms();
    subscribeRealtime();
    pingPresence();
    if (state.presenceInterval) clearInterval(state.presenceInterval);
    state.presenceInterval = setInterval(pingPresence, 30000);
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission().catch(() => {});
    }
  } catch (err) {
    el('app-screen').classList.add('hidden');
    el('auth-screen').classList.remove('hidden');
    showAuthPane('form');
    setAuthMessages(err.message || 'Ошибка входа в аккаунт', '');
  }
}

async function loadMyProfile() {
  const { data } = await sb.from('profiles').select('*').eq('id', state.user.id).maybeSingle();
  if (data) {
    state.profile = data;
    state.profilesMap.set(data.id, data);
    el('my-name').textContent = data.display_name || data.username || 'Пользователь';
    el('my-username').textContent = '@' + (data.username || 'User').replace(/^@/, '');
    el('treb-balance').textContent = Number(data.coins || 0).toFixed(2);
    el('mile-balance').textContent = Number(data.mile_coins || 0).toFixed(2);
    renderAvatar(el('my-avatar'), data, data.display_name || data.username);
  }
}

function openMyProfileModal() {
  const p = state.profile || {};
  const hasAvatar = !!p.avatar_url;
  const hasBanner = !!p.banner_url;
  const [b1, b2] = parseBannerColors(p.banner_color);

  applyBannerStyle(el('mp-banner'), p.banner_url, p.banner_color);
  renderAvatar(el('mp-avatar'), p, p.display_name || p.username);
  el('mp-name').textContent = p.display_name || p.username || 'Пользователь';
  el('mp-username').textContent = '@' + (p.username || 'User').replace(/^@/, '');
  el('set-display-name').value = p.display_name || '';
  el('set-bio').value = p.bio || '';
  el('set-avatar-color').value = p.avatar_color || '#7c3aed';
  el('set-banner-color').value = b1;
  el('set-banner-color-2').value = b2;

  el('remove-avatar-btn').classList.toggle('hidden', !hasAvatar);
  el('remove-banner-btn').classList.toggle('hidden', !hasBanner);
  el('remove-media-row').classList.toggle('hidden', !hasAvatar && !hasBanner);

  el('avatar-color-wrap').classList.toggle('hidden', hasAvatar);
  el('banner-color-wrap').classList.toggle('hidden', hasBanner);
  el('color-picks-row').classList.toggle('hidden', hasAvatar && hasBanner);

  openModal('my-profile-modal');
}

async function refreshMfaStatus() {
  const { data } = await sb.auth.mfa.listFactors();
  const verified = (data?.totp || []).find((f) => f.status === 'verified');
  el('mfa-qr-wrap').classList.add('hidden');
  if (verified) {
    state.mfaFactorId = verified.id;
    el('mfa-status-text').textContent = '2FA включена';
    el('mfa-enable-btn').classList.add('hidden');
    el('mfa-disable-btn').classList.remove('hidden');
  } else {
    state.mfaFactorId = null;
    el('mfa-status-text').textContent = '2FA не подключена';
    el('mfa-enable-btn').classList.remove('hidden');
    el('mfa-disable-btn').classList.add('hidden');
  }
}

async function verifyMfaLogin() {
  try {
    setAuthMessages('', '');
    const code = el('mfa-login-code').value.trim();
    if (!code) { setAuthMessages('Введите код из приложения', ''); return; }
    const { data, error } = await sb.auth.mfa.verify({
      factorId: state.mfaFactorId,
      challengeId: state.mfaChallengeId,
      code
    });
    if (error) { setAuthMessages(error.message, ''); return; }
    const userRes = data?.user ? { data: { user: data.user } } : await sb.auth.getUser();
    state.user = userRes?.data?.user || null;
    if (!state.user) { setAuthMessages('Не удалось получить пользователя', ''); return; }
    await enterApp();
  } catch (err) {
    setAuthMessages(err.message || 'Ошибка подтверждения 2FA', '');
  }
}

function previewBannerGradient() {
  const c1 = el('set-banner-color').value;
  const c2 = el('set-banner-color-2').value;
  applyBannerStyle(el('mp-banner'), null, c1 === c2 ? c1 : `${c1},${c2}`);
}