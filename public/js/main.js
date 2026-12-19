import { createUI } from './ui.js';
import { createLocalEngine } from './worldData.js';
import { createCanvasWorld } from './canvasWorld.js';
import { ICONS } from './icons.js';

const loginOverlay = document.getElementById('login-overlay');
const loginForm = document.getElementById('login-form');
const nameInput = document.getElementById('login-name');
const serverInput = document.getElementById('login-server');
const connBadge = document.getElementById('conn-badge');
const musicToggle = document.getElementById('music-toggle');
const musicVolume = document.getElementById('music-volume');

const YT_VIDEO_ID = 'eayImZxG-mk';
let ytPlayer = null;
let ytReady = false;
let musicPlaying = false;
let wantMusicAutoplay = localStorage.getItem('axiom_music_muted') !== '1';
const savedVol = Number(localStorage.getItem('axiom_music_vol') ?? 35);
musicVolume.value = String(Number.isFinite(savedVol) ? savedVol : 35);

function updateMusicButton() {
  musicToggle.classList.toggle('music-active', musicPlaying);
  musicToggle.innerHTML = `<span class="icon-inline">${musicPlaying ? ICONS.music : ICONS.musicOff}</span><span>${musicPlaying ? 'Music: On' : 'Music: Off'}</span>`;
}
updateMusicButton();

function initYouTubeAudio() {
  const tag = document.createElement('script');
  tag.src = 'https://www.youtube.com/iframe_api';
  document.head.appendChild(tag);

  window.onYouTubeIframeAPIReady = () => {
    ytPlayer = new window.YT.Player('yt-player', {
      height: '1',
      width: '1',
      videoId: YT_VIDEO_ID,
      playerVars: {
        autoplay: 0,
        controls: 0,
        loop: 1,
        playlist: YT_VIDEO_ID,
        modestbranding: 1,
        rel: 0
      },
      events: {
        onReady: () => {
          ytReady = true;
          ytPlayer.setVolume(Number(musicVolume.value));
          if (wantMusicAutoplay && loginOverlay.classList.contains('hidden')) {
            ytPlayer.playVideo();
          }
        },
        onStateChange: (ev) => {
          const YTState = window.YT.PlayerState;
          if (ev.data === YTState.PLAYING) {
            musicPlaying = true;
            updateMusicButton();
          } else if (ev.data === YTState.PAUSED || ev.data === YTState.ENDED) {
            musicPlaying = false;
            updateMusicButton();
          }
        }
      }
    });
  };
}
initYouTubeAudio();

musicToggle.addEventListener('click', () => {
  if (!ytReady || !ytPlayer) return;
  if (musicPlaying) {
    wantMusicAutoplay = false;
    localStorage.setItem('axiom_music_muted', '1');
    ytPlayer.pauseVideo();
  } else {
    wantMusicAutoplay = true;
    localStorage.removeItem('axiom_music_muted');
    ytPlayer.setVolume(Number(musicVolume.value));
    ytPlayer.playVideo();
  }
});

musicVolume.addEventListener('input', () => {
  const v = Number(musicVolume.value);
  localStorage.setItem('axiom_music_vol', String(v));
  if (ytReady && ytPlayer) {
    ytPlayer.setVolume(v);
  }
});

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

let transport = null; // { sendCommand, sendChat, movePos, castPos, close }
let ui = null;
let canvasWorld = null;

function handleIncoming(msg) {
  if (!ui) return;
  if (msg.type === 'welcome') {
    ui.updateState(msg);
    canvasWorld?.syncState(msg);
    ui.appendLog('room', `[${msg.room.name}] — ${msg.room.description}`);
    ui.appendLog('system', 'Walk with WASD or Click. Press E near apparatus to Observe/Experiment, and 1–8 to cast spells.');
  } else if (msg.type === 'sync') {
    ui.updateState(msg);
    canvasWorld?.syncState(msg);
  } else if (msg.type === 'room_update') {
    ui.updateState({ room: msg.room });
    canvasWorld?.syncState({ room: msg.room });
  } else if (msg.type === 'player_pos') {
    canvasWorld?.updateRemotePos(msg);
  } else if (msg.type === 'anomaly_pos') {
    canvasWorld?.updateAnomalyPos(msg);
  } else if (msg.type === 'spell_fx') {
    canvasWorld?.spawnSpellFx(msg);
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
    movePos: (x, y, facing) => engine.movePos(x, y, facing),
    castPos: (spellId, targetX, targetY) => engine.castPos(spellId, targetX, targetY),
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
      movePos: (x, y, facing) => ws.send(JSON.stringify({ type: 'move_pos', x, y, facing })),
      castPos: (spellId, targetX, targetY) => ws.send(JSON.stringify({ type: 'cast_pos', spellId, targetX, targetY })),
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
  sendChat: (channel, text) => transport?.sendChat(channel, text),
  castSpell: (spellId) => transport?.castPos(spellId)
});

canvasWorld = createCanvasWorld(document.getElementById('world-canvas'), {
  onCommand: (raw) => transport?.sendCommand(raw),
  onMovePos: (x, y, facing) => transport?.movePos(x, y, facing),
  onCastSpell: (spellId, targetX, targetY) => transport?.castPos(spellId, targetX, targetY)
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
  if (wantMusicAutoplay && ytReady && ytPlayer) {
    ytPlayer.setVolume(Number(musicVolume.value));
    ytPlayer.playVideo();
  }
  connect(scholarName, wsUrl);
});

connBadge.addEventListener('click', () => {
  loginOverlay.classList.remove('hidden');
});
