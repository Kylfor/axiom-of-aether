/**
 * Local Observatory Mode 2D engine (fallback when no live WebSocket server is connected).
 */

export const LOCAL_LAWS = {
  thermodynamics_1: {
    id: 'thermodynamics_1',
    name: 'First Law of Aetheric Thermodynamics',
    discipline: 'Thermodynamics',
    summary: 'Aetheric heat is conserved; energy drawn from one thermal gradient can be inverted to freeze or ignite.',
    requiredObservations: ['isothermal_brazier', 'entropy_pendulum'],
    experimentRoom: 'calorimetry',
    experimentTarget: 'isothermal_brazier',
    requiredCatalyst: 'cryo_salt',
    xpReward: 120,
    unlocksSpells: ['thermal_inversion', 'enthalpy_surge']
  },
  faraday_induction: {
    id: 'faraday_induction',
    name: 'Arcane Flux Induction',
    discipline: 'Electromagnetism',
    summary: 'A time-varying aetheric flux through a conductive loop induces a directed electromotive arc.',
    requiredObservations: ['lodestone_ring', 'voltaic_capacitor'],
    experimentRoom: 'voltaic',
    experimentTarget: 'voltaic_capacitor',
    requiredCatalyst: 'copper_coil',
    xpReward: 120,
    unlocksSpells: ['inductive_arc', 'lorentz_shield']
  },
  wave_superposition: {
    id: 'wave_superposition',
    name: 'Superposition of Coherent Aether',
    discipline: 'Wave Optics & Quantum',
    summary: 'Coherent mana waves interfere constructively and destructively, permitting phase-shifted passage and refraction.',
    requiredObservations: ['double_slit_monolith', 'chromatic_lattice'],
    experimentRoom: 'optics',
    experimentTarget: 'double_slit_monolith',
    requiredCatalyst: 'quartz_prism',
    xpReward: 140,
    unlocksSpells: ['phase_shift', 'refractive_mirage']
  },
  stoichiometric_resonance: {
    id: 'stoichiometric_resonance',
    name: 'Stoichiometric Resonance',
    discipline: 'Alchemical Chemistry',
    summary: 'Matter transmutes only along integer molar ratios; catalysts lower the activation barrier without being consumed.',
    requiredObservations: ['equilibrium_vat', 'catalyst_matrix'],
    experimentRoom: 'alchemy',
    experimentTarget: 'equilibrium_vat',
    requiredCatalyst: 'platinum_mesh',
    xpReward: 140,
    unlocksSpells: ['catalytic_transmute', 'buffer_ward']
  }
};

export const LOCAL_SPELLS = {
  thermal_inversion: { id: 'thermal_inversion', name: 'Thermal Inversion', lawId: 'thermodynamics_1', discipline: 'Thermodynamics', color: '#56d4c8', manaCost: 12, power: 24, description: 'Reverses local entropy flow, flash-freezing molten conduits or destabilizing thermal anomalies.' },
  enthalpy_surge: { id: 'enthalpy_surge', name: 'Enthalpy Surge', lawId: 'thermodynamics_1', discipline: 'Thermodynamics', color: '#f4a261', manaCost: 18, power: 36, description: 'Releases stored latent heat in a focused exothermic wave.' },
  inductive_arc: { id: 'inductive_arc', name: 'Inductive Arc', lawId: 'faraday_induction', discipline: 'Electromagnetism', color: '#64b5f6', manaCost: 14, power: 28, description: 'Channels a high-voltage discharge along induced magnetic field lines.' },
  lorentz_shield: { id: 'lorentz_shield', name: 'Lorentz Shield', lawId: 'faraday_induction', discipline: 'Electromagnetism', color: '#90caf9', manaCost: 15, power: 0, shield: 25, description: 'Generates a deflecting magnetic barrier that redirects charged projectiles.' },
  phase_shift: { id: 'phase_shift', name: 'Phase Shift', lawId: 'wave_superposition', discipline: 'Wave Optics & Quantum', color: '#ce93d8', manaCost: 16, power: 22, description: 'Shifts your wavefunction out of phase with solid barriers and decoherent entities.' },
  refractive_mirage: { id: 'refractive_mirage', name: 'Refractive Mirage', lawId: 'wave_superposition', discipline: 'Wave Optics & Quantum', color: '#80deea', manaCost: 14, power: 0, shield: 22, description: 'Bends incident light around you using a steep refractive gradient.' },
  catalytic_transmute: { id: 'catalytic_transmute', name: 'Catalytic Transmute', lawId: 'stoichiometric_resonance', discipline: 'Alchemical Chemistry', color: '#81c784', manaCost: 16, power: 30, description: 'Accelerates molecular rearrangement, neutralizing unstable compounds and anomalies.' },
  buffer_ward: { id: 'buffer_ward', name: 'Buffer Ward', lawId: 'stoichiometric_resonance', discipline: 'Alchemical Chemistry', color: '#a5d6a7', manaCost: 12, power: 0, heal: 28, description: 'Restores physiological equilibrium, recovering 28 Vitality.' }
};

export const LOCAL_ITEMS = {
  cryo_salt: { id: 'cryo_salt', name: 'Cryo-Salt Crystal', color: '#56d4c8', description: 'Endothermic ammonium-aether salt that absorbs ambient thermal energy on dissolution.' },
  copper_coil: { id: 'copper_coil', name: 'Wound Copper Coil', color: '#e29578', description: 'High-purity helical conductor for inducing electromotive mana currents.' },
  quartz_prism: { id: 'quartz_prism', name: 'Birefringent Quartz Prism', color: '#ce93d8', description: 'Splits coherent aetheric beams into orthogonal polarization states.' },
  platinum_mesh: { id: 'platinum_mesh', name: 'Platinum Catalyst Mesh', color: '#cfd8dc', description: 'Inert metallic lattice that lowers reaction activation energy.' },
  aether_vial: { id: 'aether_vial', name: 'Distilled Aether Vial', color: '#64b5f6', description: 'Restores 30 Mana when consumed.', consumable: true, manaRestore: 30 }
};

export const LOCAL_ROOMS = {
  atrium: {
    id: 'atrium',
    name: 'Grand Atrium of Axioms',
    coords: { x: 1, y: 1 },
    discipline: 'Hub',
    floorTint: '#141a24',
    spawn: { x: 12, y: 8 },
    description: 'Vaulted obsidian arches frame a suspended brass orrery. Walk through the four portals to enter the experimental wings.',
    exits: { west: 'calorimetry', east: 'voltaic', north: 'optics', south: 'alchemy' },
    portals: [
      { dir: 'west', target: 'calorimetry', x: 1, y: 8, spawnX: 21, spawnY: 8, label: 'Calorimetry' },
      { dir: 'east', target: 'voltaic', x: 22, y: 8, spawnX: 2, spawnY: 8, label: 'Voltaic' },
      { dir: 'north', target: 'optics', x: 12, y: 1, spawnX: 12, spawnY: 13, label: 'Optics' },
      { dir: 'south', target: 'alchemy', x: 12, y: 14, spawnX: 12, spawnY: 2, label: 'Alchemy' }
    ],
    phenomena: {
      axiom_plaque: {
        id: 'axiom_plaque',
        name: 'The Axiom Plaque',
        x: 12,
        y: 5,
        observationText: 'Engraved theorem: "Magic is not exception—it is law not yet measured. Observe phenomena, formulate a hypothesis, and verify by experiment."',
        measurement: 'Baseline ambient aether density: 1.000 atm·ψ'
      }
    },
    items: [{ id: 'aether_vial', x: 8, y: 10 }],
    anomaly: null
  },
  calorimetry: {
    id: 'calorimetry',
    name: 'Calorimetry Wing: Crucible Gallery',
    coords: { x: 0, y: 1 },
    discipline: 'Thermodynamics',
    floorTint: '#1b1617',
    spawn: { x: 20, y: 8 },
    description: 'Vacuum-jacketed crucibles glow amber along slate benches beside an Isothermal Brazier and Entropy Pendulum.',
    exits: { east: 'atrium' },
    portals: [{ dir: 'east', target: 'atrium', x: 22, y: 8, spawnX: 2, spawnY: 8, label: 'Atrium' }],
    phenomena: {
      isothermal_brazier: { id: 'isothermal_brazier', name: 'Isothermal Brazier', x: 6, y: 5, observationText: 'Flame temperature holds steady at 720 K even as surrounding air cools. Heat flux radiates outward at ΔQ/Δt = +420 J/s.', measurement: 'Thermal gradient ΔT = +420 K at 1.2 m' },
      entropy_pendulum: { id: 'entropy_pendulum', name: 'Entropy Pendulum', x: 14, y: 11, observationText: 'Each swing loses 0.4% mechanical amplitude, warming the frost basin by an exact equivalent in joules.', measurement: 'Mechanical-to-thermal conversion efficiency: 99.6%' }
    },
    items: [{ id: 'cryo_salt', x: 5, y: 11 }, { id: 'aether_vial', x: 16, y: 4 }],
    anomaly: { id: 'thermal_eddy', name: 'Unstable Thermal Eddy', x: 10, y: 8, maxHp: 55, hp: 55, weakness: 'Thermodynamics', color: '#f4a261', description: 'A whirling vortex of superheated plasma and flash-frozen vapor.' }
  },
  voltaic: {
    id: 'voltaic',
    name: 'Voltaic Spire: Faraday Rotunda',
    coords: { x: 2, y: 1 },
    discipline: 'Electromagnetism',
    floorTint: '#121926',
    spawn: { x: 3, y: 8 },
    description: 'Copper busbars trace the circular walls. Blue corona discharge crackles between a Lodestone Ring and Voltaic Capacitor.',
    exits: { west: 'atrium', north: 'observatory' },
    portals: [
      { dir: 'west', target: 'atrium', x: 1, y: 8, spawnX: 21, spawnY: 8, label: 'Atrium' },
      { dir: 'north', target: 'observatory', x: 12, y: 1, spawnX: 12, spawnY: 13, label: 'Observatory' }
    ],
    phenomena: {
      lodestone_ring: { id: 'lodestone_ring', name: 'Spinning Lodestone Ring', x: 7, y: 5, observationText: 'Rotating magnetic dipoles sweep through the rotunda at 60 Hz, deflecting nearby iron filings into crisp field lines.', measurement: 'Magnetic flux density B = 2.4 Tesla' },
      voltaic_capacitor: { id: 'voltaic_capacitor', name: 'Voltaic Capacitor', x: 17, y: 10, observationText: 'Potential spikes only while the magnetic flux changes; when the ring pauses, induced current drops immediately to zero.', measurement: 'Induced EMF ε = -dΦ/dt = 14.8 kV' }
    },
    items: [{ id: 'copper_coil', x: 18, y: 5 }],
    anomaly: { id: 'arc_wisp', name: 'Rogue Arc-Wisp', x: 12, y: 8, maxHp: 60, hp: 60, weakness: 'Electromagnetism', color: '#64b5f6', description: 'A crackling sphere of ionized mana discharging erratically.' }
  },
  optics: {
    id: 'optics',
    name: 'Prism Vault: The Interferometer',
    coords: { x: 1, y: 0 },
    discipline: 'Wave Optics & Quantum',
    floorTint: '#141726',
    spawn: { x: 12, y: 12 },
    description: 'Mirrored granite walls enclose an optical table bathed in cyan mana beams.',
    exits: { south: 'atrium', east: 'observatory' },
    portals: [
      { dir: 'south', target: 'atrium', x: 12, y: 14, spawnX: 12, spawnY: 2, label: 'Atrium' },
      { dir: 'east', target: 'observatory', x: 22, y: 8, spawnX: 2, spawnY: 8, label: 'Observatory' }
    ],
    phenomena: {
      double_slit_monolith: { id: 'double_slit_monolith', name: 'Double-Slit Monolith', x: 7, y: 5, observationText: 'Single mana quanta fired one at a time still build a bright-and-dark interference pattern unless a detector measures which slit they traverse.', measurement: 'Fringe spacing Δy = 4.2 mm (λ = 532 nm)' },
      chromatic_lattice: { id: 'chromatic_lattice', name: 'Chromatic Lattice', x: 17, y: 5, observationText: 'Incident beams split into coherent phase-locked pairs whose relative phase shifts by π/2 when passing through birefringent quartz.', measurement: 'Coherence length L_c = 18.5 m' }
    },
    items: [{ id: 'quartz_prism', x: 6, y: 11 }],
    anomaly: { id: 'decoherent_shade', name: 'Decoherent Shade', x: 12, y: 7, maxHp: 65, hp: 65, weakness: 'Wave Optics & Quantum', color: '#ce93d8', description: 'A flickering silhouette existing in a blurred superposition of positions.' }
  },
  alchemy: {
    id: 'alchemy',
    name: 'Titration Bay: Synthesis Lab',
    coords: { x: 1, y: 2 },
    discipline: 'Alchemical Chemistry',
    floorTint: '#111d1a',
    spawn: { x: 12, y: 3 },
    description: 'Glassware coils above luminous burettes beside an Equilibrium Vat and Catalyst Matrix.',
    exits: { north: 'atrium' },
    portals: [{ dir: 'north', target: 'atrium', x: 12, y: 1, spawnX: 12, spawnY: 13, label: 'Atrium' }],
    phenomena: {
      equilibrium_vat: { id: 'equilibrium_vat', name: 'Equilibrium Vat', x: 6, y: 9, observationText: 'Reagents oscillate until mixed in an exact 2:1 molar ratio, at which point precipitation halts in crystalline clarity.', measurement: 'Equilibrium constant K_eq = 1.8 × 10⁴' },
      catalyst_matrix: { id: 'catalyst_matrix', name: 'Catalyst Matrix', x: 17, y: 9, observationText: 'Introducing a noble-metal surface accelerates reaction rate 400-fold without altering the final mass of the metal.', measurement: 'Activation barrier ΔE_a reduced by 64%' }
    },
    items: [{ id: 'platinum_mesh', x: 18, y: 5 }, { id: 'aether_vial', x: 6, y: 5 }],
    anomaly: { id: 'acidic_ooze', name: 'Unbuffered Reagent Ooze', x: 12, y: 10, maxHp: 60, hp: 60, weakness: 'Alchemical Chemistry', color: '#81c784', description: 'A bubbling mass of hyper-reactive mana-solvent.' }
  },
  observatory: {
    id: 'observatory',
    name: 'Upper Aetheric Observatory',
    coords: { x: 2, y: 0 },
    discipline: 'Synthesis',
    requiresLawsCount: 2,
    floorTint: '#151324',
    spawn: { x: 12, y: 12 },
    description: 'Beneath a retractable star-dome, the Great Aetheric Telescope tracks orbital mana tides.',
    exits: { south: 'voltaic', west: 'optics' },
    portals: [
      { dir: 'south', target: 'voltaic', x: 12, y: 14, spawnX: 12, spawnY: 2, label: 'Voltaic' },
      { dir: 'west', target: 'optics', x: 1, y: 8, spawnX: 21, spawnY: 8, label: 'Optics' }
    ],
    phenomena: {
      aetheric_telescope: { id: 'aetheric_telescope', name: 'Great Aetheric Telescope', x: 12, y: 6, observationText: 'Deep-space spectra reveal that stellar fusion and arcane resonance obey identical harmonic constants.', measurement: 'Cosmic Convergence Index: Ready for multi-law resonance' }
    },
    items: [{ id: 'aether_vial', x: 16, y: 10 }],
    anomaly: null
  }
};

function getRank(xp) {
  if (xp >= 500) return 'Arch-Theorist';
  if (xp >= 320) return 'Senior Fellow';
  if (xp >= 180) return 'Experimentalist';
  if (xp >= 80) return 'Apprentice Observer';
  return 'Initiate Scholar';
}

function norm(s) {
  return (s || '').trim().toLowerCase().replace(/\s+/g, '_');
}

function findKey(obj, q) {
  if (!q) return null;
  const n = norm(q);
  if (obj[n]) return n;
  for (const [k, v] of Object.entries(obj)) {
    if (k.includes(n) || norm(v.name).includes(n)) return keyOr(k);
  }
  return null;
}

function keyOr(k) { return k; }

export function createLocalEngine(name, emit) {
  const storageKey = `axiom_aether_local2d_${name.toLowerCase()}`;
  let saved = null;
  try {
    saved = JSON.parse(localStorage.getItem(storageKey) || 'null');
  } catch {
    saved = null;
  }

  const player = saved || {
    id: name.toLowerCase(),
    name,
    room: 'atrium',
    x: LOCAL_ROOMS.atrium.spawn.x,
    y: LOCAL_ROOMS.atrium.spawn.y,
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

  const npcs = [
    { id: 'lyra_npc', name: 'Scholar Lyra', room: 'calorimetry', x: 15, y: 7, facing: 'left', rank: 'Senior Fellow', lawsCount: 3 },
    { id: 'tesla_npc', name: 'Fellow Kael', room: 'atrium', x: 15, y: 9, facing: 'down', rank: 'Experimentalist', lawsCount: 2 }
  ];

  const discoveries = [
    { scholar: 'Scholar Lyra', lawName: 'First Law of Aetheric Thermodynamics', discipline: 'Thermodynamics', ts: Date.now() - 120000 }
  ];

  function save() {
    try { localStorage.setItem(storageKey, JSON.stringify(player)); } catch {}
  }

  function buildRoom(roomId) {
    const r = LOCAL_ROOMS[roomId];
    const playersHere = [
      { id: player.id, name: player.name, room: player.room, x: player.x, y: player.y, facing: player.facing, rank: getRank(player.xp), lawsCount: player.laws.length },
      ...npcs.filter((n) => n.room === roomId)
    ];
    return {
      id: r.id,
      name: r.name,
      coords: r.coords,
      discipline: r.discipline,
      floorTint: r.floorTint,
      description: r.description,
      exits: r.exits,
      portals: r.portals,
      phenomena: Object.values(r.phenomena),
      items: r.items.map((it) => ({ ...LOCAL_ITEMS[it.id], x: it.x, y: it.y })).filter((x) => x.id),
      anomaly: r.anomaly ? { ...r.anomaly, active: r.anomaly.hp > 0 } : null,
      playersHere
    };
  }

  function sync() {
    emit({
      type: 'sync',
      player: { ...player, rank: getRank(player.xp) },
      room: buildRoom(player.room),
      onlinePlayers: [
        { id: player.id, name: player.name, room: player.room, rank: getRank(player.xp), lawsCount: player.laws.length },
        ...npcs
      ],
      discoveries: discoveries.slice(-12)
    });
  }

  function log(kind, text) {
    emit({ type: 'log', kind, text, ts: Date.now() });
  }

  function start() {
    emit({
      type: 'welcome',
      player: { ...player, rank: getRank(player.xp) },
      room: buildRoom(player.room),
      onlinePlayers: [
        { id: player.id, name: player.name, room: player.room, rank: getRank(player.xp), lawsCount: player.laws.length },
        ...npcs
      ],
      discoveries,
      catalog: {
        rooms: Object.fromEntries(
          Object.entries(LOCAL_ROOMS).map(([k, r]) => [k, { id: r.id, name: r.name, coords: r.coords, exits: r.exits, discipline: r.discipline, requiresLawsCount: r.requiresLawsCount || 0 }])
        ),
        laws: LOCAL_LAWS,
        spells: LOCAL_SPELLS,
        items: LOCAL_ITEMS
      }
    });

    // Gentle local NPC & anomaly movement
    setInterval(() => {
      for (const n of npcs) {
        if (Math.random() < 0.5) {
          n.x = Math.max(4, Math.min(20, n.x + (Math.random() - 0.5) * 1.4));
          n.y = Math.max(4, Math.min(12, n.y + (Math.random() - 0.5) * 1.4));
          if (n.room === player.room) {
            emit({ type: 'player_pos', id: n.id, x: n.x, y: n.y, facing: n.facing });
          }
        }
      }
      const r = LOCAL_ROOMS[player.room];
      if (r.anomaly?.hp > 0 && Math.random() < 0.6) {
        r.anomaly.x = Math.max(3, Math.min(20, r.anomaly.x + (Math.random() - 0.5) * 1.2));
        r.anomaly.y = Math.max(3, Math.min(12, r.anomaly.y + (Math.random() - 0.5) * 1.2));
        emit({ type: 'anomaly_pos', x: r.anomaly.x, y: r.anomaly.y, hp: r.anomaly.hp, maxHp: r.anomaly.maxHp });
      }
    }, 1000);
  }

  function movePos(x, y, facing) {
    player.x = x;
    player.y = y;
    player.facing = facing || player.facing;
    const room = LOCAL_ROOMS[player.room];
    const portal = room.portals.find((p) => Math.hypot(p.x - x, p.y - y) < 0.85);
    if (portal) {
      move(portal.dir, { x: portal.spawnX, y: portal.spawnY });
    } else {
      save();
    }
  }

  function castPos(spellId, targetX, targetY) {
    const spell = LOCAL_SPELLS[spellId];
    if (!spell) return;
    if (player.mana < spell.manaCost) return log('error', `Need ${spell.manaCost} Mana (have ${player.mana}).`);
    player.mana -= spell.manaCost;
    const room = LOCAL_ROOMS[player.room];

    if (spell.heal) {
      player.hp = Math.min(player.maxHp, player.hp + spell.heal);
      save();
      emit({ type: 'spell_fx', casterId: player.id, spellId, color: spell.color, fromX: player.x, fromY: player.y, toX: player.x, toY: player.y, label: `+${spell.heal} VIT` });
      log('spell', `Cast ${spell.name}, restoring ${spell.heal} Vitality.`);
      return sync();
    }
    if (spell.shield) {
      player.shield = Math.min(50, player.shield + spell.shield);
      save();
      emit({ type: 'spell_fx', casterId: player.id, spellId, color: spell.color, fromX: player.x, fromY: player.y, toX: player.x, toY: player.y, label: `+${spell.shield} SHLD` });
      log('spell', `Cast ${spell.name}, raising ${player.shield} Shield.`);
      return sync();
    }
    if (!room.anomaly || room.anomaly.hp <= 0) {
      save();
      emit({ type: 'spell_fx', casterId: player.id, spellId, color: spell.color, fromX: player.x, fromY: player.y, toX: targetX ?? player.x + 2, toY: targetY ?? player.y });
      log('spell', `Cast ${spell.name} into the ambient aether.`);
      return sync();
    }

    const isWeak = room.anomaly.weakness === spell.discipline;
    const dmg = isWeak ? Math.round(spell.power * 1.5) : spell.power;
    room.anomaly.hp = Math.max(0, room.anomaly.hp - dmg);
    emit({ type: 'spell_fx', casterId: player.id, spellId, color: spell.color, fromX: player.x, fromY: player.y, toX: room.anomaly.x, toY: room.anomaly.y, label: `-${dmg}${isWeak ? '!' : ''}` });
    let msg = `Cast ${spell.name} on ${room.anomaly.name} for ${dmg} resonance!`;
    if (room.anomaly.hp <= 0) {
      player.xp += 35;
      player.shards += 15;
      msg += ` ${room.anomaly.name} stabilized! (+35 XP, +15 Shards)`;
      setTimeout(() => { room.anomaly.hp = room.anomaly.maxHp; sync(); }, 25000);
    } else {
      const absorbed = Math.min(player.shield, 12);
      player.shield -= absorbed;
      player.hp = Math.max(10, player.hp - (12 - absorbed));
      msg += ` (${room.anomaly.name} HP: ${room.anomaly.hp}/${room.anomaly.maxHp})`;
    }
    save();
    log('spell', msg);
    sync();
  }

  function command(raw) {
    const trimmed = (raw || '').trim();
    if (!trimmed) return;
    const parts = trimmed.split(/\s+/);
    const cmd = parts[0].toLowerCase();
    const rest = parts.slice(1).join(' ').trim();
    const room = LOCAL_ROOMS[player.room];

    const dirs = { n: 'north', s: 'south', e: 'east', w: 'west', north: 'north', south: 'south', east: 'east', west: 'west' };
    if (dirs[cmd]) return move(dirs[cmd]);

    switch (cmd) {
      case 'help':
        log('system', 'Controls: WASD/Arrows or Click to walk | E to interact | 1-8 to cast spells. Commands: look | n/s/e/w | observe <target> | hypothesize <law> | experiment <target> with <item> | cast <spell> | take <item> | use <item> | rest');
        break;
      case 'look':
      case 'l':
        log('room', `[${room.name}] — ${room.description}`);
        sync();
        break;
      case 'move':
      case 'go':
        if (!dirs[rest.toLowerCase()]) return log('error', 'Specify north, south, east, or west.');
        move(dirs[rest.toLowerCase()]);
        break;
      case 'observe':
      case 'inspect': {
        const key = findKey(room.phenomena, rest);
        if (!key) return log('error', `No phenomenon matching "${rest}" here.`);
        const phen = room.phenomena[key];
        const isNew = !player.observations.includes(phen.id);
        if (isNew) {
          player.observations.push(phen.id);
          player.xp += 15;
          save();
        }
        log('observation', `${phen.name}: ${phen.observationText} [Measurement: ${phen.measurement}]${isNew ? ' (+15 XP)' : ''}`);
        sync();
        break;
      }
      case 'hypothesize':
      case 'hyp': {
        const key = findKey(LOCAL_LAWS, rest);
        if (!key) return log('error', `Unknown theorem "${rest}".`);
        const law = LOCAL_LAWS[key];
        if (player.laws.includes(law.id)) return log('info', `Already verified "${law.name}".`);
        const missing = law.requiredObservations.filter((id) => !player.observations.includes(id));
        if (missing.length) return log('error', `Need more observations first: ${missing.join(', ')}.`);
        if (!player.hypotheses.includes(law.id)) {
          player.hypotheses.push(law.id);
          player.xp += 20;
          save();
        }
        log('success', `Hypothesis formulated: "${law.name}". Test it at ${LOCAL_ROOMS[law.experimentRoom].name}: experiment ${law.experimentTarget} with ${law.requiredCatalyst}`);
        sync();
        break;
      }
      case 'experiment': {
        const [targetPart, catalystPart] = rest.split(/\s+with\s+/i);
        const phenKey = findKey(room.phenomena, targetPart);
        if (!phenKey) return log('error', `No phenomenon matching "${targetPart}" here.`);
        const law = Object.values(LOCAL_LAWS).find((l) => l.experimentRoom === player.room && l.experimentTarget === phenKey);
        if (!law) return log('info', `Baseline probe recorded on ${room.phenomena[phenKey].name}.`);
        if (player.laws.includes(law.id)) return log('info', `You already verified ${law.name}.`);
        if (!player.hypotheses.includes(law.id)) return log('error', `Formulate "hypothesize ${law.id}" first.`);
        const itemKey = findKey(LOCAL_ITEMS, catalystPart);
        if (!itemKey || !player.inventory.includes(itemKey)) return log('error', `Missing catalyst in satchel (expected ${LOCAL_ITEMS[law.requiredCatalyst].name}).`);
        if (itemKey !== law.requiredCatalyst) return log('error', `${LOCAL_ITEMS[itemKey].name} does not catalyze this reaction.`);
        player.laws.push(law.id);
        for (const s of law.unlocksSpells) if (!player.spells.includes(s)) player.spells.push(s);
        player.xp += law.xpReward;
        player.shards += 25;
        discoveries.push({ scholar: player.name, lawName: law.name, discipline: law.discipline, ts: Date.now() });
        save();
        log('discovery', `EXPERIMENT VERIFIED! Comprehended "${law.name}" (+${law.xpReward} XP, +25 Shards). Unlocked: ${law.unlocksSpells.map((s) => LOCAL_SPELLS[s].name).join(', ')}.`);
        sync();
        break;
      }
      case 'take':
      case 'get': {
        const roomItems = Object.fromEntries(room.items.map((it) => [it.id, LOCAL_ITEMS[it.id]]));
        const key = findKey(roomItems, rest);
        if (!key) return log('error', `No "${rest}" here.`);
        if (!player.inventory.includes(key)) {
          player.inventory.push(key);
          save();
          log('success', `Collected ${LOCAL_ITEMS[key].name}.`);
        } else {
          log('info', `You already carry ${LOCAL_ITEMS[key].name}.`);
        }
        sync();
        break;
      }
      case 'use': {
        const inv = Object.fromEntries(player.inventory.map((id) => [id, LOCAL_ITEMS[id]]));
        const key = findKey(inv, rest);
        if (!key) return log('error', `No "${rest}" in satchel.`);
        const item = LOCAL_ITEMS[key];
        if (!item.consumable) return log('info', `Use ${item.name} in an experiment: experiment <target> with ${item.id}`);
        player.mana = Math.min(player.maxMana, player.mana + (item.manaRestore || 0));
        save();
        log('success', `Imbibed ${item.name}, restoring ${item.manaRestore} Mana.`);
        sync();
        break;
      }
      case 'rest':
        if (player.room !== 'atrium' && player.room !== 'observatory') return log('error', 'Rest in the Grand Atrium or Upper Observatory.');
        player.hp = player.maxHp;
        player.mana = player.maxMana;
        save();
        log('success', 'Vitality and Mana fully restored.');
        sync();
        break;
      case 'cast': {
        const [spellPart] = rest.split(/\s+on\s+/i);
        const learned = Object.fromEntries(player.spells.map((id) => [id, LOCAL_SPELLS[id]]));
        const key = findKey(learned, spellPart);
        if (!key) return log('error', `You haven't comprehended "${spellPart}".`);
        castPos(key);
        break;
      }
      case 'say':
      case 'shout':
        emit({ type: 'chat', channel: cmd === 'say' ? 'room' : 'global', sender: player.name, text: rest, ts: Date.now() });
        break;
      case 'who':
        log('system', `Scholars (Local Observatory): ${player.name}, Scholar Lyra, Fellow Kael`);
        break;
      default:
        log('error', `Unknown command "${cmd}". Type "help" for commands.`);
    }
  }

  function move(dir, customSpawn = null) {
    const cur = LOCAL_ROOMS[player.room];
    const nextId = cur.exits[dir];
    if (!nextId) return log('error', `No passage ${dir}.`);
    const next = LOCAL_ROOMS[nextId];
    if (next.requiresLawsCount && player.laws.length < next.requiresLawsCount) {
      player.x = cur.spawn.x;
      player.y = cur.spawn.y;
      sync();
      return log('error', `${next.name} requires ${next.requiresLawsCount} comprehended laws.`);
    }
    player.room = nextId;
    player.x = customSpawn?.x ?? next.spawn.x;
    player.y = customSpawn?.y ?? next.spawn.y;
    save();
    log('room', `Entered [${next.name}] — ${next.description}`);
    sync();
  }

  function chat(channel, text) {
    emit({ type: 'chat', channel, sender: player.name, text, ts: Date.now() });
  }

  return { start, command, chat, movePos, castPos };
}
