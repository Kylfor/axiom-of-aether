import { ICONS } from './icons.js';

export function createUI(handlers) {
  const el = {
    scholarName: document.getElementById('scholar-name'),
    scholarRank: document.getElementById('scholar-rank'),
    hpVal: document.getElementById('stat-hp'),
    manaVal: document.getElementById('stat-mana'),
    shieldVal: document.getElementById('stat-shield'),
    xpVal: document.getElementById('stat-xp'),
    shardsVal: document.getElementById('stat-shards'),
    connBadge: document.getElementById('conn-badge'),
    roomTitle: document.getElementById('room-title'),
    roomDiscipline: document.getElementById('room-discipline'),
    roomDesc: document.getElementById('room-desc'),
    roomPlayers: document.getElementById('room-players'),
    mapGrid: document.getElementById('map-grid'),
    apparatusList: document.getElementById('apparatus-list'),
    terminalLog: document.getElementById('terminal-log'),
    spellHotbar: document.getElementById('spell-hotbar'),
    cmdForm: document.getElementById('cmd-form'),
    cmdInput: document.getElementById('cmd-input'),
    tabNotebook: document.getElementById('tab-notebook'),
    tabSatchel: document.getElementById('tab-satchel'),
    tabScholars: document.getElementById('tab-scholars'),
    chatLog: document.getElementById('chat-log'),
    chatForm: document.getElementById('chat-form'),
    chatInput: document.getElementById('chat-input'),
    chatChannel: document.getElementById('chat-channel')
  };

  let latestState = { player: null, room: null, catalog: null, onlinePlayers: [], discoveries: [] };
  const cmdHistory = [];
  let historyIdx = -1;

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function appendLog(kind, text) {
    const entry = document.createElement('div');
    entry.className = `log-entry log-${kind}`;
    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    entry.innerHTML = `<span class="log-ts">${time}</span><span class="log-msg">${escapeHtml(text)}</span>`;
    el.terminalLog.appendChild(entry);
    while (el.terminalLog.children.length > 160) {
      el.terminalLog.removeChild(el.terminalLog.firstChild);
    }
    el.terminalLog.scrollTop = el.terminalLog.scrollHeight;
  }

  function appendChat({ channel, sender, text }) {
    const row = document.createElement('div');
    row.className = `chat-msg chat-${channel}`;
    row.innerHTML = `<span class="chat-tag">${channel === 'global' ? 'ALL' : 'LAB'}</span> <strong>${escapeHtml(sender)}:</strong> ${escapeHtml(text)}`;
    el.chatLog.appendChild(row);
    while (el.chatLog.children.length > 80) {
      el.chatLog.removeChild(el.chatLog.firstChild);
    }
    el.chatLog.scrollTop = el.chatLog.scrollHeight;
  }

  function setConnectionStatus(mode, label) {
    el.connBadge.className = `conn-badge conn-${mode}`;
    el.connBadge.innerHTML = `<span class="icon-inline">${ICONS.server}</span><span>${escapeHtml(label)}</span>`;
  }

  function renderMap() {
    const { room, catalog, player } = latestState;
    if (!room || !catalog) return;
    el.mapGrid.innerHTML = '';

    for (let y = 0; y < 3; y++) {
      for (let x = 0; x < 3; x++) {
        const node = Object.values(catalog.rooms).find((r) => r.coords.x === x && r.coords.y === y);
        const cell = document.createElement('button');
        cell.type = 'button';
        if (!node) {
          cell.className = 'map-cell map-empty';
          cell.disabled = true;
          el.mapGrid.appendChild(cell);
          continue;
        }

        const isCurrent = node.id === room.id;
        const exitDir = Object.entries(room.exits).find(([, targetId]) => targetId === node.id)?.[0];
        const locked = node.requiresLawsCount && player.laws.length < node.requiresLawsCount;

        cell.className = `map-cell ${isCurrent ? 'map-current' : ''} ${exitDir ? 'map-adjacent' : ''} ${locked ? 'map-locked' : ''}`;
        cell.disabled = !exitDir;
        const shortName = node.name.split(':')[0].replace('Grand ', '').replace('Upper ', '');
        cell.innerHTML = `<span class="map-name">${escapeHtml(shortName)}</span><span class="map-sub">${isCurrent ? 'HERE' : exitDir ? exitDir.toUpperCase() : locked ? `${node.requiresLawsCount} LAWS` : node.discipline.split(' ')[0]}</span>`;
        if (exitDir) {
          cell.title = `Move ${exitDir} to ${node.name}`;
          cell.addEventListener('click', () => handlers.sendCommand(exitDir));
        }
        el.mapGrid.appendChild(cell);
      }
    }
  }

  function renderApparatus() {
    const { room, player, catalog } = latestState;
    if (!room || !catalog) return;

    el.roomTitle.textContent = room.name;
    el.roomDiscipline.textContent = room.discipline;
    el.roomDesc.textContent = room.description;
    el.roomPlayers.innerHTML = room.playersHere
      .map((p) => `<span class="presence-pill">${escapeHtml(p.name)}</span>`)
      .join('');

    const parts = [];

    if (room.phenomena.length) {
      parts.push(`<div class="section-label"><span class="icon-inline">${ICONS.eye}</span> Phenomena</div>`);
      for (const phen of room.phenomena) {
        const observed = player.observations.includes(phen.id);
        const matchingLaw = Object.values(catalog.laws).find(
          (l) => l.experimentRoom === room.id && l.experimentTarget === phen.id
        );
        const canExperiment = matchingLaw && player.hypotheses.includes(matchingLaw.id) && !player.laws.includes(matchingLaw.id);
        const hasCatalyst = matchingLaw && player.inventory.includes(matchingLaw.requiredCatalyst);

        parts.push(`
          <div class="apparatus-card">
            <div class="apparatus-head">
              <span class="apparatus-name">${escapeHtml(phen.name)}</span>
              ${observed ? '<span class="tag tag-observed">Measured</span>' : '<span class="tag">Unobserved</span>'}
            </div>
            <div class="apparatus-actions">
              <button type="button" class="btn-sm" data-cmd="observe ${escapeHtml(phen.id)}">Observe</button>
              ${
                canExperiment
                  ? `<button type="button" class="btn-sm btn-accent" data-cmd="experiment ${escapeHtml(phen.id)} with ${escapeHtml(matchingLaw.requiredCatalyst)}" ${hasCatalyst ? '' : 'title="Collect catalyst first"'}>Experiment (${escapeHtml(matchingLaw.requiredCatalyst)})</button>`
                  : ''
              }
            </div>
          </div>
        `);
      }
    }

    if (room.items.length) {
      parts.push(`<div class="section-label"><span class="icon-inline">${ICONS.flask}</span> Specimens &amp; Catalysts</div>`);
      for (const item of room.items) {
        const owned = player.inventory.includes(item.id);
        parts.push(`
          <div class="apparatus-card">
            <div class="apparatus-head">
              <span class="apparatus-name">${escapeHtml(item.name)}</span>
              <button type="button" class="btn-sm" data-cmd="take ${escapeHtml(item.id)}">${owned ? 'Carried' : 'Collect'}</button>
            </div>
          </div>
        `);
      }
    }

    if (room.anomaly) {
      const a = room.anomaly;
      parts.push(`<div class="section-label"><span class="icon-inline">${ICONS.spark}</span> Field Anomaly</div>`);
      if (a.active) {
        const pct = Math.max(0, Math.round((a.hp / a.maxHp) * 100));
        parts.push(`
          <div class="apparatus-card anomaly-card">
            <div class="apparatus-head">
              <span class="apparatus-name">${escapeHtml(a.name)}</span>
              <span class="tag tag-danger">${a.hp}/${a.maxHp}</span>
            </div>
            <p class="apparatus-sub">Weakness: ${escapeHtml(a.weakness)}</p>
            <div class="hp-bar"><div class="hp-fill" style="width:${pct}%"></div></div>
          </div>
        `);
      } else {
        parts.push(`<div class="apparatus-card"><span class="apparatus-sub">Anomaly stabilized. Reforming in ambient aether…</span></div>`);
      }
    }

    if (room.id === 'atrium' || room.id === 'observatory') {
      parts.push(`<button type="button" class="btn-rest" data-cmd="rest">Calibrate Vitals &amp; Rest</button>`);
    }

    el.apparatusList.innerHTML = parts.join('');
    el.apparatusList.querySelectorAll('[data-cmd]').forEach((btn) => {
      btn.addEventListener('click', () => handlers.sendCommand(btn.getAttribute('data-cmd')));
    });
  }

  function renderNotebook() {
    const { player, catalog } = latestState;
    if (!player || !catalog) return;

    const lawsHtml = Object.values(catalog.laws)
      .map((law) => {
        const verified = player.laws.includes(law.id);
        const hypothesized = player.hypotheses.includes(law.id);
        const obsCount = law.requiredObservations.filter((id) => player.observations.includes(id)).length;
        const readyToHyp = !verified && !hypothesized && obsCount === law.requiredObservations.length;

        return `
          <div class="codex-item ${verified ? 'codex-verified' : ''}">
            <div class="codex-head">
              <span class="codex-title">${escapeHtml(law.name)}</span>
              <span class="tag ${verified ? 'tag-verified' : ''}">${verified ? 'Comprehended' : hypothesized ? 'Testing' : `${obsCount}/${law.requiredObservations.length} Obs`}</span>
            </div>
            <p class="codex-sub">${escapeHtml(law.discipline)} — ${escapeHtml(law.summary)}</p>
            ${readyToHyp ? `<button type="button" class="btn-sm btn-accent" data-cmd="hypothesize ${escapeHtml(law.id)}">Formulate Hypothesis</button>` : ''}
          </div>
        `;
      })
      .join('');

    const spellsHtml = player.spells.length
      ? player.spells
          .map((id) => {
            const s = catalog.spells[id];
            if (!s) return '';
            return `
              <div class="spell-item">
                <div class="codex-head">
                  <span class="codex-title">${escapeHtml(s.name)}</span>
                  <button type="button" class="btn-sm btn-cyan" data-cmd="cast ${escapeHtml(s.id)}">Cast (${s.manaCost} MP)</button>
                </div>
                <p class="codex-sub">${escapeHtml(s.description)}</p>
              </div>
            `;
          })
          .join('')
      : '<p class="empty-note">Observe phenomena and verify a scientific law to unlock your first arcane spell.</p>';

    el.tabNotebook.innerHTML = `
      <div class="panel-group">
        <div class="section-label"><span class="icon-inline">${ICONS.spark}</span> Comprehended Spells</div>
        ${spellsHtml}
      </div>
      <div class="panel-group">
        <div class="section-label"><span class="icon-inline">${ICONS.book}</span> Scientific Theorems</div>
        ${lawsHtml}
      </div>
    `;
    el.tabNotebook.querySelectorAll('[data-cmd]').forEach((btn) => {
      btn.addEventListener('click', () => handlers.sendCommand(btn.getAttribute('data-cmd')));
    });
  }

  function renderSatchel() {
    const { player, catalog } = latestState;
    if (!player || !catalog) return;

    if (!player.inventory.length) {
      el.tabSatchel.innerHTML = '<p class="empty-note">Your satchel is empty.</p>';
      return;
    }

    el.tabSatchel.innerHTML = player.inventory
      .map((id) => {
        const item = catalog.items[id];
        if (!item) return '';
        return `
          <div class="codex-item">
            <div class="codex-head">
              <span class="codex-title">${escapeHtml(item.name)}</span>
              ${item.consumable ? `<button type="button" class="btn-sm btn-cyan" data-cmd="use ${escapeHtml(item.id)}">Use</button>` : '<span class="tag">Catalyst</span>'}
            </div>
            <p class="codex-sub">${escapeHtml(item.description)}</p>
          </div>
        `;
      })
      .join('');

    el.tabSatchel.querySelectorAll('[data-cmd]').forEach((btn) => {
      btn.addEventListener('click', () => handlers.sendCommand(btn.getAttribute('data-cmd')));
    });
  }

  function renderScholars() {
    const { onlinePlayers, discoveries, catalog } = latestState;
    const onlineHtml = onlinePlayers
      .map((p) => {
        const roomName = catalog?.rooms?.[p.room]?.name || p.room;
        return `<div class="scholar-row"><span>${escapeHtml(p.name)}</span><span class="scholar-meta">${escapeHtml(p.rank)} · ${escapeHtml(roomName.split(':')[0])}</span></div>`;
      })
      .join('');

    const discHtml = discoveries.length
      ? discoveries
          .slice()
          .reverse()
          .slice(0, 5)
          .map((d) => `<div class="disc-row"><strong>${escapeHtml(d.scholar)}</strong> verified <em>${escapeHtml(d.lawName)}</em></div>`)
          .join('')
      : '<p class="empty-note">No theorems verified yet in this session.</p>';

    el.tabScholars.querySelector('#online-list').innerHTML = onlineHtml;
    el.tabScholars.querySelector('#discovery-list').innerHTML = discHtml;
  }

  function renderHotbar() {
    const { player, catalog } = latestState;
    if (!player || !catalog || !el.spellHotbar) return;
    const slots = [];
    for (let i = 0; i < 8; i++) {
      const spellId = player.spells?.[i];
      const spell = spellId ? catalog.spells[spellId] : null;
      if (spell) {
        slots.push(`
          <button type="button" class="hotbar-slot" data-cast="${escapeHtml(spell.id)}" title="${escapeHtml(spell.name)}: ${escapeHtml(spell.description)}">
            <span class="hotbar-key">${i + 1}</span>
            <span class="hotbar-name">${escapeHtml(spell.name.split(' ')[0])}</span>
            <span class="hotbar-cost">${spell.manaCost} MP</span>
          </button>
        `);
      } else {
        slots.push(`
          <button type="button" class="hotbar-slot" disabled>
            <span class="hotbar-key">${i + 1}</span>
            <span class="hotbar-name">—</span>
          </button>
        `);
      }
    }
    el.spellHotbar.innerHTML = slots.join('');
    el.spellHotbar.querySelectorAll('[data-cast]').forEach((btn) => {
      btn.addEventListener('click', () => handlers.castSpell(btn.getAttribute('data-cast')));
    });
  }

  function updateState(payload) {
    if (payload.catalog) latestState.catalog = payload.catalog;
    if (payload.player) latestState.player = payload.player;
    if (payload.room) latestState.room = payload.room;
    if (payload.onlinePlayers) latestState.onlinePlayers = payload.onlinePlayers;
    if (payload.discoveries) latestState.discoveries = payload.discoveries;

    const p = latestState.player;
    if (p) {
      el.scholarName.textContent = p.name;
      el.scholarRank.textContent = p.rank;
      el.hpVal.textContent = `${p.hp}/${p.maxHp}`;
      el.manaVal.textContent = `${p.mana}/${p.maxMana}`;
      el.shieldVal.textContent = `${p.shield}`;
      el.xpVal.textContent = `${p.xp}`;
      el.shardsVal.textContent = `${p.shards}`;
    }

    renderMap();
    renderApparatus();
    renderHotbar();
    renderNotebook();
    renderSatchel();
    renderScholars();
  }

  // Command input & history
  el.cmdForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const val = el.cmdInput.value.trim();
    if (!val) return;
    cmdHistory.unshift(val);
    if (cmdHistory.length > 40) cmdHistory.pop();
    historyIdx = -1;
    appendLog('echo', `> ${val}`);
    handlers.sendCommand(val);
    el.cmdInput.value = '';
  });

  el.cmdInput.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowUp' && cmdHistory.length) {
      e.preventDefault();
      historyIdx = Math.min(cmdHistory.length - 1, historyIdx + 1);
      el.cmdInput.value = cmdHistory[historyIdx];
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      historyIdx = Math.max(-1, historyIdx - 1);
      el.cmdInput.value = historyIdx >= 0 ? cmdHistory[historyIdx] : '';
    }
  });

  // Chat input
  el.chatForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = el.chatInput.value.trim();
    if (!text) return;
    handlers.sendChat(el.chatChannel.value, text);
    el.chatInput.value = '';
  });

  // Quick command chips
  document.querySelectorAll('.quick-chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      const cmd = chip.getAttribute('data-quick');
      appendLog('echo', `> ${cmd}`);
      handlers.sendCommand(cmd);
    });
  });

  // Right inspector tabs
  document.querySelectorAll('.tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.getAttribute('data-tab');
      document.querySelectorAll('.tab-btn').forEach((b) => b.classList.toggle('active', b === btn));
      document.querySelectorAll('.tab-pane').forEach((pane) => pane.classList.toggle('active', pane.id === target));
    });
  });

  return { appendLog, appendChat, setConnectionStatus, updateState };
}
