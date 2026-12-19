/**
 * stein.world-style 2D top-down pixel-art canvas engine for Axiom of Aether.
 */

const TILE = 32;
const MAP_W = 24;
const MAP_H = 16;

export function createCanvasWorld(canvas, callbacks) {
  const ctx = canvas.getContext('2d');
  canvas.width = MAP_W * TILE;
  canvas.height = MAP_H * TILE;
  ctx.imageSmoothingEnabled = false;

  let localPlayer = null;
  let room = null;
  let catalog = null;
  const remotePlayers = new Map(); // id -> { id, name, x, y, targetX, targetY, facing }
  const projectiles = []; // { fromX, fromY, toX, toY, color, progress, label }
  const floatingTexts = []; // { x, y, text, color, life }

  const keys = new Set();
  let clickTarget = null; // { x, y }
  let lastSyncSent = 0;
  let animTime = 0;

  function isTyping() {
    const active = document.activeElement;
    return active && (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA' || active.tagName === 'SELECT');
  }

  window.addEventListener('keydown', (e) => {
    if (isTyping()) return;
    const k = e.key.toLowerCase();
    if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) {
      e.preventDefault();
      keys.add(k);
      clickTarget = null;
    } else if (k === 'e') {
      e.preventDefault();
      interactNearest();
    } else if (k >= '1' && k <= '8') {
      const idx = Number(k) - 1;
      if (localPlayer?.spells?.[idx]) {
        callbacks.onCastSpell(localPlayer.spells[idx]);
      }
    }
  });

  window.addEventListener('keyup', (e) => {
    keys.delete(e.key.toLowerCase());
  });

  canvas.addEventListener('click', (e) => {
    if (!localPlayer || !room) return;
    const rect = canvas.getBoundingClientRect();
    const tx = ((e.clientX - rect.left) / rect.width) * MAP_W;
    const ty = ((e.clientY - rect.top) / rect.height) * MAP_H;

    // Check if clicked near an anomaly and player has an offensive spell
    if (room.anomaly?.active && Math.hypot(room.anomaly.x - tx, room.anomaly.y - ty) < 1.2) {
      const firstSpell = localPlayer.spells?.find((id) => {
        const s = catalog?.spells?.[id];
        return s && s.power > 0;
      });
      if (firstSpell) {
        callbacks.onCastSpell(firstSpell, room.anomaly.x, room.anomaly.y);
        return;
      }
    }

    // Check if clicked near an apparatus or item within 2.5 tiles of player
    const phen = room.phenomena?.find((p) => Math.hypot(p.x - tx, p.y - ty) < 1.1);
    if (phen && Math.hypot(phen.x - localPlayer.x, phen.y - localPlayer.y) < 2.6) {
      interactWithPhenomenon(phen);
      return;
    }

    const item = room.items?.find((it) => Math.hypot(it.x - tx, it.y - ty) < 1.0);
    if (item && Math.hypot(item.x - localPlayer.x, item.y - localPlayer.y) < 2.4) {
      callbacks.onCommand(`take ${item.id}`);
      return;
    }

    clickTarget = {
      x: Math.max(1.2, Math.min(MAP_W - 1.2, tx)),
      y: Math.max(1.2, Math.min(MAP_H - 1.2, ty))
    };
  });

  function interactWithPhenomenon(phen) {
    if (!localPlayer || !catalog) return;
    const matchingLaw = Object.values(catalog.laws).find(
      (l) => l.experimentRoom === room.id && l.experimentTarget === phen.id
    );
    if (
      matchingLaw &&
      localPlayer.hypotheses.includes(matchingLaw.id) &&
      !localPlayer.laws.includes(matchingLaw.id) &&
      localPlayer.inventory.includes(matchingLaw.requiredCatalyst)
    ) {
      callbacks.onCommand(`experiment ${phen.id} with ${matchingLaw.requiredCatalyst}`);
    } else {
      callbacks.onCommand(`observe ${phen.id}`);
    }
  }

  function getNearestInteractable() {
    if (!localPlayer || !room) return null;
    let best = null;
    let bestDist = 2.2;

    for (const phen of room.phenomena || []) {
      const d = Math.hypot(phen.x - localPlayer.x, phen.y - localPlayer.y);
      if (d < bestDist) {
        bestDist = d;
        best = { kind: 'phenomenon', obj: phen };
      }
    }
    for (const item of room.items || []) {
      const d = Math.hypot(item.x - localPlayer.x, item.y - localPlayer.y);
      if (d < bestDist && !localPlayer.inventory.includes(item.id)) {
        bestDist = d;
        best = { kind: 'item', obj: item };
      }
    }
    return best;
  }

  function interactNearest() {
    const nearest = getNearestInteractable();
    if (!nearest) return;
    if (nearest.kind === 'phenomenon') {
      interactWithPhenomenon(nearest.obj);
    } else if (nearest.kind === 'item') {
      callbacks.onCommand(`take ${nearest.obj.id}`);
    }
  }

  function syncState(payload) {
    if (payload.catalog) catalog = payload.catalog;
    if (payload.player) {
      const prevRoom = localPlayer?.room;
      localPlayer = { ...payload.player };
      if (prevRoom !== localPlayer.room) {
        clickTarget = null;
        remotePlayers.clear();
      }
    }
    if (payload.room) {
      room = payload.room;
      const seen = new Set();
      for (const p of room.playersHere || []) {
        if (localPlayer && p.id === localPlayer.id) continue;
        seen.add(p.id);
        const existing = remotePlayers.get(p.id);
        if (existing) {
          existing.targetX = p.x;
          existing.targetY = p.y;
          existing.facing = p.facing || 'down';
          existing.name = p.name;
        } else {
          remotePlayers.set(p.id, { ...p, targetX: p.x, targetY: p.y });
        }
      }
      for (const id of remotePlayers.keys()) {
        if (!seen.has(id)) remotePlayers.delete(id);
      }
    }
  }

  function updateRemotePos({ id, x, y, facing }) {
    const rp = remotePlayers.get(id);
    if (rp) {
      rp.targetX = x;
      rp.targetY = y;
      rp.facing = facing || rp.facing;
    }
  }

  function updateAnomalyPos({ x, y, hp, maxHp }) {
    if (room?.anomaly) {
      room.anomaly.x = x;
      room.anomaly.y = y;
      room.anomaly.hp = hp;
      room.anomaly.maxHp = maxHp;
    }
  }

  function spawnSpellFx({ fromX, fromY, toX, toY, color, label }) {
    projectiles.push({ fromX, fromY, toX, toY, color: color || '#e2b866', progress: 0, label });
  }

  function drawScholar(x, y, name, isSelf, moving, robeColor = '#e2b866') {
    const px = x * TILE;
    const py = y * TILE;
    const bob = moving ? Math.sin(animTime * 14) * 2 : 0;

    // Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.fillRect(px - 8, py + 9, 16, 5);

    // Robe body
    ctx.fillStyle = isSelf ? '#2a4d69' : '#3a325c';
    ctx.fillRect(px - 7, py - 4 + bob, 14, 14);
    ctx.fillStyle = robeColor;
    ctx.fillRect(px - 2, py - 3 + bob, 4, 12);

    // Head & Wizard/Scholar hood
    ctx.fillStyle = '#f1d2b6';
    ctx.fillRect(px - 5, py - 12 + bob, 10, 8);
    ctx.fillStyle = isSelf ? '#1e354d' : '#2b2447';
    ctx.fillRect(px - 7, py - 15 + bob, 14, 5);
    ctx.fillRect(px - 4, py - 19 + bob, 8, 4);

    // Nameplate
    ctx.font = '600 10px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(10, 13, 18, 0.78)';
    const w = ctx.measureText(name).width + 8;
    ctx.fillRect(px - w / 2, py - 32 + bob, w, 13);
    ctx.fillStyle = isSelf ? '#e2b866' : '#56d4c8';
    ctx.fillText(name, px, py - 22 + bob);
  }

  function drawApparatus(phen) {
    const px = phen.x * TILE;
    const py = phen.y * TILE;
    const pulse = 0.6 + 0.4 * Math.sin(animTime * 3);

    // Pedestal
    ctx.fillStyle = '#252d3d';
    ctx.fillRect(px - 12, py - 10, 24, 22);
    ctx.fillStyle = '#364156';
    ctx.fillRect(px - 10, py - 12, 20, 6);

    // Glowing core
    ctx.fillStyle = `rgba(86, 212, 200, ${pulse})`;
    ctx.fillRect(px - 5, py - 17, 10, 10);
    ctx.fillStyle = '#e2b866';
    ctx.fillRect(px - 2, py - 14, 4, 4);

    // Label
    ctx.font = '500 9px "Inter", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#d4d8e2';
    ctx.fillText(phen.name, px, py + 22);
  }

  function drawTilemap() {
    ctx.fillStyle = room.floorTint || '#141a24';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Subtle stone floor grid
    ctx.strokeStyle = 'rgba(255,255,255,0.035)';
    ctx.lineWidth = 1;
    for (let x = 1; x < MAP_W - 1; x++) {
      for (let y = 1; y < MAP_H - 1; y++) {
        ctx.strokeRect(x * TILE, y * TILE, TILE, TILE);
      }
    }

    // Perimeter obsidian walls
    ctx.fillStyle = '#090c11';
    ctx.fillRect(0, 0, canvas.width, TILE);
    ctx.fillRect(0, (MAP_H - 1) * TILE, canvas.width, TILE);
    ctx.fillRect(0, 0, TILE, canvas.height);
    ctx.fillRect((MAP_W - 1) * TILE, 0, TILE, canvas.height);

    ctx.strokeStyle = 'rgba(226, 184, 102, 0.25)';
    ctx.strokeRect(TILE, TILE, (MAP_W - 2) * TILE, (MAP_H - 2) * TILE);

    // Portals
    for (const portal of room.portals || []) {
      const px = portal.x * TILE;
      const py = portal.y * TILE;
      const glow = 0.55 + 0.45 * Math.sin(animTime * 4);
      ctx.fillStyle = `rgba(86, 212, 200, ${glow * 0.35})`;
      ctx.beginPath();
      ctx.arc(px, py, 16, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#56d4c8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(px, py, 11, 0, Math.PI * 2);
      ctx.stroke();

      ctx.font = '600 9px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#56d4c8';
      ctx.fillText(portal.label, px, py + 22);
    }
  }

  let lastFrame = performance.now();
  function tick(now) {
    const dt = Math.min(0.05, (now - lastFrame) / 1000);
    lastFrame = now;
    animTime += dt;

    if (localPlayer && room) {
      let dx = 0;
      let dy = 0;
      if (keys.has('w') || keys.has('arrowup')) dy -= 1;
      if (keys.has('s') || keys.has('arrowdown')) dy += 1;
      if (keys.has('a') || keys.has('arrowleft')) dx -= 1;
      if (keys.has('d') || keys.has('arrowright')) dx += 1;

      let moving = false;
      const speed = 5.6; // tiles per second

      if (dx !== 0 || dy !== 0) {
        const len = Math.hypot(dx, dy);
        dx /= len;
        dy /= len;
        moving = true;
      } else if (clickTarget) {
        const tx = clickTarget.x - localPlayer.x;
        const ty = clickTarget.y - localPlayer.y;
        const dist = Math.hypot(tx, ty);
        if (dist > 0.15) {
          dx = tx / dist;
          dy = ty / dist;
          moving = true;
        } else {
          clickTarget = null;
        }
      }

      if (moving) {
        localPlayer.x = Math.max(1.2, Math.min(MAP_W - 1.2, localPlayer.x + dx * speed * dt));
        localPlayer.y = Math.max(1.2, Math.min(MAP_H - 1.2, localPlayer.y + dy * speed * dt));
        if (Math.abs(dx) > Math.abs(dy)) localPlayer.facing = dx > 0 ? 'right' : 'left';
        else localPlayer.facing = dy > 0 ? 'down' : 'up';

        if (now - lastSyncSent > 80) {
          lastSyncSent = now;
          callbacks.onMovePos(Number(localPlayer.x.toFixed(2)), Number(localPlayer.y.toFixed(2)), localPlayer.facing);
        }
      }

      // Smoothly interpolate remote players
      for (const rp of remotePlayers.values()) {
        rp.x += (rp.targetX - rp.x) * 0.25;
        rp.y += (rp.targetY - rp.y) * 0.25;
      }

      // Render world
      drawTilemap();

      // Items
      for (const item of room.items || []) {
        if (localPlayer.inventory.includes(item.id)) continue;
        const ix = item.x * TILE;
        const iy = item.y * TILE + Math.sin(animTime * 4) * 2;
        ctx.fillStyle = item.color || '#e2b866';
        ctx.fillRect(ix - 5, iy - 5, 10, 10);
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1;
        ctx.strokeRect(ix - 5, iy - 5, 10, 10);
      }

      // Apparatus
      for (const phen of room.phenomena || []) {
        drawApparatus(phen);
      }

      // Anomaly
      if (room.anomaly?.active) {
        const ax = room.anomaly.x * TILE;
        const ay = room.anomaly.y * TILE + Math.sin(animTime * 5) * 3;
        const aColor = room.anomaly.color || '#e56b6f';
        ctx.fillStyle = aColor;
        ctx.beginPath();
        ctx.arc(ax, ay, 11, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // HP Bar
        const pct = Math.max(0, room.anomaly.hp / room.anomaly.maxHp);
        ctx.fillStyle = 'rgba(0,0,0,0.7)';
        ctx.fillRect(ax - 18, ay - 22, 36, 5);
        ctx.fillStyle = '#e56b6f';
        ctx.fillRect(ax - 17, ay - 21, 34 * pct, 3);

        ctx.font = '600 9px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#f8d7da';
        ctx.fillText(room.anomaly.name, ax, ay - 26);
      }

      // Remote scholars
      for (const rp of remotePlayers.values()) {
        drawScholar(rp.x, rp.y, rp.name, false, Math.hypot(rp.targetX - rp.x, rp.targetY - rp.y) > 0.05, '#56d4c8');
      }

      // Local scholar
      drawScholar(localPlayer.x, localPlayer.y, localPlayer.name, true, moving, '#e2b866');

      // [E] Interact prompt
      const nearest = getNearestInteractable();
      if (nearest) {
        const ox = nearest.obj.x * TILE;
        const oy = nearest.obj.y * TILE - 26;
        ctx.fillStyle = 'rgba(226, 184, 102, 0.92)';
        ctx.fillRect(ox - 24, oy - 11, 48, 15);
        ctx.font = '700 9px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#0a0d12';
        ctx.fillText('[E] Use', ox, oy);
      }

      // Projectiles
      for (let i = projectiles.length - 1; i >= 0; i--) {
        const p = projectiles[i];
        p.progress += dt * 4.5;
        if (p.progress >= 1) {
          if (p.label) {
            floatingTexts.push({ x: p.toX, y: p.toY - 0.5, text: p.label, color: p.color, life: 1.0 });
          }
          projectiles.splice(i, 1);
          continue;
        }
        const cx = (p.fromX + (p.toX - p.fromX) * p.progress) * TILE;
        const cy = (p.fromY + (p.toY - p.fromY) * p.progress) * TILE;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(cx, cy, 6, 0, Math.PI * 2);
        ctx.fill();
      }

      // Floating texts
      for (let i = floatingTexts.length - 1; i >= 0; i--) {
        const ft = floatingTexts[i];
        ft.life -= dt * 1.1;
        ft.y -= dt * 0.8;
        if (ft.life <= 0) {
          floatingTexts.splice(i, 1);
          continue;
        }
        ctx.font = '700 12px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = ft.color;
        ctx.fillText(ft.text, ft.x * TILE, ft.y * TILE);
      }
    }

    requestAnimationFrame(tick);
  }

  requestAnimationFrame(tick);

  return { syncState, updateRemotePos, updateAnomalyPos, spawnSpellFx };
}
