function renderGrid(winIndices = new Array(), isCursed = false) {
  const gridEl = document.getElementById('slot-grid');
  gridEl.innerHTML = '';
  state.grid.forEach((icon, idx) => {
    const cell = document.createElement('div');
    cell.className = 'cell';
    if (isCursed) cell.classList.add('cursed');
    else if (winIndices.includes(idx)) cell.classList.add('win');
    cell.textContent = icon;
    gridEl.appendChild(cell);
  });
}

function getRandomSymbol() {
  const totalWeight = SYMBOLS.reduce((sum, s) => sum + s.weight, 0);
  let r = Math.random() * totalWeight;
  for (const s of SYMBOLS) {
    if (r < s.weight) return s;
    r -= s.weight;
  }
  return SYMBOLS[0];
}

function animateReels(finalIcons, is666, onComplete) {
  const cellEls = document.querySelectorAll('#slot-grid .cell');
  const stopTimes = new Array(400, 650, 900, 1150, 1400);
  const startTime = performance.now();
  const landedCols = new Array(false, false, false, false, false);

  cellEls.forEach(el => { el.className = 'cell spinning'; });

  const ticker = setInterval(() => {
    const elapsed = performance.now() - startTime;
    let allStopped = true;

    for (let idx = 0; idx < 15; idx++) {
      const col = idx % 5;
      const cell = cellEls[idx];

      if (elapsed < stopTimes[col]) {
        allStopped = false;
        const pool = is666
          ? new Array('6️⃣', '👹', '🔥', '💀')
          : SYMBOLS.map(s => s.icon);
        cell.textContent = pool[Math.floor(Math.random() * pool.length)];
      } else if (!landedCols[col]) {
        for (let row = 0; row < 3; row++) {
          const cellIdx = row * 5 + col;
          cellEls[cellIdx].textContent = finalIcons[cellIdx];
          cellEls[cellIdx].className = 'cell land';
        }
        landedCols[col] = true;
      }
    }

    if (allStopped) {
      clearInterval(ticker);
      setTimeout(onComplete, 180);
    }
  }, 55);
}
