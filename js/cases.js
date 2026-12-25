const CASE_DEFS = [
  {
    id: 'style_case',
    name: 'Кейс «Стилистика»',
    subtitle: 'Рамки и эффекты аватара в профиле и чатах',
    emoji: '🎨',
    priceTreb: 350,
    priceMile: 15
  },
  {
    id: 'theme_case',
    name: 'Кейс «Темы UI»',
    subtitle: 'Готовые оформления всего мессенджера',
    emoji: '🌌',
    priceTreb: 500,
    priceMile: 20
  },
  {
    id: 'gift_case',
    name: 'Кейс «Подарки»',
    subtitle: 'Коллекционные подарки для себя и друзей',
    emoji: '🎁',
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
    icon.className = 'case-card-icon';
    icon.textContent = c.emoji;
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
      chip.textContent = `${it.emoji} ${it.name}`;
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
    if (i === winIndex) {
      slots.push(data);
    } else {
      slots.push(pool[Math.floor(Math.random() * pool.length)]);
    }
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
      em.className = 'roulette-emoji';
      em.textContent = s.emoji;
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
      em.className = 'case-result-emoji';
      em.textContent = data.emoji;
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
    em.className = 'inv-emoji';
    em.textContent = item.emoji;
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
    em.className = 'inv-emoji';
    em.textContent = item.emoji;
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
        showToast('Отправлено', `${item.emoji} ${item.name} подарен!`);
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
    chip.textContent = item.emoji;
    row.appendChild(chip);
  });
  container.appendChild(row);
}