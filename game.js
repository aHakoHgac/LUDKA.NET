function log(msg, color = '#e6dfd5') {
  const el = document.getElementById('log');
  el.innerHTML = `<div style="color:${color}">&gt; ${msg}</div>` + el.innerHTML;
}

function updateUI() {
  document.getElementById('ui-coins').textContent = Math.floor(state.coins);
  document.getElementById('ui-tickets').textContent = state.tickets;
  document.getElementById('ui-deadline').textContent = state.deadline;
  document.getElementById('ui-debt').textContent = state.debt;
  document.getElementById('ui-spins').textContent = state.godMode ? '∞' : state.spins;
  document.getElementById('ui-stats').textContent = `${state.luck} / x${state.mult.toFixed(1)}`;

  document.getElementById('btn-pay').disabled = state.isSpinning || (state.coins < state.debt && state.debt > 0);
  document.getElementById('btn-spin').disabled = state.isSpinning || (!state.godMode && (state.spins <= 0 || state.coins < 2));

  const invEl = document.getElementById('inv-list');
  invEl.innerHTML = '';
  if (state.inventory.length > 0) {
    state.inventory.forEach(c => {
      const span = document.createElement('span');
      span.className = 'badge';
      span.textContent = c.name;
      invEl.appendChild(span);
    });
  } else {
    invEl.innerHTML = '<span style="font-size:0.8em; color:#777;">Пусто</span>';
  }
}

function spin(forcedType = null) {
  if (state.isSpinning) return;
  if (!forcedType && !state.godMode) {
    if (state.spins <= 0 || state.coins < 2) return;
    state.coins -= 2;
    state.spins -= 1;
  }

  state.isSpinning = true;
  updateUI();

  if (forcedType === '666' || (!forcedType && Math.random() < 0.06)) {
    const finalIcons = Array(15).fill('6️⃣');
    state.grid = finalIcons;
    animateReels(finalIcons, true, () => {
      state.isSpinning = false;
      renderGrid(new Array(), true);
      if (state.shield666 > 0 || state.godMode) {
        if (!state.godMode) state.shield666--;
        log('🛡️ Выпало 666, но защита спасла ваши монеты!', '#2ecc71');
      } else {
        const lost = Math.floor(state.coins * 0.5);
        state.coins -= lost;
        log(`👹 ПРОКЛЯТИЕ 666! Потеряно ${lost} монет!`, '#e74c3c');
      }
      checkEndRound();
      updateUI();
    });
    return;
  }

  let cells = Array.from({ length: 15 }, () => getRandomSymbol());
  if (forcedType === 'jackpot') {
    const seven = SYMBOLS.find(s => s.id === 'seven');
    cells = Array(15).fill(seven);
  } else if (state.luck > 0) {
    const target = getRandomSymbol();
    const forcedCount = Math.min(15, state.luck);
    const indices = Array.from(Array(15).keys()).sort(() => Math.random() - 0.5).slice(0, forcedCount);
    indices.forEach(i => { cells[i] = target; });
  }

  const finalIcons = cells.map(c => c.icon);
  state.grid = finalIcons;

  animateReels(finalIcons, false, () => {
    state.isSpinning = false;
    const counts = {};
    cells.forEach((c, idx) => {
      if (!counts[c.id]) counts[c.id] = { sym: c, idxs: new Array() };
      counts[c.id].idxs.push(idx);
    });

    let totalWin = 0;
    let winIndices = new Array();
    Object.values(counts).forEach(group => {
      const n = group.idxs.length;
      if (n >= 3) {
        totalWin += Math.round(group.sym.val * (n - 2) * state.mult);
        winIndices = winIndices.concat(group.idxs);
      }
    });

    if (totalWin > 0) {
      state.coins += totalWin;
      log(`Выигрыш: +${totalWin} монет!`, '#f5b041');
    } else {
      log('Пустой спин...');
    }

    renderGrid(winIndices, false);
    checkEndRound();
    updateUI();
  });
}

function checkEndRound() {
  if (state.godMode) return;
  if (state.spins <= 0 && state.coins < state.debt) {
    log('💀 Спины закончились, а денег на долг не хватает! Люк открылся...', '#e74c3c');
    setTimeout(() => {
      alert(`ИГРА ОКОНЧЕНА! Вы дошли до Дедлайна ${state.deadline}.`);
      resetGame();
    }, 450);
  }
}

function payDebt() {
  if (state.isSpinning || state.coins < state.debt) return;
  state.coins -= state.debt;
  const bonusTickets = state.spins > 0 ? 3 : 2;
  state.tickets += bonusTickets;
  state.deadline += 1;
  state.debt = Math.round(state.debt * 1.85);
  state.spins = state.maxSpins;
  log(`✅ Долг оплачен! Бонус: +${bonusTickets} 🎟️. Новый долг: ${state.debt}`, '#2ecc71');
  rerollShop(true);
  updateUI();
}

function rerollShop(free = false) {
  if (state.isSpinning) return;
  if (!free && !state.godMode) {
    if (state.tickets < 1) return;
    state.tickets -= 1;
  }
  state.shop = CHARMS_POOL.slice().sort(() => Math.random() - 0.5).slice(0, 3);
  renderShop();
  updateUI();
}

function renderShop() {
  const shopEl = document.getElementById('shop-list');
  shopEl.innerHTML = '';
  state.shop.forEach((item, i) => {
    const box = document.createElement('div');
    box.className = 'charm-item';
    const header = document.createElement('div');
    header.className = 'charm-header';
    header.innerHTML = `<span>${item.name}</span><span class="tickets">${item.cost} 🎟️</span>`;
    const desc = document.createElement('div');
    desc.className = 'charm-desc';
    desc.textContent = item.desc;
    const btn = document.createElement('button');
    btn.style.padding = '5px';
    btn.style.fontSize = '0.85em';
    btn.textContent = 'Купить';
    btn.onclick = () => buyCharm(i);
    box.appendChild(header);
    box.appendChild(desc);
    box.appendChild(btn);
    shopEl.appendChild(box);
  });
}

function buyCharm(idx) {
  if (state.isSpinning) return;
  const item = state.shop[idx];
  if (!item) return;
  if (!state.godMode && state.tickets < item.cost) {
    log('Не хватает билетов клевера!', '#e74c3c');
    return;
  }
  if (!state.godMode) state.tickets -= item.cost;
  item.apply(state);
  state.inventory.push(item);
  state.shop.splice(idx, 1);
  log(`Куплен талисман: ${item.name}`, '#2ecc71');
  renderShop();
  updateUI();
}

function resetGame() {
  state = {
    coins: 20, tickets: 3, deadline: 1, debt: 50,
    spins: 7, maxSpins: 7, luck: 0, mult: 1.0,
    shield666: 0, godMode: false, isSpinning: false,
    grid: Array(15).fill('❓'),
    inventory: new Array(), shop: new Array()
  };
  document.getElementById('god-state').textContent = 'ВЫКЛ';
  renderGrid();
  rerollShop(true);
  updateUI();
}

function toggleCheat() {
  const m = document.getElementById('cheat-menu');
  m.style.display = m.style.display === 'block' ? 'none' : 'block';
}
window.addEventListener('keydown', e => {
  if (e.key === '`' || e.key === 'ё' || e.key === '~') toggleCheat();
});

function cheatAddCoins(n) { state.coins += n; log(`[ЧИТ] +${n} монет`, '#d2b4de'); updateUI(); }
function cheatAddTickets(n) { state.tickets += n; log(`[ЧИТ] +${n} билетов`, '#d2b4de'); updateUI(); }
function cheatAddSpins(n) { state.spins += n; log(`[ЧИТ] +${n} спинов`, '#d2b4de'); updateUI(); }
function cheatAddLuck(n) { state.luck += n; log(`[ЧИТ] +${n} удачи`, '#d2b4de'); updateUI(); }
function cheatForceJackpot() { if (!state.isSpinning) { log('[ЧИТ] Принудительный джекпот!', '#d2b4de'); spin('jackpot'); } }
function cheatForce666() { if (!state.isSpinning) { log('[ЧИТ] Принудительный вызов 666!', '#d2b4de'); spin('666'); } }
function cheatClearDebt() { state.debt = 0; log('[ЧИТ] Долг обнулён', '#d2b4de'); updateUI(); }
function cheatToggleGod() {
  state.godMode = !state.godMode;
  document.getElementById('god-state').textContent = state.godMode ? 'ВКЛ' : 'ВЫКЛ';
  log(`[ЧИТ] Режим бога: ${state.godMode ? 'ВКЛ' : 'ВЫКЛ'}`, '#d2b4de');
  updateUI();
}

renderGrid();
rerollShop(true);
updateUI();
log('Добро пожаловать в камеру. Оплатите долг до конца спинов!');
