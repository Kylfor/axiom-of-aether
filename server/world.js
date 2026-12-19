/**
 * Authoritative 2D tilemap world definition for Axiom of Aether (stein.world-style).
 * Each zone is 24x16 tiles (32px per tile).
 */

export const MAP_WIDTH = 24;
export const MAP_HEIGHT = 16;

export const LAWS = {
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

export const SPELLS = {
  thermal_inversion: {
    id: 'thermal_inversion',
    name: 'Thermal Inversion',
    lawId: 'thermodynamics_1',
    discipline: 'Thermodynamics',
    color: '#56d4c8',
    manaCost: 12,
    power: 24,
    description: 'Reverses local entropy flow, flash-freezing molten conduits or destabilizing thermal anomalies.'
  },
  enthalpy_surge: {
    id: 'enthalpy_surge',
    name: 'Enthalpy Surge',
    lawId: 'thermodynamics_1',
    discipline: 'Thermodynamics',
    color: '#f4a261',
    manaCost: 18,
    power: 36,
    description: 'Releases stored latent heat in a focused exothermic wave.'
  },
  inductive_arc: {
    id: 'inductive_arc',
    name: 'Inductive Arc',
    lawId: 'faraday_induction',
    discipline: 'Electromagnetism',
    color: '#64b5f6',
    manaCost: 14,
    power: 28,
    description: 'Channels a high-voltage discharge along induced magnetic field lines.'
  },
  lorentz_shield: {
    id: 'lorentz_shield',
    name: 'Lorentz Shield',
    lawId: 'faraday_induction',
    discipline: 'Electromagnetism',
    color: '#90caf9',
    manaCost: 15,
    power: 0,
    shield: 25,
    description: 'Generates a deflecting magnetic barrier that redirects charged projectiles.'
  },
  phase_shift: {
    id: 'phase_shift',
    name: 'Phase Shift',
    lawId: 'wave_superposition',
    discipline: 'Wave Optics & Quantum',
    color: '#ce93d8',
    manaCost: 16,
    power: 22,
    description: 'Shifts your wavefunction out of phase with solid barriers and decoherent entities.'
  },
  refractive_mirage: {
    id: 'refractive_mirage',
    name: 'Refractive Mirage',
    lawId: 'wave_superposition',
    discipline: 'Wave Optics & Quantum',
    color: '#80deea',
    manaCost: 14,
    power: 0,
    shield: 22,
    description: 'Bends incident light around you using a steep refractive gradient.'
  },
  catalytic_transmute: {
    id: 'catalytic_transmute',
    name: 'Catalytic Transmute',
    lawId: 'stoichiometric_resonance',
    discipline: 'Alchemical Chemistry',
    color: '#81c784',
    manaCost: 16,
    power: 30,
    description: 'Accelerates molecular rearrangement, neutralizing unstable compounds and anomalies.'
  },
  buffer_ward: {
    id: 'buffer_ward',
    name: 'Buffer Ward',
    lawId: 'stoichiometric_resonance',
    discipline: 'Alchemical Chemistry',
    color: '#a5d6a7',
    manaCost: 12,
    power: 0,
    heal: 28,
    description: 'Restores physiological equilibrium, recovering 28 Vitality.'
  }
};

export const ITEMS = {
  cryo_salt: {
    id: 'cryo_salt',
    name: 'Cryo-Salt Crystal',
    color: '#56d4c8',
    description: 'Endothermic ammonium-aether salt that absorbs ambient thermal energy on dissolution.'
  },
  copper_coil: {
    id: 'copper_coil',
    name: 'Wound Copper Coil',
    color: '#e29578',
    description: 'High-purity helical conductor for inducing electromotive mana currents.'
  },
  quartz_prism: {
    id: 'quartz_prism',
    name: 'Birefringent Quartz Prism',
    color: '#ce93d8',
    description: 'Splits coherent aetheric beams into orthogonal polarization states.'
  },
  platinum_mesh: {
    id: 'platinum_mesh',
    name: 'Platinum Catalyst Mesh',
    color: '#cfd8dc',
    description: 'Inert metallic lattice that lowers reaction activation energy.'
  },
  aether_vial: {
    id: 'aether_vial',
    name: 'Distilled Aether Vial',
    color: '#64b5f6',
    description: 'Restores 30 Mana when consumed.',
    consumable: true,
    manaRestore: 30
  }
};

export const ROOMS = {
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
    portals: [
      { dir: 'east', target: 'atrium', x: 22, y: 8, spawnX: 2, spawnY: 8, label: 'Atrium' }
    ],
    phenomena: {
      isothermal_brazier: {
        id: 'isothermal_brazier',
        name: 'Isothermal Brazier',
        x: 6,
        y: 5,
        observationText: 'Flame temperature holds steady at 720 K even as surrounding air cools. Heat flux radiates outward at ΔQ/Δt = +420 J/s.',
        measurement: 'Thermal gradient ΔT = +420 K at 1.2 m'
      },
      entropy_pendulum: {
        id: 'entropy_pendulum',
        name: 'Entropy Pendulum',
        x: 14,
        y: 11,
        observationText: 'Each swing loses 0.4% mechanical amplitude, warming the frost basin by an exact equivalent in joules.',
        measurement: 'Mechanical-to-thermal conversion efficiency: 99.6%'
      }
    },
    items: [
      { id: 'cryo_salt', x: 5, y: 11 },
      { id: 'aether_vial', x: 16, y: 4 }
    ],
    anomaly: {
      id: 'thermal_eddy',
      name: 'Unstable Thermal Eddy',
      x: 10,
      y: 8,
      maxHp: 55,
      weakness: 'Thermodynamics',
      color: '#f4a261',
      description: 'A whirling vortex of superheated plasma and flash-frozen vapor.'
    }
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
      lodestone_ring: {
        id: 'lodestone_ring',
        name: 'Spinning Lodestone Ring',
        x: 7,
        y: 5,
        observationText: 'Rotating magnetic dipoles sweep through the rotunda at 60 Hz, deflecting nearby iron filings into crisp field lines.',
        measurement: 'Magnetic flux density B = 2.4 Tesla'
      },
      voltaic_capacitor: {
        id: 'voltaic_capacitor',
        name: 'Voltaic Capacitor',
        x: 17,
        y: 10,
        observationText: 'Potential spikes only while the magnetic flux changes; when the ring pauses, induced current drops immediately to zero.',
        measurement: 'Induced EMF ε = -dΦ/dt = 14.8 kV'
      }
    },
    items: [{ id: 'copper_coil', x: 18, y: 5 }],
    anomaly: {
      id: 'arc_wisp',
      name: 'Rogue Arc-Wisp',
      x: 12,
      y: 8,
      maxHp: 60,
      weakness: 'Electromagnetism',
      color: '#64b5f6',
      description: 'A crackling sphere of ionized mana discharging erratically.'
    }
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
      double_slit_monolith: {
        id: 'double_slit_monolith',
        name: 'Double-Slit Monolith',
        x: 7,
        y: 5,
        observationText: 'Single mana quanta fired one at a time still build a bright-and-dark interference pattern unless a detector measures which slit they traverse.',
        measurement: 'Fringe spacing Δy = 4.2 mm (λ = 532 nm)'
      },
      chromatic_lattice: {
        id: 'chromatic_lattice',
        name: 'Chromatic Lattice',
        x: 17,
        y: 5,
        observationText: 'Incident beams split into coherent phase-locked pairs whose relative phase shifts by π/2 when passing through birefringent quartz.',
        measurement: 'Coherence length L_c = 18.5 m'
      }
    },
    items: [{ id: 'quartz_prism', x: 6, y: 11 }],
    anomaly: {
      id: 'decoherent_shade',
      name: 'Decoherent Shade',
      x: 12,
      y: 7,
      maxHp: 65,
      weakness: 'Wave Optics & Quantum',
      color: '#ce93d8',
      description: 'A flickering silhouette existing in a blurred superposition of positions.'
    }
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
    portals: [
      { dir: 'north', target: 'atrium', x: 12, y: 1, spawnX: 12, spawnY: 13, label: 'Atrium' }
    ],
    phenomena: {
      equilibrium_vat: {
        id: 'equilibrium_vat',
        name: 'Equilibrium Vat',
        x: 6,
        y: 9,
        observationText: 'Reagents oscillate until mixed in an exact 2:1 molar ratio, at which point precipitation halts in crystalline clarity.',
        measurement: 'Equilibrium constant K_eq = 1.8 × 10⁴'
      },
      catalyst_matrix: {
        id: 'catalyst_matrix',
        name: 'Catalyst Matrix',
        x: 17,
        y: 9,
        observationText: 'Introducing a noble-metal surface accelerates reaction rate 400-fold without altering the final mass of the metal.',
        measurement: 'Activation barrier ΔE_a reduced by 64%'
      }
    },
    items: [
      { id: 'platinum_mesh', x: 18, y: 5 },
      { id: 'aether_vial', x: 6, y: 5 }
    ],
    anomaly: {
      id: 'acidic_ooze',
      name: 'Unbuffered Reagent Ooze',
      x: 12,
      y: 10,
      maxHp: 60,
      weakness: 'Alchemical Chemistry',
      color: '#81c784',
      description: 'A bubbling mass of hyper-reactive mana-solvent.'
    }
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
      aetheric_telescope: {
        id: 'aetheric_telescope',
        name: 'Great Aetheric Telescope',
        x: 12,
        y: 6,
        observationText: 'Deep-space spectra reveal that stellar fusion and arcane resonance obey identical harmonic constants.',
        measurement: 'Cosmic Convergence Index: Ready for multi-law resonance'
      }
    },
    items: [{ id: 'aether_vial', x: 16, y: 10 }],
    anomaly: null
  }
};
