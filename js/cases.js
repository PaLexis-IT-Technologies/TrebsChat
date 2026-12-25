const CASE_EMBLEMS = {
  style_case: '<svg viewBox="0 0 64 64" fill="none"><rect x="6" y="6" width="52" height="52" rx="14" stroke="#ff4d1c" stroke-width="2.5"/><circle cx="32" cy="32" r="14" stroke="#f1efea" stroke-width="2.5" stroke-dasharray="6 4"/><circle cx="32" cy="32" r="5" fill="#ff4d1c"/><path d="M18 18l5 5M46 18l-5 5M18 46l5-5M46 46l-5-5" stroke="#ff4d1c" stroke-width="2" stroke-linecap="round"/></svg>',
  theme_case: '<svg viewBox="0 0 64 64" fill="none"><rect x="6" y="6" width="52" height="52" rx="14" stroke="#38bdf8" stroke-width="2.5"/><path d="M18 40L32 16l14 24H18z" stroke="#f1efea" stroke-width="2.5" stroke-linejoin="round"/><path d="M25 40l7-12 7 12" stroke="#38bdf8" stroke-width="2"/><circle cx="32" cy="46" r="2.5" fill="#38bdf8"/></svg>',
  gift_case: '<svg viewBox="0 0 64 64" fill="none"><rect x="6" y="6" width="52" height="52" rx="14" stroke="#fbbf24" stroke-width="2.5"/><polygon points="32,14 48,26 42,48 22,48 16,26" stroke="#f1efea" stroke-width="2.5" stroke-linejoin="round"/><polygon points="32,22 40,28 37,40 27,40 24,28" fill="#fbbf24" fill-opacity="0.28" stroke="#fbbf24" stroke-width="2"/></svg>'
};

const ITEM_EMBLEMS = {
  style_vermilion: '<svg viewBox="0 0 48 48" fill="none"><circle cx="24" cy="24" r="16" stroke="#ff4d1c" stroke-width="4"/><circle cx="24" cy="24" r="9" stroke="#ff4d1c" stroke-width="1.5" stroke-dasharray="4 3"/></svg>',
  style_steel: '<svg viewBox="0 0 48 48" fill="none"><circle cx="24" cy="24" r="16" stroke="#a1a1aa" stroke-width="4"/><polygon points="24,13 33,19 33,29 24,35 15,29 15,19" stroke="#e4e4e7" stroke-width="1.8"/></svg>',
  style_lime: '<svg viewBox="0 0 48 48" fill="none"><circle cx="24" cy="24" r="16" stroke="#d4ff3e" stroke-width="4"/><path d="M26 12l-9 14h7l-2 10 9-14h-7l2-10z" fill="#d4ff3e"/></svg>',
  style_cobalt: '<svg viewBox="0 0 48 48" fill="none"><circle cx="24" cy="24" r="16" stroke="#3b82f6" stroke-width="4"/><rect x="17" y="17" width="14" height="14" rx="3" transform="rotate(45 24 24)" stroke="#93c5fd" stroke-width="2"/></svg>',
  style_holo: '<svg viewBox="0 0 48 48" fill="none"><defs><linearGradient id="hg" x1="0" y1="0" x2="48" y2="48"><stop stop-color="#ec4899"/><stop offset="0.5" stop-color="#38bdf8"/><stop offset="1" stop-color="#d4ff3e"/></linearGradient></defs><circle cx="24" cy="24" r="16" stroke="url(#hg)" stroke-width="4.5"/><circle cx="24" cy="24" r="6" fill="url(#hg)"/></svg>',
  style_gold: '<svg viewBox="0 0 48 48" fill="none"><circle cx="24" cy="24" r="16" stroke="#fbbf24" stroke-width="4"/><path d="M15 29l2-11 7 5 7-5 2 11H15z" fill="#fbbf24"/></svg>',

  theme_noir: '<svg viewBox="0 0 48 48" fill="none"><rect x="8" y="8" width="32" height="32" rx="8" fill="#141414" stroke="#f5f5f5" stroke-width="2"/><path d="M8 24h32" stroke="#2e2e2e" stroke-width="2"/><rect x="13" y="13" width="12" height="6" rx="2" fill="#f5f5f5"/></svg>',
  theme_dune: '<svg viewBox="0 0 48 48" fill="none"><rect x="8" y="8" width="32" height="32" rx="8" fill="#1c1610" stroke="#d99b52" stroke-width="2"/><path d="M8 31c8-7 16-7 32-1v10H8V31z" fill="#d99b52" fill-opacity="0.45"/><circle cx="31" cy="17" r="4" fill="#d99b52"/></svg>',
  theme_matrix: '<svg viewBox="0 0 48 48" fill="none"><rect x="8" y="8" width="32" height="32" rx="8" fill="#060d08" stroke="#22c55e" stroke-width="2"/><path d="M15 15v18M24 12v24M33 17v14" stroke="#22c55e" stroke-width="2.5" stroke-linecap="round" stroke-dasharray="3 4"/></svg>',
  theme_arctic: '<svg viewBox="0 0 48 48" fill="none"><rect x="8" y="8" width="32" height="32" rx="8" fill="#070d14" stroke="#38bdf8" stroke-width="2"/><path d="M24 13v22M14 19l20 10M34 19L14 29" stroke="#7dd3fc" stroke-width="2" stroke-linecap="round"/></svg>',
  theme_tokyo: '<svg viewBox="0 0 48 48" fill="none"><rect x="8" y="8" width="32" height="32" rx="8" fill="#0c0710" stroke="#f43f5e" stroke-width="2"/><rect x="13" y="21" width="6" height="19" fill="#f43f5e" fill-opacity="0.65"/><rect x="21" y="15" width="7" height="25" fill="#fb7185"/><rect x="30" y="24" width="5" height="16" fill="#be123c"/></svg>',
  theme_goldskin: '<svg viewBox="0 0 48 48" fill="none"><rect x="8" y="8" width="32" height="32" rx="8" fill="#0d0a04" stroke="#fbbf24" stroke-width="2"/><polygon points="24,13 33,24 24,35 15,24" fill="#fbbf24" fill-opacity="0.3" stroke="#fbbf24" stroke-width="2"/></svg>',

  gift_fire: '<svg viewBox="0 0 48 48" fill="none"><path d="M24 7c5 8 12 12 12 22a12 12 0 0 1-24 0c0-6 4-10 6-13 0 4 2 5 4 5 0-5 2-9 2-14z" fill="#ff4d1c" fill-opacity="0.28" stroke="#ff4d1c" stroke-width="2.5" stroke-linejoin="round"/><path d="M24 23c2 3 5 5 5 9a5 5 0 0 1-10 0c0-3 3-6 5-9z" fill="#ff4d1c"/></svg>',
  gift_spark: '<svg viewBox="0 0 48 48" fill="none"><path d="M24 8l3.5 12.5L40 24l-12.5 3.5L24 40l-3.5-12.5L8 24l12.5-3.5L24 8z" fill="#fde047" fill-opacity="0.25" stroke="#fde047" stroke-width="2.2" stroke-linejoin="round"/></svg>',
  gift_rose: '<svg viewBox="0 0 48 48" fill="none"><circle cx="24" cy="19" r="9" fill="#fb7185" fill-opacity="0.3" stroke="#fb7185" stroke-width="2.2"/><path d="M24 28v13M24 34c-4-4-8-3-9 0M24 32c4-4 8-3 9 0" stroke="#4ade80" stroke-width="2.2" stroke-linecap="round"/><circle cx="24" cy="19" r="3.5" fill="#fb7185"/></svg>',
  gift_rocket: '<svg viewBox="0 0 48 48" fill="none"><path d="M24 8c6 6 9 14 9 23l-9-4-9 4c0-9 3-17 9-23z" fill="#60a5fa" fill-opacity="0.28" stroke="#60a5fa" stroke-width="2.2" stroke-linejoin="round"/><circle cx="24" cy="20" r="3" fill="#e0f2fe"/><path d="M21 31l3 9 3-9" stroke="#ff4d1c" stroke-width="2.2" stroke-linecap="round"/></svg>',
  gift_cup: '<svg viewBox="0 0 48 48" fill="none"><path d="M15 11h18v11a9 9 0 0 1-18 0V11z" fill="#38bdf8" fill-opacity="0.25" stroke="#38bdf8" stroke-width="2.2"/><path d="M15 14h-5v4a5 5 0 0 0 5 5M33 14h5v4a5 5 0 0 1-5 5M24 31v7M17 38h14" stroke="#38bdf8" stroke-width="2.2" stroke-linecap="round"/></svg>',
  gift_crown: '<svg viewBox="0 0 48 48" fill="none"><path d="M8 33l4-18 8 8 4-11 4 11 8-8 4 18H8z" fill="#fbbf24" fill-opacity="0.3" stroke="#fbbf24" stroke-width="2.4" stroke-linejoin="round"/><rect x="10" y="36" width="28" height="4" rx="2" fill="#fbbf24"/></svg>'
};

const CASE_DEFS = [
  {
    id: 'style_case',
    name: 'Кейс «Стилистика»',
    subtitle: 'Фирменные контуры и свечение аватара',
    priceTreb: 350,
    priceMile: 15
  },
  {
    id: 'theme_case',
    name: 'Кейс «Темы UI»',
    subtitle: 'Готовые оформления всего мессенджера',
    priceTreb: 500,
    priceMile: 20
  },
  {
    id: 'gift_case',
    name: 'Кейс «Подарки»',
    subtitle: 'Векторные коллекционные эмблемы для друзей',
    priceTreb: 250,
    priceMile: 10
  }
];

const RARITY_LABELS = {
  common: 'Обычный',
  rare: 'Редкий',
  epic: 'Эпический',
  legendary: 'Легендарный'
};

function getItemEmblemSvg(key) {
  return ITEM_EMBLEMS[key] || '<svg viewBox="0 0 48 48" fill="none"><rect x="10" y="10" width="28" height="28" rx="8" stroke="#ff4d1c" stroke-width="2.5"/></svg>';
}

function getCaseEmblemSvg(caseId) {
  return CASE_EMBLEMS[caseId] || getItemEmblemSvg('');
}

async function loadCasesData() {
  if (!state.user) return;
  const [itemsRes, invRes, giftsRes] = await Promise.all([
    sb.from('shop_items').select('*').order('weight', { ascending: false }),
    sb.from('user_inventory').select('*').eq('user_id', state.user.id).order('obtained_at', { ascending: false }),
    sb.from('user_gifts').select('*').order('created_at', { ascending: false })
  ]);
  state.shopItems = itemsRes.data || [];
  state.userInventory = invRes.data || [];
  state.userGifts = giftsRes.data || [];
}

function getShopItem(key) {
  return (state.shopItems || []).find((i) => i.key === key) || null;
}

function openCasesModal(tabName) {
  openModal('cases-modal');
  switchCasesTab(tabName || 'cases');
  loadCasesData().then(() => {
    renderCasesBalances();
    renderCasesList();
    renderInventoryList();
    renderGiftsPanel();
  });
}

function switchCasesTab(tab) {
  document.querySelectorAll('.cases-tab').forEach((b) => {
    b.classList.toggle('active', b.dataset.casestab === tab);
  });
  if (el('cases-pane-cases')) el('cases-pane-cases').classList.toggle('hidden', tab !== 'cases');
  if (el('cases-pane-inventory')) el('cases-pane-inventory').classList.toggle('hidden', tab !== 'inventory');
  if (el('cases-pane-gifts')) el('cases-pane-gifts').classList.toggle('hidden', tab !== 'gifts');
}

function renderCasesBalances() {
  if (el('cases-treb-val')) el('cases-treb-val').textContent = formatCoin(state.profile?.coins);
  if (el('cases-mile-val')) el('cases-mile-val').textContent = formatCoin(state.profile?.mile_coins);
}

function renderCasesList() {
  const wrap = el('cases-grid');
  if (!wrap) return;
  wrap.innerHTML = '';
  CASE_DEFS.forEach((c) => {
    const items = (state.shopItems || []).filter((i) => i.case_id === c.id);
    const card = document.createElement('div');
    card.className = 'case-card';
    const top = document.createElement('div');
    top.className = 'case-card-top';
    const icon = document.createElement('div');
    icon.className = 'case-card-icon emblem-box';
    icon.innerHTML = getCaseEmblemSvg(c.id);
    const info = document.createElement('div');
    info.className = 'case-card-info';
    const title = document.createElement('div');
    title.className = 'case-card-title';
    title.textContent = c.name;
    const sub = document.createElement('div');
    sub.className = 'case-card-sub';
    sub.textContent = c.subtitle;
    info.appendChild(title);
    info.appendChild(sub);
    top.appendChild(icon);
    top.appendChild(info);

    const preview = document.createElement('div');
    preview.className = 'case-preview-strip';
    items.forEach((it) => {
      const chip = document.createElement('span');
      chip.className = `case-loot-chip rarity-${it.rarity}`;
      chip.title = `${it.name} (${RARITY_LABELS[it.rarity] || it.rarity})`;
      const ico = document.createElement('span');
      ico.className = 'chip-emblem';
      ico.innerHTML = getItemEmblemSvg(it.key);
      const lbl = document.createElement('span');
      lbl.textContent = it.name;
      chip.appendChild(ico);
      chip.appendChild(lbl);
      preview.appendChild(chip);
    });

    const actions = document.createElement('div');
    actions.className = 'case-card-actions';
    const btnTreb = document.createElement('button');
    btnTreb.type = 'button';
    btnTreb.className = 'primary-btn small';
    btnTreb.textContent = `${c.priceTreb} TREB`;
    btnTreb.onclick = () => triggerOpenCase(c.id, 'treb');

    const btnMile = document.createElement('button');
    btnMile.type = 'button';
    btnMile.className = 'secondary-btn small';
    btnMile.textContent = `${c.priceMile} MILE`;
    btnMile.onclick = () => triggerOpenCase(c.id, 'mile');

    actions.appendChild(btnTreb);
    actions.appendChild(btnMile);
    card.appendChild(top);
    card.appendChild(preview);
    card.appendChild(actions);
    wrap.appendChild(card);
  });
}

async function triggerOpenCase(caseId, currency) {
  if (state.isSpinningCase) return;
  const pool = (state.shopItems || []).filter((i) => i.case_id === caseId);
  if (pool.length === 0) {
    showToast('Кейсы', 'Каталог предметов ещё загружается');
    return;
  }
  state.isSpinningCase = true;
  const resultBox = el('case-result-card');
  const stage = el('case-roulette-stage');
  const track = el('case-roulette-track');
  if (resultBox) resultBox.classList.add('hidden');

  const { data, error } = await sb.rpc('open_case', {
    p_case_id: caseId,
    p_currency: currency
  });

  if (error || !data) {
    state.isSpinningCase = false;
    showToast('Не удалось открыть кейс', error?.message || 'Проверьте баланс');
    return;
  }

  await loadMyProfile();
  await loadCasesData();
  renderCasesBalances();

  const totalSlots = 34;
  const winIndex = 26;
  const slots = [];
  for (let i = 0; i < totalSlots; i++) {
    slots.push(i === winIndex ? data : pool[Math.floor(Math.random() * pool.length)]);
  }

  if (stage && track) {
    stage.classList.remove('hidden');
    track.style.transition = 'none';
    track.style.transform = 'translateX(0px)';
    track.innerHTML = '';
    slots.forEach((s) => {
      const tile = document.createElement('div');
      tile.className = `roulette-tile rarity-${s.rarity}`;
      const em = document.createElement('div');
      em.className = 'roulette-emblem';
      em.innerHTML = getItemEmblemSvg(s.item_key || s.key);
      const nm = document.createElement('div');
      nm.className = 'roulette-name';
      nm.textContent = s.name;
      tile.appendChild(em);
      tile.appendChild(nm);
      track.appendChild(tile);
    });
    const tileW = 112;
    const stageW = stage.clientWidth || 320;
    const targetOffset = (winIndex * tileW) - (stageW / 2) + (tileW / 2);
    void track.offsetWidth;
    track.style.transition = 'transform 3.6s cubic-bezier(0.12, 0.85, 0.2, 1)';
    track.style.transform = `translateX(-${Math.max(0, targetOffset)}px)`;
  }

  setTimeout(() => {
    state.isSpinningCase = false;
    if (resultBox) {
      resultBox.className = `case-result-card rarity-${data.rarity}`;
      resultBox.innerHTML = '';
      const em = document.createElement('div');
      em.className = 'case-result-emblem';
      em.innerHTML = getItemEmblemSvg(data.item_key || data.key);
      const title = document.createElement('div');
      title.className = 'case-result-title';
      title.textContent = data.name;
      const rar = document.createElement('div');
      rar.className = 'case-result-rarity';
      rar.textContent = RARITY_LABELS[data.rarity] || data.rarity;
      resultBox.appendChild(em);
      resultBox.appendChild(title);
      resultBox.appendChild(rar);
      if (data.duplicate) {
        const dup = document.createElement('div');
        dup.className = 'case-result-note';
        dup.textContent = `Уже есть в инвентаре — возвращено ${data.refund} ${currency === 'mile' ? 'MILE Coin' : 'TREB Coin'}`;
        resultBox.appendChild(dup);
      } else if (data.item_type === 'gift') {
        const note = document.createElement('div');
        note.className = 'case-result-note';
        note.textContent = 'Подарок добавлен во вкладку «Подарки» — можно подарить другу!';
        resultBox.appendChild(note);
      } else {
        const eq = document.createElement('button');
        eq.type = 'button';
        eq.className = 'primary-btn small';
        eq.textContent = 'Применить сейчас';
        eq.onclick = async () => {
          await equipCosmeticItem(data.item_type, data.item_key, data.theme_key);
        };
        resultBox.appendChild(eq);
      }
      resultBox.classList.remove('hidden');
    }
    renderInventoryList();
    renderGiftsPanel();
  }, 3750);
}

async function equipCosmeticItem(itemType, itemKey, themeKey) {
  const { error } = await sb.rpc('equip_cosmetic', {
    p_item_type: itemType,
    p_item_key: itemKey || null
  });
  if (error) {
    showToast('Ошибка', error.message);
    return;
  }
  if (itemType === 'app_skin') {
    if (themeKey) applyTheme(themeKey);
    else applyTheme('monolith');
  }
  await loadMyProfile();
  await loadAllProfiles();
  renderChatList();
  renderInventoryList();
  showToast('Применено', itemKey ? 'Оформление активировано' : 'Сброшено на стандартное');
}

function renderInventoryList() {
  const wrap = el('cases-inventory-list');
  if (!wrap) return;
  wrap.innerHTML = '';
  const inv = state.userInventory || [];
  if (inv.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'muted small-note';
    empty.textContent = 'Инвентарь пока пуст — открой кейс «Стилистика» или «Темы UI».';
    wrap.appendChild(empty);
    return;
  }
  inv.forEach((row) => {
    const item = getShopItem(row.item_key);
    if (!item) return;
    const isEquipped =
      (item.item_type === 'profile_style' && state.profile?.active_profile_style === item.key) ||
      (item.item_type === 'app_skin' && state.profile?.active_app_skin === item.key);
    const card = document.createElement('div');
    card.className = `inv-item-card rarity-${item.rarity}${isEquipped ? ' equipped' : ''}`;
    const left = document.createElement('div');
    left.className = 'inv-item-left';
    const em = document.createElement('span');
    em.className = 'inv-emblem';
    em.innerHTML = getItemEmblemSvg(item.key);
    const meta = document.createElement('div');
    const nm = document.createElement('div');
    nm.className = 'inv-name';
    nm.textContent = item.name;
    const sub = document.createElement('div');
    sub.className = 'inv-sub';
    sub.textContent = `${item.item_type === 'profile_style' ? 'Стиль профиля' : 'Тема UI'} • ${RARITY_LABELS[item.rarity] || item.rarity}`;
    meta.appendChild(nm);
    meta.appendChild(sub);
    left.appendChild(em);
    left.appendChild(meta);

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = isEquipped ? 'secondary-btn small' : 'primary-btn small';
    btn.textContent = isEquipped ? 'Снять' : 'Надеть';
    btn.onclick = () => equipCosmeticItem(item.item_type, isEquipped ? null : item.key, isEquipped ? null : item.theme_key);
    card.appendChild(left);
    card.appendChild(btn);
    wrap.appendChild(card);
  });
}

function renderGiftsPanel() {
  const wrap = el('cases-gifts-list');
  const select = el('gift-recipient-select');
  if (select) {
    const prev = select.value;
    select.innerHTML = '';
    Array.from(state.profilesMap.values())
      .filter((p) => p.id !== state.user?.id)
      .forEach((p) => {
        const opt = document.createElement('option');
        opt.value = p.id;
        opt.textContent = `${p.display_name || p.username} (@${(p.username || '').replace(/^@/, '')})`;
        select.appendChild(opt);
      });
    if (prev) select.value = prev;
  }
  if (!wrap) return;
  wrap.innerHTML = '';
  const myGifts = (state.userGifts || []).filter((g) => g.owner_id === state.user?.id);
  if (myGifts.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'muted small-note';
    empty.textContent = 'Подарков пока нет — открой кейс «Подарки».';
    wrap.appendChild(empty);
    return;
  }
  myGifts.forEach((g) => {
    const item = getShopItem(g.item_key);
    if (!item) return;
    const card = document.createElement('div');
    card.className = `inv-item-card rarity-${item.rarity}`;
    const left = document.createElement('div');
    left.className = 'inv-item-left';
    const em = document.createElement('span');
    em.className = 'inv-emblem';
    em.innerHTML = getItemEmblemSvg(item.key);
    const meta = document.createElement('div');
    const nm = document.createElement('div');
    nm.className = 'inv-name';
    nm.textContent = item.name;
    const sub = document.createElement('div');
    sub.className = 'inv-sub';
    if (g.is_sent) {
      const sender = state.profilesMap.get(g.sender_id);
      sub.textContent = `От ${sender?.display_name || sender?.username || 'пользователя'}${g.note ? ' • ' + g.note : ''}`;
    } else {
      sub.textContent = 'В вашей коллекции — можно подарить';
    }
    meta.appendChild(nm);
    meta.appendChild(sub);
    left.appendChild(em);
    left.appendChild(meta);
    card.appendChild(left);

    if (!g.is_sent) {
      const sendBtn = document.createElement('button');
      sendBtn.type = 'button';
      sendBtn.className = 'primary-btn small';
      sendBtn.textContent = 'Подарить';
      sendBtn.onclick = async () => {
        const receiverId = el('gift-recipient-select')?.value;
        const note = el('gift-note-input')?.value?.trim() || '';
        if (!receiverId) {
          showToast('Подарки', 'Выберите получателя выше');
          return;
        }
        const { error } = await sb.rpc('send_gift', {
          p_gift_id: g.id,
          p_receiver_id: receiverId,
          p_note: note
        });
        if (error) {
          showToast('Ошибка', error.message);
          return;
        }
        if (el('gift-note-input')) el('gift-note-input').value = '';
        await loadCasesData();
        renderGiftsPanel();
        showToast('Отправлено', `${item.name} подарен!`);
      };
      card.appendChild(sendBtn);
    }
    wrap.appendChild(card);
  });
}

function renderProfileGiftsShowcase(container, userId) {
  if (!container || !userId) return;
  const old = container.querySelector('.profile-gifts-row');
  if (old) old.remove();
  const received = (state.userGifts || []).filter((g) => g.owner_id === userId && g.is_sent);
  if (received.length === 0) return;
  const row = document.createElement('div');
  row.className = 'profile-gifts-row';
  received.slice(0, 10).forEach((g) => {
    const item = getShopItem(g.item_key);
    if (!item) return;
    const chip = document.createElement('span');
    chip.className = `profile-gift-chip rarity-${item.rarity}`;
    chip.title = g.note ? `${item.name}: ${g.note}` : item.name;
    chip.innerHTML = getItemEmblemSvg(item.key);
    row.appendChild(chip);
  });
  container.appendChild(row);
}