import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { WebSocketServer } from 'ws';
import { ROOMS, LAWS, SPELLS, ITEMS, MAP_WIDTH, MAP_HEIGHT } from './world.js';
import { loadState, saveState } from './persistence.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = path.resolve(__dirname, '..', 'public');
const PORT = Number(process.env.PORT || 3000);

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon'
};

const state = loadState();
const clients = new Map(); // ws -> { playerId }

// Live anomaly state per room
const roomAnomalies = {};
for (const [roomId, room] of Object.entries(ROOMS)) {
  if (room.anomaly) {
    roomAnomalies[roomId] = {
      ...room.anomaly,
      spawnX: room.anomaly.x,
      spawnY: room.anomaly.y,
      hp: room.anomaly.maxHp,
      respawnAt: 0,
      contributors: new Set()
    };
  }
}

function getRank(xp) {
  if (xp >= 500) return 'Arch-Theorist';
  if (xp >= 320) return 'Senior Fellow';
  if (xp >= 180) return 'Experimentalist';
  if (xp >= 80) return 'Apprentice Observer';
  return 'Initiate Scholar';
}

function createDefaultPlayer(name) {
  return {
    id: name.toLowerCase(),
    name,
    room: 'atrium',
    x: ROOMS.atrium.spawn.x,
    y: ROOMS.atrium.spawn.y,
    facing: 'down',
    hp: 100,
    maxHp: 100,
    mana: 60,
    maxMana: 60,
    shield: 0,
    xp: 0,
    shards: 0,
    inventory: ['aether_vial'],
    observations: [],
    hypotheses: [],
    laws: [],
    spells: []
  };
}

function ensurePlayerCoords(p) {
  if (typeof p.x !== 'number' || typeof p.y !== 'number') {
    const r = ROOMS[p.room] || ROOMS.atrium;
    p.x = r.spawn.x;
    p.y = r.spawn.y;
    p.facing = 'down';
  }
  return p;
}

function getOnlinePlayers() {
  const list = [];
  for (const [, meta] of clients.entries()) {
    const p = state.players[meta.playerId];
    if (p) {
      ensurePlayerCoords(p);
      list.push({
        id: p.id,
        name: p.name,
        room: p.room,
        x: p.x,
        y: p.y,
        facing: p.facing || 'down',
        hp: p.hp,
        maxHp: p.maxHp,
        rank: getRank(p.xp),
        lawsCount: p.laws.length
      });
    }
  }
  return list;
}

function getRoomPayload(roomId) {
  const room = ROOMS[roomId];
  const anomalyState = roomAnomalies[roomId];
  const now = Date.now();
  let anomaly = null;
  if (anomalyState) {
    if (anomalyState.hp <= 0 && anomalyState.respawnAt && now >= anomalyState.respawnAt) {
      anomalyState.hp = anomalyState.maxHp;
      anomalyState.x = anomalyState.spawnX;
      anomalyState.y = anomalyState.spawnY;
      anomalyState.respawnAt = 0;
      anomalyState.contributors.clear();
    }
    anomaly = {
      id: anomalyState.id,
      name: anomalyState.name,
      x: anomalyState.x,
      y: anomalyState.y,
      color: anomalyState.color,
      hp: anomalyState.hp,
      maxHp: anomalyState.maxHp,
      weakness: anomalyState.weakness,
      description: anomalyState.description,
      active: anomalyState.hp > 0
    };
  }

  const playersHere = getOnlinePlayers().filter((p) => p.room === roomId);
  return {
    id: room.id,
    name: room.name,
    coords: room.coords,
    discipline: room.discipline,
    floorTint: room.floorTint,
    description: room.description,
    exits: room.exits,
    portals: room.portals,
    phenomena: Object.values(room.phenomena),
    items: room.items.map((it) => ({ ...ITEMS[it.id], x: it.x, y: it.y })).filter((x) => x.id),
    anomaly,
    playersHere
  };
}

function send(ws, payload) {
  if (ws.readyState === 1) {
    ws.send(JSON.stringify(payload));
  }
}

function broadcastAll(payload, excludeWs = null) {
  for (const [ws] of clients.entries()) {
    if (ws !== excludeWs) {
      send(ws, payload);
    }
  }
}

function broadcastRoom(roomId, payload, excludeWs = null) {
  for (const [ws, meta] of clients.entries()) {
    const p = state.players[meta.playerId];
    if (p && p.room === roomId && ws !== excludeWs) {
      send(ws, payload);
    }
  }
}

function sendSync(ws, player) {
  ensurePlayerCoords(player);
  send(ws, {
    type: 'sync',
    player: { ...player, rank: getRank(player.xp) },
    room: getRoomPayload(player.room),
    onlinePlayers: getOnlinePlayers(),
    discoveries: state.discoveries.slice(-12)
  });
}

function logToPlayer(ws, kind, text) {
  send(ws, { type: 'log', kind, text, ts: Date.now() });
}

function normalizeToken(str) {
  return (str || '').trim().toLowerCase().replace(/\s+/g, '_');
}

function findMatchingKey(collection, query) {
  if (!query) return null;
  const q = normalizeToken(query);
  if (collection[q]) return q;
  for (const [key, val] of Object.entries(collection)) {
    const nameNorm = normalizeToken(val.name || '');
    if (key.includes(q) || nameNorm.includes(q)) return key;
  }
  return null;
}

function castSpell(ws, player, spellKey, targetX = null, targetY = null) {
  const spell = SPELLS[spellKey];
  if (!spell) return;
  if (player.mana < spell.manaCost) {
    logToPlayer(ws, 'error', `Not enough Mana (${player.mana}/${spell.manaCost}). Rest in the Atrium or use an Aether Vial.`);
    return;
  }
  player.mana -= spell.manaCost;

  if (spell.heal) {
    player.hp = Math.min(player.maxHp, player.hp + spell.heal);
    saveState(state);
    broadcastRoom(player.room, {
      type: 'spell_fx',
      casterId: player.id,
      spellId: spell.id,
      color: spell.color,
      fromX: player.x,
      fromY: player.y,
      toX: player.x,
      toY: player.y,
      label: `+${spell.heal} VIT`
    });
    logToPlayer(ws, 'spell', `You cast ${spell.name}, restoring ${spell.heal} Vitality.`);
    sendSync(ws, player);
    return;
  }
  if (spell.shield) {
    player.shield = Math.min(50, player.shield + spell.shield);
    saveState(state);
    broadcastRoom(player.room, {
      type: 'spell_fx',
      casterId: player.id,
      spellId: spell.id,
      color: spell.color,
      fromX: player.x,
      fromY: player.y,
      toX: player.x,
      toY: player.y,
      label: `+${spell.shield} SHLD`
    });
    logToPlayer(ws, 'spell', `You cast ${spell.name}, raising a ${player.shield}-point protective field.`);
    sendSync(ws, player);
    return;
  }

  const anomalyState = roomAnomalies[player.room];
  const tx = targetX ?? (anomalyState ? anomalyState.x : player.x + 2);
  const ty = targetY ?? (anomalyState ? anomalyState.y : player.y);

  if (!anomalyState || anomalyState.hp <= 0) {
    saveState(state);
    broadcastRoom(player.room, {
      type: 'spell_fx',
      casterId: player.id,
      spellId: spell.id,
      color: spell.color,
      fromX: player.x,
      fromY: player.y,
      toX: tx,
      toY: ty
    });
    logToPlayer(ws, 'spell', `You cast ${spell.name} into the ambient aether.`);
    sendSync(ws, player);
    return;
  }

  const isWeakness = anomalyState.weakness === spell.discipline;
  const dmg = isWeakness ? Math.round(spell.power * 1.5) : spell.power;
  anomalyState.hp = Math.max(0, anomalyState.hp - dmg);
  anomalyState.contributors.add(player.id);

  broadcastRoom(player.room, {
    type: 'spell_fx',
    casterId: player.id,
    spellId: spell.id,
    color: spell.color,
    fromX: player.x,
    fromY: player.y,
    toX: anomalyState.x,
    toY: anomalyState.y,
    label: `-${dmg}${isWeakness ? '!' : ''}`
  });

  let msg = `You cast ${spell.name} on ${anomalyState.name} for ${dmg} resonance${isWeakness ? ' (Resonant Weakness!)' : ''}!`;
  if (anomalyState.hp <= 0) {
    anomalyState.respawnAt = Date.now() + 45000;
    for (const contributorId of anomalyState.contributors) {
      const p = state.players[contributorId];
      if (p) {
        p.xp += 35;
        p.shards += 15;
      }
    }
    msg += ` ${anomalyState.name} is stabilized! (+35 XP, +15 Shards)`;
    broadcastRoom(
      player.room,
      {
        type: 'log',
        kind: 'success',
        text: `${player.name} stabilized ${anomalyState.name}! Contributing scholars gain +35 XP & +15 Shards.`,
        ts: Date.now()
      },
      ws
    );
  } else {
    const rawCounter = 12;
    const absorbed = Math.min(player.shield, rawCounter);
    player.shield -= absorbed;
    const hpLoss = rawCounter - absorbed;
    player.hp = Math.max(10, player.hp - hpLoss);
    msg += ` (${anomalyState.name} HP: ${anomalyState.hp}/${anomalyState.maxHp})`;
  }

  saveState(state);
  logToPlayer(ws, 'spell', msg);
  sendSync(ws, player);
  broadcastRoom(player.room, { type: 'room_update', room: getRoomPayload(player.room) }, ws);
}

function handleCommand(ws, player, raw) {
  const trimmed = (raw || '').trim();
  if (!trimmed) return;

  const parts = trimmed.split(/\s+/);
  const cmd = parts[0].toLowerCase();
  const rest = parts.slice(1).join(' ').trim();
  const room = ROOMS[player.room];

  const dirAliases = {
    n: 'north', s: 'south', e: 'east', w: 'west',
    north: 'north', south: 'south', east: 'east', west: 'west'
  };

  if (dirAliases[cmd]) {
    return movePlayer(ws, player, dirAliases[cmd]);
  }

  switch (cmd) {
    case 'help':
      logToPlayer(
        ws,
        'system',
        'Controls: WASD/Arrows or Click to move | E to interact | 1-8 to cast spells. Commands: look | n/s/e/w | observe <target> | hypothesize <law> | experiment <target> with <item> | cast <spell> | take <item> | use <item> | rest | say <msg> | shout <msg> | who'
      );
      break;

    case 'look':
    case 'l': {
      const rp = getRoomPayload(player.room);
      logToPlayer(ws, 'room', `[${rp.name}] — ${rp.description}`);
      sendSync(ws, player);
      break;
    }

    case 'move':
    case 'go': {
      const dir = dirAliases[rest.toLowerCase()];
      if (!dir) {
        logToPlayer(ws, 'error', 'Specify a direction: north, south, east, or west.');
        return;
      }
      movePlayer(ws, player, dir);
      break;
    }

    case 'observe':
    case 'inspect': {
      if (!rest) {
        logToPlayer(ws, 'error', 'Observe what?');
        return;
      }
      const phenKey = findMatchingKey(room.phenomena, rest);
      if (!phenKey) {
        logToPlayer(ws, 'error', `No phenomenon matching "${rest}" is present here.`);
        return;
      }
      const phen = room.phenomena[phenKey];
      const isNew = !player.observations.includes(phen.id);
      if (isNew) {
        player.observations.push(phen.id);
        player.xp += 15;
        saveState(state);
      }
      logToPlayer(
        ws,
        'observation',
        `${phen.name}: ${phen.observationText} [Measurement: ${phen.measurement}]${isNew ? ' (+15 XP, recorded in Lab Notebook)' : ''}`
      );
      sendSync(ws, player);
      break;
    }

    case 'hypothesize':
    case 'hyp': {
      if (!rest) {
        logToPlayer(ws, 'error', 'Specify a law to hypothesize.');
        return;
      }
      const lawKey = findMatchingKey(LAWS, rest);
      if (!lawKey) {
        logToPlayer(ws, 'error', `Unknown theorem "${rest}".`);
        return;
      }
      const law = LAWS[lawKey];
      if (player.laws.includes(law.id)) {
        logToPlayer(ws, 'info', `You have already proven "${law.name}".`);
        return;
      }
      const missing = law.requiredObservations.filter((obsId) => !player.observations.includes(obsId));
      if (missing.length > 0) {
        logToPlayer(
          ws,
          'error',
          `Insufficient empirical data for "${law.name}". Still need to observe: ${missing.join(', ')}.`
        );
        return;
      }
      if (!player.hypotheses.includes(law.id)) {
        player.hypotheses.push(law.id);
        player.xp += 20;
        saveState(state);
      }
      logToPlayer(
        ws,
        'success',
        `Hypothesis formulated: "${law.name}". Test it at ${ROOMS[law.experimentRoom].name} using: experiment ${law.experimentTarget} with ${law.requiredCatalyst}`
      );
      sendSync(ws, player);
      break;
    }

    case 'experiment': {
      if (!rest) {
        logToPlayer(ws, 'error', 'Usage: experiment <phenomenon> [with <catalyst>]');
        return;
      }
      const [targetPart, catalystPart] = rest.split(/\s+with\s+/i);
      const phenKey = findMatchingKey(room.phenomena, targetPart);
      if (!phenKey) {
        logToPlayer(ws, 'error', `No phenomenon matching "${targetPart}" is in this room.`);
        return;
      }

      const law = Object.values(LAWS).find(
        (l) => l.experimentRoom === player.room && l.experimentTarget === phenKey
      );
      if (!law) {
        logToPlayer(ws, 'info', `You run a baseline probe on ${room.phenomena[phenKey].name}, but no formal theorem targets this apparatus.`);
        return;
      }
      if (player.laws.includes(law.id)) {
        logToPlayer(ws, 'info', `You have already verified ${law.name} here.`);
        return;
      }
      if (!player.hypotheses.includes(law.id)) {
        logToPlayer(
          ws,
          'error',
          `Observe the wing's phenomena and run "hypothesize ${law.id}" before conducting the verification experiment.`
        );
        return;
      }
      const itemKey = catalystPart ? findMatchingKey(ITEMS, catalystPart) : null;
      if (!itemKey || !player.inventory.includes(itemKey)) {
        logToPlayer(
          ws,
          'error',
          `This experiment requires a catalyst from your inventory (expected: ${ITEMS[law.requiredCatalyst].name}).`
        );
        return;
      }
      if (itemKey !== law.requiredCatalyst) {
        logToPlayer(
          ws,
          'error',
          `${ITEMS[itemKey].name} produces no significant reaction with ${room.phenomena[phenKey].name}.`
        );
        return;
      }

      player.laws.push(law.id);
      for (const spellId of law.unlocksSpells) {
        if (!player.spells.includes(spellId)) {
          player.spells.push(spellId);
        }
      }
      player.xp += law.xpReward;
      player.shards += 25;

      const discovery = {
        scholar: player.name,
        lawName: law.name,
        discipline: law.discipline,
        ts: Date.now()
      };
      state.discoveries.push(discovery);
      if (state.discoveries.length > 30) state.discoveries.shift();
      saveState(state);

      const unlockedNames = law.unlocksSpells.map((id) => SPELLS[id].name).join(', ');
      logToPlayer(
        ws,
        'discovery',
        `EXPERIMENT VERIFIED! You comprehended "${law.name}" (+${law.xpReward} XP, +25 Shards). Unlocked spells: ${unlockedNames}.`
      );
      broadcastAll(
        {
          type: 'log',
          kind: 'discovery',
          text: `[World Discovery] ${player.name} experimentally verified "${law.name}" (${law.discipline})!`,
          ts: Date.now()
        },
        ws
      );
      sendSync(ws, player);
      broadcastRoom(player.room, { type: 'room_update', room: getRoomPayload(player.room) });
      break;
    }

    case 'take':
    case 'get': {
      if (!rest) {
        logToPlayer(ws, 'error', 'Take what?');
        return;
      }
      const roomItemsObj = Object.fromEntries(room.items.map((it) => [it.id, ITEMS[it.id]]));
      const itemKey = findMatchingKey(roomItemsObj, rest);
      if (!itemKey) {
        logToPlayer(ws, 'error', `There is no "${rest}" to collect here.`);
        return;
      }
      if (!player.inventory.includes(itemKey)) {
        player.inventory.push(itemKey);
        saveState(state);
        logToPlayer(ws, 'success', `Collected ${ITEMS[itemKey].name} into your satchel.`);
      } else {
        logToPlayer(ws, 'info', `You already carry a ${ITEMS[itemKey].name}.`);
      }
      sendSync(ws, player);
      break;
    }

    case 'use': {
      if (!rest) {
        logToPlayer(ws, 'error', 'Use which item?');
        return;
      }
      const invObj = Object.fromEntries(player.inventory.map((id) => [id, ITEMS[id]]));
      const itemKey = findMatchingKey(invObj, rest);
      if (!itemKey) {
        logToPlayer(ws, 'error', `You don't have "${rest}" in your inventory.`);
        return;
      }
      const item = ITEMS[itemKey];
      if (!item.consumable) {
        logToPlayer(ws, 'info', `${item.name} is an experimental catalyst—use it with "experiment <target> with ${item.id}".`);
        return;
      }
      if (item.manaRestore) {
        player.mana = Math.min(player.maxMana, player.mana + item.manaRestore);
        logToPlayer(ws, 'success', `You imbibe ${item.name}, restoring ${item.manaRestore} Mana.`);
      }
      saveState(state);
      sendSync(ws, player);
      break;
    }

    case 'rest': {
      if (player.room !== 'atrium' && player.room !== 'observatory') {
        logToPlayer(ws, 'error', 'You can only safely rest in the Grand Atrium or Upper Observatory.');
        return;
      }
      player.hp = player.maxHp;
      player.mana = player.maxMana;
      saveState(state);
      logToPlayer(ws, 'success', 'You calibrate your vitals and replenish full Vitality and Mana.');
      sendSync(ws, player);
      break;
    }

    case 'cast': {
      if (!rest) {
        logToPlayer(ws, 'error', 'Usage: cast <spell> [on <target>]');
        return;
      }
      const [spellPart] = rest.split(/\s+on\s+/i);
      const learnedObj = Object.fromEntries(player.spells.map((id) => [id, SPELLS[id]]));
      const spellKey = findMatchingKey(learnedObj, spellPart);
      if (!spellKey) {
        logToPlayer(ws, 'error', `You haven't comprehended a spell matching "${spellPart}".`);
        return;
      }
      castSpell(ws, player, spellKey);
      break;
    }

    case 'say':
      if (!rest) return;
      broadcastRoom(player.room, {
        type: 'chat',
        channel: 'room',
        sender: player.name,
        text: rest,
        ts: Date.now()
      });
      break;

    case 'shout':
    case 'global':
      if (!rest) return;
      broadcastAll({
        type: 'chat',
        channel: 'global',
        sender: player.name,
        text: rest,
        ts: Date.now()
      });
      break;

    case 'who': {
      const online = getOnlinePlayers()
        .map((p) => `${p.name} (${p.rank}, ${ROOMS[p.room].name})`)
        .join(' | ');
      logToPlayer(ws, 'system', `Online Scholars: ${online}`);
      break;
    }

    default:
      logToPlayer(ws, 'error', `Unknown command "${cmd}". Type "help" for available commands.`);
  }
}

function movePlayer(ws, player, dir, customSpawn = null) {
  const currentRoom = ROOMS[player.room];
  const nextRoomId = currentRoom.exits[dir];
  if (!nextRoomId) {
    logToPlayer(ws, 'error', `There is no passage to the ${dir}.`);
    return;
  }
  const nextRoom = ROOMS[nextRoomId];
  if (nextRoom.requiresLawsCount && player.laws.length < nextRoom.requiresLawsCount) {
    logToPlayer(
      ws,
      'error',
      `The ${nextRoom.name} seal requires comprehending at least ${nextRoom.requiresLawsCount} scientific laws (you have ${player.laws.length}).`
    );
    return;
  }

  const oldRoomId = player.room;
  player.room = nextRoomId;
  player.x = customSpawn?.x ?? nextRoom.spawn.x;
  player.y = customSpawn?.y ?? nextRoom.spawn.y;
  saveState(state);

  broadcastRoom(
    oldRoomId,
    { type: 'log', kind: 'presence', text: `${player.name} departs toward ${nextRoom.name}.`, ts: Date.now() },
    ws
  );
  broadcastRoom(
    nextRoomId,
    { type: 'log', kind: 'presence', text: `${player.name} arrives from ${currentRoom.name}.`, ts: Date.now() },
    ws
  );
  broadcastRoom(oldRoomId, { type: 'room_update', room: getRoomPayload(oldRoomId) }, ws);
  broadcastRoom(nextRoomId, { type: 'room_update', room: getRoomPayload(nextRoomId) }, ws);

  logToPlayer(ws, 'room', `Entered [${nextRoom.name}] — ${nextRoom.description}`);
  sendSync(ws, player);
}

const server = http.createServer((req, res) => {
  const urlPath = (req.url || '/').split('?')[0];
  if (urlPath === '/health') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ status: 'ok', online: clients.size }));
    return;
  }

  const filePath = path.join(PUBLIC_DIR, urlPath === '/' ? 'index.html' : urlPath);
  if (!filePath.startsWith(PUBLIC_DIR)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  fs.readFile(filePath, (err, content) => {
    if (err) {
      res.writeHead(404);
      res.end('Not found');
      return;
    }
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
    res.end(content);
  });
});

const wss = new WebSocketServer({ server });

wss.on('connection', (ws) => {
  ws.on('message', (raw) => {
    let msg;
    try {
      msg = JSON.parse(raw.toString());
    } catch {
      return;
    }

    if (msg.type === 'join') {
      const cleanName = String(msg.name || 'Scholar')
        .replace(/[^a-zA-Z0-9_-]/g, '')
        .slice(0, 18) || 'Scholar';
      const id = cleanName.toLowerCase();
      if (!state.players[id]) {
        state.players[id] = createDefaultPlayer(cleanName);
        saveState(state);
      }
      const player = ensurePlayerCoords(state.players[id]);
      clients.set(ws, { playerId: id });

      send(ws, {
        type: 'welcome',
        player: { ...player, rank: getRank(player.xp) },
        room: getRoomPayload(player.room),
        onlinePlayers: getOnlinePlayers(),
        discoveries: state.discoveries.slice(-12),
        catalog: {
          mapSize: { width: MAP_WIDTH, height: MAP_HEIGHT },
          rooms: Object.fromEntries(
            Object.entries(ROOMS).map(([k, r]) => [
              k,
              { id: r.id, name: r.name, coords: r.coords, exits: r.exits, discipline: r.discipline, requiresLawsCount: r.requiresLawsCount || 0 }
            ])
          ),
          laws: LAWS,
          spells: SPELLS,
          items: ITEMS
        }
      });

      broadcastRoom(
        player.room,
        { type: 'log', kind: 'presence', text: `${player.name} joins the observatory.`, ts: Date.now() },
        ws
      );
      broadcastRoom(player.room, { type: 'room_update', room: getRoomPayload(player.room) }, ws);
      broadcastAll({ type: 'online_update', onlinePlayers: getOnlinePlayers() }, ws);
      return;
    }

    const meta = clients.get(ws);
    if (!meta) return;
    const player = state.players[meta.playerId];
    if (!player) return;

    if (msg.type === 'move_pos') {
      const nx = Math.max(1, Math.min(MAP_WIDTH - 2, Number(msg.x)));
      const ny = Math.max(1, Math.min(MAP_HEIGHT - 2, Number(msg.y)));
      if (!Number.isFinite(nx) || !Number.isFinite(ny)) return;
      player.x = nx;
      player.y = ny;
      player.facing = msg.facing || player.facing || 'down';

      // Check portal trigger
      const room = ROOMS[player.room];
      const portal = room.portals.find((p) => Math.hypot(p.x - nx, p.y - ny) < 0.85);
      if (portal) {
        return movePlayer(ws, player, portal.dir, { x: portal.spawnX, y: portal.spawnY });
      }

      broadcastRoom(
        player.room,
        { type: 'player_pos', id: player.id, x: player.x, y: player.y, facing: player.facing },
        ws
      );
    } else if (msg.type === 'cast_pos') {
      if (player.spells.includes(msg.spellId)) {
        castSpell(ws, player, msg.spellId, msg.targetX, msg.targetY);
      }
    } else if (msg.type === 'command') {
      handleCommand(ws, player, msg.raw);
    } else if (msg.type === 'chat') {
      const text = String(msg.text || '').trim().slice(0, 280);
      if (!text) return;
      if (msg.channel === 'room') {
        broadcastRoom(player.room, { type: 'chat', channel: 'room', sender: player.name, text, ts: Date.now() });
      } else {
        broadcastAll({ type: 'chat', channel: 'global', sender: player.name, text, ts: Date.now() });
      }
    }
  });

  ws.on('close', () => {
    const meta = clients.get(ws);
    if (meta) {
      const player = state.players[meta.playerId];
      clients.delete(ws);
      if (player) {
        broadcastRoom(player.room, {
          type: 'log',
          kind: 'presence',
          text: `${player.name} disconnected.`,
          ts: Date.now()
        });
        broadcastRoom(player.room, { type: 'room_update', room: getRoomPayload(player.room) });
      }
      broadcastAll({ type: 'online_update', onlinePlayers: getOnlinePlayers() });
    }
  });
});

// Passive mana regeneration & gentle anomaly roaming
setInterval(() => {
  let changed = false;
  for (const [ws, meta] of clients.entries()) {
    const p = state.players[meta.playerId];
    if (p && p.mana < p.maxMana) {
      p.mana = Math.min(p.maxMana, p.mana + 2);
      changed = true;
      sendSync(ws, p);
    }
  }
  if (changed) saveState(state);
}, 10000);

setInterval(() => {
  for (const [roomId, anom] of Object.entries(roomAnomalies)) {
    if (anom.hp > 0 && Math.random() < 0.65) {
      const dx = (Math.random() - 0.5) * 1.4;
      const dy = (Math.random() - 0.5) * 1.4;
      anom.x = Math.max(3, Math.min(MAP_WIDTH - 4, Number((anom.x + dx).toFixed(2))));
      anom.y = Math.max(3, Math.min(MAP_HEIGHT - 4, Number((anom.y + dy).toFixed(2))));
      broadcastRoom(roomId, { type: 'anomaly_pos', x: anom.x, y: anom.y, hp: anom.hp, maxHp: anom.maxHp });
    }
  }
}, 900);

server.listen(PORT, () => {
  console.log(`Axiom of Aether server running on http://localhost:${PORT}`);
});
