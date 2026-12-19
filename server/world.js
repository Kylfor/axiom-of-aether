/**
 * Authoritative world definition for Axiom of Aether.
 * Every magic school is unlocked by following the scientific method:
 *   observe -> hypothesize -> experiment -> comprehend law -> cast spell
 */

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
    manaCost: 12,
    power: 24,
    description: 'Reverses local entropy flow, Flash-freezing molten conduits or destabilizing thermal anomalies.'
  },
  enthalpy_surge: {
    id: 'enthalpy_surge',
    name: 'Enthalpy Surge',
    lawId: 'thermodynamics_1',
    discipline: 'Thermodynamics',
    manaCost: 18,
    power: 36,
    description: 'Releases stored latent heat in a focused exothermic wave.'
  },
  inductive_arc: {
    id: 'inductive_arc',
    name: 'Inductive Arc',
    lawId: 'faraday_induction',
    discipline: 'Electromagnetism',
    manaCost: 14,
    power: 28,
    description: 'Channels a high-voltage discharge along induced magnetic field lines.'
  },
  lorentz_shield: {
    id: 'lorentz_shield',
    name: 'Lorentz Shield',
    lawId: 'faraday_induction',
    discipline: 'Electromagnetism',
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
    manaCost: 16,
    power: 22,
    description: 'Shifts your wavefunction out of phase with solid barriers and decoherent entities.'
  },
  refractive_mirage: {
    id: 'refractive_mirage',
    name: 'Refractive Mirage',
    lawId: 'wave_superposition',
    discipline: 'Wave Optics & Quantum',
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
    manaCost: 16,
    power: 30,
    description: 'Accelerates molecular rearrangement, neutralizing unstable compounds and anomalies.'
  },
  buffer_ward: {
    id: 'buffer_ward',
    name: 'Buffer Ward',
    lawId: 'stoichiometric_resonance',
    discipline: 'Alchemical Chemistry',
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
    description: 'Endothermic ammonium-aether salt that absorbs ambient thermal energy on dissolution.'
  },
  copper_coil: {
    id: 'copper_coil',
    name: 'Wound Copper Coil',
    description: 'High-purity helical conductor for inducing electromotive mana currents.'
  },
  quartz_prism: {
    id: 'quartz_prism',
    name: 'Birefringent Quartz Prism',
    description: 'Splits coherent aetheric beams into orthogonal polarization states.'
  },
  platinum_mesh: {
    id: 'platinum_mesh',
    name: 'Platinum Catalyst Mesh',
    description: 'Inert metallic lattice that lowers reaction activation energy.'
  },
  aether_vial: {
    id: 'aether_vial',
    name: 'Distilled Aether Vial',
    description: 'Restores 30 Mana when consumed (`use aether_vial`).',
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
    description:
      'Vaulted obsidian arches frame a suspended brass orrery ticking in silent harmony. Scholars gather around the central Axiom Plaque before venturing into the four experimental wings.',
    exits: {
      west: 'calorimetry',
      east: 'voltaic',
      north: 'optics',
      south: 'alchemy'
    },
    phenomena: {
      axiom_plaque: {
        id: 'axiom_plaque',
        name: 'The Axiom Plaque',
        observationText:
          'Engraved theorem: "Magic is not exception—it is law not yet measured. Observe phenomena, formulate a hypothesis, and verify by experiment."',
        measurement: 'Baseline ambient aether density: 1.000 atm·ψ'
      }
    },
    items: ['aether_vial'],
    anomaly: null
  },
  calorimetry: {
    id: 'calorimetry',
    name: 'Calorimetry Wing: Crucible Gallery',
    coords: { x: 0, y: 1 },
    discipline: 'Thermodynamics',
    description:
      'Rows of vacuum-jacketed crucibles glow amber along slate benches. Heat shimmer rises from an Isothermal Brazier while a heavy Entropy Pendulum swings over a frost-rimmed basin.',
    exits: {
      east: 'atrium'
    },
    phenomena: {
      isothermal_brazier: {
        id: 'isothermal_brazier',
        name: 'Isothermal Brazier',
        observationText:
          'Flame temperature holds steady at 720 K even as surrounding air cools. Heat flux radiates outward at ΔQ/Δt = +420 J/s.',
        measurement: 'Thermal gradient ΔT = +420 K at 1.2 m'
      },
      entropy_pendulum: {
        id: 'entropy_pendulum',
        name: 'Entropy Pendulum',
        observationText:
          'Each swing loses 0.4% mechanical amplitude, warming the frost basin by an exact equivalent in joules.',
        measurement: 'Mechanical-to-thermal conversion efficiency: 99.6%'
      }
    },
    items: ['cryo_salt', 'aether_vial'],
    anomaly: {
      id: 'thermal_eddy',
      name: 'Unstable Thermal Eddy',
      maxHp: 55,
      weakness: 'Thermodynamics',
      description: 'A whirling vortex of superheated plasma and flash-frozen vapor.'
    }
  },
  voltaic: {
    id: 'voltaic',
    name: 'Voltaic Spire: Faraday Rotunda',
    coords: { x: 2, y: 1 },
    discipline: 'Electromagnetism',
    description:
      'Copper busbars trace the circular walls. Blue corona discharge crackles between a spinning Lodestone Ring and a tall glass Voltaic Capacitor.',
    exits: {
      west: 'atrium',
      north: 'observatory'
    },
    phenomena: {
      lodestone_ring: {
        id: 'lodestone_ring',
        name: 'Spinning Lodestone Ring',
        observationText:
          'Rotating magnetic dipoles sweep through the rotunda at 60 Hz, deflecting nearby iron filings into crisp field lines.',
        measurement: 'Magnetic flux density B = 2.4 Tesla'
      },
      voltaic_capacitor: {
        id: 'voltaic_capacitor',
        name: 'Voltaic Capacitor',
        observationText:
          'Potential spikes only while the magnetic flux changes; when the ring pauses, induced current drops immediately to zero.',
        measurement: 'Induced EMF ε = -dΦ/dt = 14.8 kV'
      }
    },
    items: ['copper_coil'],
    anomaly: {
      id: 'arc_wisp',
      name: 'Rogue Arc-Wisp',
      maxHp: 60,
      weakness: 'Electromagnetism',
      description: 'A crackling sphere of ionized mana discharging erratically.'
    }
  },
  optics: {
    id: 'optics',
    name: 'Prism Vault: The Interferometer',
    coords: { x: 1, y: 0 },
    discipline: 'Wave Optics & Quantum',
    description:
      'Mirrored granite walls enclose an optical table bathed in cyan laser-like mana beams. A Double-Slit Monolith projects interference bands onto a Chromatic Lattice.',
    exits: {
      south: 'atrium',
      east: 'observatory'
    },
    phenomena: {
      double_slit_monolith: {
        id: 'double_slit_monolith',
        name: 'Double-Slit Monolith',
        observationText:
          'Single mana quanta fired one at a time still build a bright-and-dark interference pattern unless a detector measures which slit they traverse.',
        measurement: 'Fringe spacing Δy = 4.2 mm (λ = 532 nm)'
      },
      chromatic_lattice: {
        id: 'chromatic_lattice',
        name: 'Chromatic Lattice',
        observationText:
          'Incident beams split into coherent phase-locked pairs whose relative phase shifts by π/2 when passing through birefringent quartz.',
        measurement: 'Coherence length L_c = 18.5 m'
      }
    },
    items: ['quartz_prism'],
    anomaly: {
      id: 'decoherent_shade',
      name: 'Decoherent Shade',
      maxHp: 65,
      weakness: 'Wave Optics & Quantum',
      description: 'A flickering silhouette existing in a blurred superposition of positions.'
    }
  },
  alchemy: {
    id: 'alchemy',
    name: 'Titration Bay: Synthesis Lab',
    coords: { x: 1, y: 2 },
    discipline: 'Alchemical Chemistry',
    description:
      'Glassware coils above luminous burettes. In the center, an Equilibrium Vat shifts between emerald and violet beside a fine Catalyst Matrix.',
    exits: {
      north: 'atrium'
    },
    phenomena: {
      equilibrium_vat: {
        id: 'equilibrium_vat',
        name: 'Equilibrium Vat',
        observationText:
          'Reagents oscillate until mixed in an exact 2:1 molar ratio, at which point precipitation halts in crystalline clarity.',
        measurement: 'Equilibrium constant K_eq = 1.8 × 10⁴'
      },
      catalyst_matrix: {
        id: 'catalyst_matrix',
        name: 'Catalyst Matrix',
        observationText:
          'Introducing a noble-metal surface accelerates reaction rate 400-fold without altering the final mass of the metal.',
        measurement: 'Activation barrier ΔE_a reduced by 64%'
      }
    },
    items: ['platinum_mesh', 'aether_vial'],
    anomaly: {
      id: 'acidic_ooze',
      name: 'Unbuffered Reagent Ooze',
      maxHp: 60,
      weakness: 'Alchemical Chemistry',
      description: 'A bubbling mass of hyper-reactive mana-solvent.'
    }
  },
  observatory: {
    id: 'observatory',
    name: 'Upper Aetheric Observatory',
    coords: { x: 2, y: 0 },
    discipline: 'Synthesis',
    requiresLawsCount: 2,
    description:
      'Beneath a retractable star-dome, the Great Aetheric Telescope tracks orbital mana tides. Brass resonance pillars await scholars who have comprehended multiple laws to initiate the Grand Convergence.',
    exits: {
      south: 'voltaic',
      west: 'optics'
    },
    phenomena: {
      aetheric_telescope: {
        id: 'aetheric_telescope',
        name: 'Great Aetheric Telescope',
        observationText:
          'Deep-space spectra reveal that stellar fusion and arcane resonance obey identical harmonic constants.',
        measurement: 'Cosmic Convergence Index: Ready for multi-law resonance'
      }
    },
    items: ['aether_vial'],
    anomaly: null
  }
};
