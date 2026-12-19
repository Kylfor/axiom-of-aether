import { createUI } from './ui.js';
import { createLocalEngine } from './worldData.js';

const loginOverlay = document.getElementById('login-overlay');
const loginForm = document.getElementById('login-form');
const nameInput = document.getElementById('login-name');
const serverInput = document.getElementById('login-server');
const connBadge = document.getElementById('conn-badge');

const params = new URLSearchParams(window.location.search);
const savedName = localStorage.getItem('axiom_scholar_name') || '';
const defaultWs =
  params.get('server') ||
  localStorage.getItem('axiom_ws_url') ||
  (location.hostname === 'localhost' || location.hostname === '127.0.0.1'
    ? `${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}`
    : '');

if (savedName) nameInput.value = savedName;
if (defaultWs) serverInput.value = defaultWs;

let transport = null; // { sendCommand, sendChat, close }
let ui = null;

function handleIncoming(msg) {
  if (!ui) return;
  if (msg.type === 'welcome') {
    ui.updateState(msg);
    ui.appendLog('room', `[${msg.room.name}] — ${msg.room.description}`);
    ui.appendLog('system', 'Tip: Observe phenomena, formulate a hypothesis, and verify it with an experiment to unlock magic.');
  } else if (msg.type === 'sync') {
    ui.updateState(msg);
  } else if (msg.type === 'room_update') {
    ui.updateState({ room: msg.room });
  } else if (msg.type === 'online_update') {
    ui.updateState({ onlinePlayers: msg.onlinePlayers });
  } else if (msg.type === 'log') {
    ui.appendLog(msg.kind, msg.text);
  } else if (msg.type === 'chat') {
    ui.appendChat(msg);
  }
}

function startLocalFallback(scholarName, reason) {
  ui.setConnectionStatus('local', 'Local Observatory');
  ui.appendLog('system', reason);
  const engine = createLocalEngine(scholarName, handleIncoming);
  transport = {
    sendCommand: (raw) => engine.command(raw),
    sendChat: (channel, text) => engine.chat(channel, text),
    close: () => {}
  };
  engine.start();
}

function connect(scholarName, wsUrl) {
  if (transport) transport.close();

  if (!wsUrl) {
    startLocalFallback(
      scholarName,
      'Running in Local Observatory Mode (browser persistence). Connect a WebSocket server anytime via the status pill.'
    );
    return;
  }

  ui.setConnectionStatus('connecting', 'Connecting…');
  let settled = false;
  let ws;
  try {
    ws = new WebSocket(wsUrl);
  } catch {
    startLocalFallback(scholarName, 'Invalid WebSocket URL; switched to Local Observatory Mode.');
    return;
  }

  const timeout = setTimeout(() => {
    if (!settled) {
      settled = true;
      try { ws.close(); } catch {}
      startLocalFallback(
        scholarName,
        `Could not reach ${wsUrl}. Switched to Local Observatory Mode so you can play immediately.`
      );
    }
  }, 2000);

  ws.addEventListener('open', () => {
    settled = true;
    clearTimeout(timeout);
    ui.setConnectionStatus('live', 'Live Multiplayer');
    ws.send(JSON.stringify({ type: 'join', name: scholarName }));
    transport = {
      sendCommand: (raw) => ws.send(JSON.stringify({ type: 'command', raw })),
      sendChat: (channel, text) => ws.send(JSON.stringify({ type: 'chat', channel, text })),
      close: () => ws.close()
    };
  });

  ws.addEventListener('message', (ev) => {
    try {
      handleIncoming(JSON.parse(ev.data));
    } catch {
      // ignore malformed frames
    }
  });

  ws.addEventListener('close', () => {
    if (settled) {
      ui.setConnectionStatus('offline', 'Disconnected');
      ui.appendLog('error', 'Connection to multiplayer server closed.');
    }
  });
}

ui = createUI({
  sendCommand: (raw) => transport?.sendCommand(raw),
  sendChat: (channel, text) => transport?.sendChat(channel, text)
});

loginForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const scholarName = nameInput.value.trim() || 'Scholar';
  const wsUrl = serverInput.value.trim();
  localStorage.setItem('axiom_scholar_name', scholarName);
  if (wsUrl) localStorage.setItem('axiom_ws_url', wsUrl);
  else localStorage.removeItem('axiom_ws_url');

  loginOverlay.classList.add('hidden');
  document.getElementById('cmd-input').focus();
  connect(scholarName, wsUrl);
});

connBadge.addEventListener('click', () => {
  loginOverlay.classList.remove('hidden');
});
