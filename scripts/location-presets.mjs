/**
 * Verified 3D location presets for DynamicStoryShort.
 * All character slots maintain >= 2.8 world-unit spacing to prevent clipping.
 * All interior camera presets are pre-verified inside ROOM_CAMERA_BOUNDS.
 */

export const LOCATION_PRESETS = {
  RobloxTown: {
    id: 'RobloxTown',
    label: 'Suburban Roblox Town Street (Exterior)',
    isInterior: false,
    slots: {
      center: {pos: [0, 0.02, 0.2], rotY: 0.1},
      left: {pos: [-3.0, 0.02, -1.2], rotY: 0.55},
      right: {pos: [3.0, 0.02, -1.2], rotY: -0.55},
      back: {pos: [0.5, 0.18, -5.2], rotY: 0.0},
    },
    bgSlots: [
      {pos: [-6.4, 0.02, -2.0], rotY: 0.5, pose: 'crossedArms', face: 'neutral'},
      {pos: [6.4, 0.02, -2.2], rotY: -0.6, pose: 'talk', face: 'happy'},
      {pos: [-4.6, 0.18, -6.4], rotY: 0.3, pose: 'idle', face: 'closedSmile'},
      {pos: [5.2, 0.18, -6.2], rotY: -0.3, pose: 'wave', face: 'happy'},
    ],
    cameras: {
      establishingWide: {
        start: {pos: [0.8, 4.4, 7.8], lookAt: [0, 2.0, -2.0], fov: 56},
        end: {pos: [-0.8, 4.1, 7.2], lookAt: [0, 2.0, -2.0], fov: 54},
      },
      centerMedium: {
        start: {pos: [1.3, 3.2, 5.8], lookAt: [0, 2.2, 0.2], fov: 50},
        end: {pos: [-0.9, 3.1, 5.4], lookAt: [0, 2.2, 0.2], fov: 49},
      },
      leftMedium: {
        start: {pos: [-0.8, 3.1, 4.4], lookAt: [-3.0, 2.2, -1.2], fov: 48},
        end: {pos: [-1.4, 3.0, 4.0], lookAt: [-3.0, 2.2, -1.2], fov: 47},
      },
      rightMedium: {
        start: {pos: [0.8, 3.1, 4.4], lookAt: [3.0, 2.2, -1.2], fov: 48},
        end: {pos: [1.4, 3.0, 4.0], lookAt: [3.0, 2.2, -1.2], fov: 47},
      },
    },
  },

  SchoolExterior: {
    id: 'SchoolExterior',
    label: 'Oakwood High School Courtyard (Exterior)',
    isInterior: false,
    slots: {
      center: {pos: [0, 0.02, 1.5], rotY: 0.08},
      left: {pos: [-3.1, 0.02, 0.2], rotY: 0.6},
      right: {pos: [3.1, 0.02, 0.2], rotY: -0.6},
      back: {pos: [0, 0.02, -3.5], rotY: 0.0},
    },
    bgSlots: [
      {pos: [-6.5, 0.02, -1.5], rotY: 0.5, pose: 'talk', face: 'happy'},
      {pos: [6.5, 0.02, -1.2], rotY: -0.5, pose: 'crossedArms', face: 'hmph'},
      {pos: [-4.5, 0.02, -5.0], rotY: 0.2, pose: 'idle', face: 'neutral'},
      {pos: [4.8, 0.02, -5.0], rotY: -0.2, pose: 'wave', face: 'closedSmile'},
    ],
    cameras: {
      establishingWide: {
        start: {pos: [1.0, 4.2, 9.2], lookAt: [0, 2.2, -1.5], fov: 56},
        end: {pos: [-1.0, 4.0, 8.6], lookAt: [0, 2.2, -1.5], fov: 54},
      },
      centerMedium: {
        start: {pos: [1.2, 3.1, 6.8], lookAt: [0, 2.2, 1.5], fov: 50},
        end: {pos: [-1.0, 3.0, 6.4], lookAt: [0, 2.2, 1.5], fov: 49},
      },
      leftMedium: {
        start: {pos: [-0.6, 3.0, 5.5], lookAt: [-3.1, 2.2, 0.2], fov: 48},
        end: {pos: [-1.2, 2.9, 5.0], lookAt: [-3.1, 2.2, 0.2], fov: 47},
      },
      rightMedium: {
        start: {pos: [0.6, 3.0, 5.5], lookAt: [3.1, 2.2, 0.2], fov: 48},
        end: {pos: [1.2, 2.9, 5.0], lookAt: [3.1, 2.2, 0.2], fov: 47},
      },
    },
  },

  SchoolHallway: {
    id: 'SchoolHallway',
    label: 'High School Locker Hallway (Interior)',
    isInterior: true,
    boundsKey: 'SchoolHallway',
    slots: {
      center: {pos: [0, 0, -2.0], rotY: 0.05},
      left: {pos: [-2.7, 0, -4.2], rotY: 0.55},
      right: {pos: [2.7, 0, -4.2], rotY: -0.55},
      back: {pos: [0, 0, -9.0], rotY: 0.0},
    },
    bgSlots: [
      {pos: [-2.8, 0, -10.5], rotY: 0.4, pose: 'talk', face: 'neutral'},
      {pos: [2.8, 0, -11.5], rotY: -0.4, pose: 'crossedArms', face: 'hmph'},
      {pos: [-2.6, 0, -16.5], rotY: 0.2, pose: 'idle', face: 'happy'},
      {pos: [2.4, 0, -17.5], rotY: -0.2, pose: 'wave', face: 'closedSmile'},
    ],
    cameras: {
      establishingWide: {
        start: {pos: [0.6, 3.4, 6.2], lookAt: [0, 2.1, -4.5], fov: 56},
        end: {pos: [-0.6, 3.3, 5.4], lookAt: [0, 2.1, -4.5], fov: 54},
      },
      centerMedium: {
        start: {pos: [1.1, 2.8, 3.6], lookAt: [0, 2.1, -2.0], fov: 50},
        end: {pos: [-0.9, 2.7, 3.2], lookAt: [0, 2.1, -2.0], fov: 49},
      },
      leftMedium: {
        start: {pos: [-0.4, 2.8, 1.8], lookAt: [-2.7, 2.1, -4.2], fov: 48},
        end: {pos: [-0.9, 2.7, 1.4], lookAt: [-2.7, 2.1, -4.2], fov: 47},
      },
      rightMedium: {
        start: {pos: [0.4, 2.8, 1.8], lookAt: [2.7, 2.1, -4.2], fov: 48},
        end: {pos: [0.9, 2.7, 1.4], lookAt: [2.7, 2.1, -4.2], fov: 47},
      },
    },
  },

  SchoolClassroom: {
    id: 'SchoolClassroom',
    label: 'School Classroom with Smartboard (Interior)',
    isInterior: true,
    boundsKey: 'SchoolClassroom',
    slots: {
      center: {pos: [0, 0, -3.5], rotY: 0.05},
      left: {pos: [-3.2, 0, -2.2], rotY: 0.45},
      right: {pos: [3.2, 0, -2.2], rotY: -0.45},
      back: {pos: [0, 0, -6.5], rotY: 0.0},
    },
    bgSlots: [
      {pos: [-5.8, 0, 2.2], rotY: 0.2, pose: 'sit', face: 'neutral'},
      {pos: [5.8, 0, 2.2], rotY: -0.2, pose: 'sit', face: 'ohMy'},
      {pos: [-5.8, 0, 5.8], rotY: 0.1, pose: 'sit', face: 'happy'},
      {pos: [5.8, 0, 5.8], rotY: -0.1, pose: 'sit', face: 'closedSmile'},
    ],
    cameras: {
      establishingWide: {
        start: {pos: [1.2, 3.8, 7.6], lookAt: [0, 2.2, -3.5], fov: 56},
        end: {pos: [-1.2, 3.6, 7.0], lookAt: [0, 2.2, -3.5], fov: 54},
      },
      centerMedium: {
        start: {pos: [1.4, 3.0, 2.8], lookAt: [0, 2.2, -3.5], fov: 50},
        end: {pos: [-1.0, 2.9, 2.4], lookAt: [0, 2.2, -3.5], fov: 49},
      },
      leftMedium: {
        start: {pos: [-0.8, 2.9, 3.4], lookAt: [-3.2, 2.1, -2.2], fov: 48},
        end: {pos: [-1.4, 2.8, 3.0], lookAt: [-3.2, 2.1, -2.2], fov: 47},
      },
      rightMedium: {
        start: {pos: [0.8, 2.9, 3.4], lookAt: [3.2, 2.1, -2.2], fov: 48},
        end: {pos: [1.4, 2.8, 3.0], lookAt: [3.2, 2.1, -2.2], fov: 47},
      },
    },
  },

  DanielBedroom: {
    id: 'DanielBedroom',
    label: 'Teen Bedroom at Night (Interior)',
    isInterior: true,
    boundsKey: 'DanielBedroom',
    slots: {
      center: {pos: [0, 0, -1.2], rotY: 0.08},
      left: {pos: [-2.8, 0, -2.6], rotY: 0.55},
      right: {pos: [2.8, 0, -2.6], rotY: -0.55},
      back: {pos: [0.4, 0, -5.0], rotY: 0.0},
    },
    bgSlots: [
      {pos: [-4.6, 0, -5.8], rotY: 0.4, pose: 'crossedArms', face: 'neutral'},
      {pos: [4.6, 0, -5.8], rotY: -0.5, pose: 'idle', face: 'hmph'},
      {pos: [4.2, 0, 1.8], rotY: -2.2, pose: 'shocked', face: 'ohMy'},
    ],
    cameras: {
      establishingWide: {
        start: {pos: [0.8, 3.4, 6.4], lookAt: [0, 2.1, -2.0], fov: 56},
        end: {pos: [-0.8, 3.3, 6.0], lookAt: [0, 2.1, -2.0], fov: 54},
      },
      centerMedium: {
        start: {pos: [1.2, 2.8, 4.4], lookAt: [0, 2.1, -1.2], fov: 50},
        end: {pos: [-1.0, 2.8, 4.0], lookAt: [0, 2.1, -1.2], fov: 49},
      },
      leftMedium: {
        start: {pos: [-0.4, 2.7, 3.0], lookAt: [-2.8, 2.0, -2.6], fov: 48},
        end: {pos: [-0.9, 2.7, 2.6], lookAt: [-2.8, 2.0, -2.6], fov: 47},
      },
      rightMedium: {
        start: {pos: [0.4, 2.7, 3.0], lookAt: [2.8, 2.0, -2.6], fov: 48},
        end: {pos: [0.9, 2.7, 2.6], lookAt: [2.8, 2.0, -2.6], fov: 47},
      },
    },
  },

  MansionInterior: {
    id: 'MansionInterior',
    label: 'Luxury Mansion Grand Hall (Interior)',
    isInterior: true,
    boundsKey: 'MansionInterior',
    slots: {
      center: {pos: [0, 0, 0.5], rotY: 0.06},
      left: {pos: [-3.2, 0, -1.5], rotY: 0.5},
      right: {pos: [3.2, 0, -1.5], rotY: -0.5},
      back: {pos: [0, 0, -5.2], rotY: 0.0},
    },
    bgSlots: [
      {pos: [-6.5, 0, -4.5], rotY: 0.6, pose: 'crossedArms', face: 'neutral'},
      {pos: [6.5, 0, -4.5], rotY: -0.6, pose: 'idle', face: 'hmph'},
      {pos: [-6.8, 0, 2.0], rotY: 1.1, pose: 'talk', face: 'happy'},
      {pos: [6.8, 0, 2.0], rotY: -1.1, pose: 'wave', face: 'closedSmile'},
    ],
    cameras: {
      establishingWide: {
        start: {pos: [1.2, 4.0, 7.6], lookAt: [0, 2.2, -1.5], fov: 56},
        end: {pos: [-1.2, 3.8, 7.2], lookAt: [0, 2.2, -1.5], fov: 54},
      },
      centerMedium: {
        start: {pos: [1.2, 3.0, 5.8], lookAt: [0, 2.1, 0.5], fov: 50},
        end: {pos: [-1.0, 2.9, 5.4], lookAt: [0, 2.1, 0.5], fov: 49},
      },
      leftMedium: {
        start: {pos: [-0.8, 2.9, 4.0], lookAt: [-3.2, 2.1, -1.5], fov: 48},
        end: {pos: [-1.4, 2.8, 3.6], lookAt: [-3.2, 2.1, -1.5], fov: 47},
      },
      rightMedium: {
        start: {pos: [0.8, 2.9, 4.0], lookAt: [3.2, 2.1, -1.5], fov: 48},
        end: {pos: [1.4, 2.8, 3.6], lookAt: [3.2, 2.1, -1.5], fov: 47},
      },
    },
  },

  VIPLounge: {
    id: 'VIPLounge',
    label: 'Neon VIP Arcade & Party Lounge (Interior)',
    isInterior: true,
    boundsKey: 'VIPLounge',
    slots: {
      center: {pos: [0, 0, 0.2], rotY: 0.08},
      left: {pos: [-3.0, 0, -1.8], rotY: 0.5},
      right: {pos: [3.0, 0, -1.8], rotY: -0.5},
      back: {pos: [0, 0, -5.2], rotY: 0.0},
    },
    bgSlots: [
      {pos: [-6.5, 0, -3.5], rotY: 0.6, pose: 'wave', face: 'happy'},
      {pos: [6.5, 0, -3.5], rotY: -0.6, pose: 'laugh', face: 'bigSmile'},
      {pos: [-6.2, 0, 2.4], rotY: 1.0, pose: 'crossedArms', face: 'smug'},
      {pos: [6.2, 0, 2.4], rotY: -1.0, pose: 'idle', face: 'closedSmile'},
    ],
    cameras: {
      establishingWide: {
        start: {pos: [1.0, 3.8, 7.6], lookAt: [0, 2.1, -1.5], fov: 56},
        end: {pos: [-1.0, 3.6, 7.0], lookAt: [0, 2.1, -1.5], fov: 54},
      },
      centerMedium: {
        start: {pos: [1.2, 3.0, 5.6], lookAt: [0, 2.1, 0.2], fov: 50},
        end: {pos: [-1.0, 2.9, 5.2], lookAt: [0, 2.1, 0.2], fov: 49},
      },
      leftMedium: {
        start: {pos: [-0.8, 2.9, 3.8], lookAt: [-3.0, 2.1, -1.8], fov: 48},
        end: {pos: [-1.4, 2.8, 3.4], lookAt: [-3.0, 2.1, -1.8], fov: 47},
      },
      rightMedium: {
        start: {pos: [0.8, 2.9, 3.8], lookAt: [3.0, 2.1, -1.8], fov: 48},
        end: {pos: [1.4, 2.8, 3.4], lookAt: [3.0, 2.1, -1.8], fov: 47},
      },
    },
  },

  MayorsVault: {
    id: 'MayorsVault',
    label: 'Secret Gold Vault (Interior)',
    isInterior: true,
    boundsKey: 'MayorsVault',
    slots: {
      center: {pos: [0, 0, 0.2], rotY: 0.05},
      left: {pos: [-3.2, 0, -1.8], rotY: 0.55},
      right: {pos: [3.2, 0, -1.8], rotY: -0.55},
      back: {pos: [0, 0, -5.2], rotY: 0.0},
    },
    bgSlots: [
      {pos: [-6.4, 0, -3.5], rotY: 0.5, pose: 'crossedArms', face: 'neutral'},
      {pos: [6.4, 0, -3.5], rotY: -0.5, pose: 'crossedArms', face: 'hmph'},
      {pos: [-6.2, 0, 2.8], rotY: 0.9, pose: 'shocked', face: 'woah'},
    ],
    cameras: {
      establishingWide: {
        start: {pos: [1.0, 3.9, 8.2], lookAt: [0, 2.2, -1.5], fov: 56},
        end: {pos: [-1.0, 3.7, 7.6], lookAt: [0, 2.2, -1.5], fov: 54},
      },
      centerMedium: {
        start: {pos: [1.2, 3.0, 5.8], lookAt: [0, 2.1, 0.2], fov: 50},
        end: {pos: [-1.0, 2.9, 5.4], lookAt: [0, 2.1, 0.2], fov: 49},
      },
      leftMedium: {
        start: {pos: [-0.8, 2.9, 3.8], lookAt: [-3.2, 2.1, -1.8], fov: 48},
        end: {pos: [-1.4, 2.8, 3.4], lookAt: [-3.2, 2.1, -1.8], fov: 47},
      },
      rightMedium: {
        start: {pos: [0.8, 2.9, 3.8], lookAt: [3.2, 2.1, -1.8], fov: 48},
        end: {pos: [1.4, 2.8, 3.4], lookAt: [3.2, 2.1, -1.8], fov: 47},
      },
    },
  },

  CelestialSanctuary: {
    id: 'CelestialSanctuary',
    label: 'Floating Celestial Marble Sanctuary (Exterior)',
    isInterior: false,
    slots: {
      center: {pos: [0, 0.05, 0.4], rotY: 0.06},
      left: {pos: [-3.2, 0.05, -1.4], rotY: 0.55},
      right: {pos: [3.2, 0.05, -1.4], rotY: -0.55},
      back: {pos: [0, 0.05, -5.2], rotY: 0.0},
    },
    bgSlots: [
      {pos: [-6.4, 0.05, -2.5], rotY: 0.5, pose: 'crossedArms', face: 'calmSmile'},
      {pos: [6.4, 0.05, -2.5], rotY: -0.5, pose: 'idle', face: 'neutral'},
      {pos: [-5.0, 0.05, -6.2], rotY: 0.3, pose: 'think', face: 'hmph'},
      {pos: [5.0, 0.05, -6.2], rotY: -0.3, pose: 'wave', face: 'happy'},
    ],
    cameras: {
      establishingWide: {
        start: {pos: [1.2, 4.4, 9.0], lookAt: [0, 2.3, -1.8], fov: 56},
        end: {pos: [-1.2, 4.2, 8.4], lookAt: [0, 2.3, -1.8], fov: 54},
      },
      centerMedium: {
        start: {pos: [1.2, 3.1, 6.0], lookAt: [0, 2.2, 0.4], fov: 50},
        end: {pos: [-1.0, 3.0, 5.6], lookAt: [0, 2.2, 0.4], fov: 49},
      },
      leftMedium: {
        start: {pos: [-0.8, 3.0, 4.2], lookAt: [-3.2, 2.2, -1.4], fov: 48},
        end: {pos: [-1.4, 2.9, 3.8], lookAt: [-3.2, 2.2, -1.4], fov: 47},
      },
      rightMedium: {
        start: {pos: [0.8, 3.0, 4.2], lookAt: [3.2, 2.2, -1.4], fov: 48},
        end: {pos: [1.4, 2.9, 3.8], lookAt: [3.2, 2.2, -1.4], fov: 47},
      },
    },
  },

  CrystalAbyss: {
    id: 'CrystalAbyss',
    label: 'Obsidian Crystal Abyss Cavern (Interior)',
    isInterior: true,
    boundsKey: 'CrystalAbyss',
    slots: {
      center: {pos: [0, 0.02, 0.4], rotY: 0.08},
      left: {pos: [-3.2, 0.02, -1.5], rotY: 0.52},
      right: {pos: [3.2, 0.02, -1.5], rotY: -0.52},
      back: {pos: [0, 0.02, -5.6], rotY: 0.0},
    },
    bgSlots: [
      {pos: [-6.6, 0.02, -3.5], rotY: 0.5, pose: 'crossedArms', face: 'scared'},
      {pos: [6.6, 0.02, -3.5], rotY: -0.5, pose: 'idle', face: 'ohMy'},
      {pos: [-5.8, 0.02, 3.2], rotY: 0.9, pose: 'shocked', face: 'woah'},
      {pos: [5.8, 0.02, 3.2], rotY: -0.9, pose: 'think', face: 'confused'},
    ],
    cameras: {
      establishingWide: {
        start: {pos: [1.2, 4.1, 8.6], lookAt: [0, 2.2, -2.0], fov: 56},
        end: {pos: [-1.2, 3.9, 8.0], lookAt: [0, 2.2, -2.0], fov: 54},
      },
      centerMedium: {
        start: {pos: [1.3, 3.0, 5.8], lookAt: [0, 2.1, 0.4], fov: 50},
        end: {pos: [-1.0, 2.9, 5.4], lookAt: [0, 2.1, 0.4], fov: 49},
      },
      leftMedium: {
        start: {pos: [-0.8, 2.9, 4.0], lookAt: [-3.2, 2.1, -1.5], fov: 48},
        end: {pos: [-1.4, 2.8, 3.6], lookAt: [-3.2, 2.1, -1.5], fov: 47},
      },
      rightMedium: {
        start: {pos: [0.8, 2.9, 4.0], lookAt: [3.2, 2.1, -1.5], fov: 48},
        end: {pos: [1.4, 2.8, 3.6], lookAt: [3.2, 2.1, -1.5], fov: 47},
      },
    },
  },

  SCPContainmentLab: {
    id: 'SCPContainmentLab',
    label: 'High-Security SCP Containment Lab (Interior)',
    isInterior: true,
    boundsKey: 'SCPContainmentLab',
    slots: {
      center: {pos: [0, 0.02, 0.4], rotY: 0.06},
      left: {pos: [-3.1, 0.02, -1.4], rotY: 0.55},
      right: {pos: [3.1, 0.02, -1.4], rotY: -0.55},
      back: {pos: [0, 0.02, -5.0], rotY: 0.0},
    },
    bgSlots: [
      {pos: [-6.4, 0.02, -3.2], rotY: 0.6, pose: 'crossedArms', face: 'neutral'},
      {pos: [6.4, 0.02, -3.2], rotY: -0.6, pose: 'talk', face: 'hmph'},
      {pos: [-6.0, 0.02, 3.0], rotY: 1.0, pose: 'shocked', face: 'ohMy'},
      {pos: [6.0, 0.02, 3.0], rotY: -1.0, pose: 'idle', face: 'scared'},
    ],
    cameras: {
      establishingWide: {
        start: {pos: [1.0, 3.9, 8.2], lookAt: [0, 2.2, -1.8], fov: 56},
        end: {pos: [-1.0, 3.7, 7.6], lookAt: [0, 2.2, -1.8], fov: 54},
      },
      centerMedium: {
        start: {pos: [1.2, 3.0, 5.8], lookAt: [0, 2.1, 0.4], fov: 50},
        end: {pos: [-1.0, 2.9, 5.4], lookAt: [0, 2.1, 0.4], fov: 49},
      },
      leftMedium: {
        start: {pos: [-0.8, 2.9, 3.8], lookAt: [-3.1, 2.1, -1.4], fov: 48},
        end: {pos: [-1.4, 2.8, 3.4], lookAt: [-3.1, 2.1, -1.4], fov: 47},
      },
      rightMedium: {
        start: {pos: [0.8, 2.9, 3.8], lookAt: [3.1, 2.1, -1.4], fov: 48},
        end: {pos: [1.4, 2.8, 3.4], lookAt: [3.1, 2.1, -1.4], fov: 47},
      },
    },
  },

  CyberNeonArena: {
    id: 'CyberNeonArena',
    label: 'Cyberpunk Neon Rooftop Arena (Exterior)',
    isInterior: false,
    slots: {
      center: {pos: [0, 0.02, 0.4], rotY: 0.08},
      left: {pos: [-3.2, 0.02, -1.4], rotY: 0.55},
      right: {pos: [3.2, 0.02, -1.4], rotY: -0.55},
      back: {pos: [0, 0.02, -5.2], rotY: 0.0},
    },
    bgSlots: [
      {pos: [-6.5, 0.02, -2.6], rotY: 0.6, pose: 'crossedArms', face: 'smug'},
      {pos: [6.5, 0.02, -2.6], rotY: -0.6, pose: 'talk', face: 'neutral'},
      {pos: [-5.6, 0.02, 3.2], rotY: 0.9, pose: 'wave', face: 'happy'},
      {pos: [5.6, 0.02, 3.2], rotY: -0.9, pose: 'idle', face: 'hmph'},
    ],
    cameras: {
      establishingWide: {
        start: {pos: [1.2, 4.3, 8.8], lookAt: [0, 2.2, -1.8], fov: 56},
        end: {pos: [-1.2, 4.1, 8.2], lookAt: [0, 2.2, -1.8], fov: 54},
      },
      centerMedium: {
        start: {pos: [1.2, 3.1, 6.0], lookAt: [0, 2.2, 0.4], fov: 50},
        end: {pos: [-1.0, 3.0, 5.6], lookAt: [0, 2.2, 0.4], fov: 49},
      },
      leftMedium: {
        start: {pos: [-0.8, 3.0, 4.2], lookAt: [-3.2, 2.2, -1.4], fov: 48},
        end: {pos: [-1.4, 2.9, 3.8], lookAt: [-3.2, 2.2, -1.4], fov: 47},
      },
      rightMedium: {
        start: {pos: [0.8, 3.0, 4.2], lookAt: [3.2, 2.2, -1.4], fov: 48},
        end: {pos: [1.4, 2.9, 3.8], lookAt: [3.2, 2.2, -1.4], fov: 47},
      },
    },
  },

  ShadowForest: {
    id: 'ShadowForest',
    label: 'Runic Shadow Forest Clearing (Exterior)',
    isInterior: false,
    slots: {
      center: {pos: [0, 0.02, 0.4], rotY: 0.08},
      left: {pos: [-3.1, 0.02, -1.4], rotY: 0.55},
      right: {pos: [3.1, 0.02, -1.4], rotY: -0.55},
      back: {pos: [0, 0.02, -5.0], rotY: 0.0},
    },
    bgSlots: [
      {pos: [-6.4, 0.02, -2.0], rotY: 0.5, pose: 'scared', face: 'ohMy'},
      {pos: [6.4, 0.02, -2.0], rotY: -0.5, pose: 'crossedArms', face: 'neutral'},
      {pos: [-5.2, 0.02, 3.4], rotY: 0.8, pose: 'think', face: 'confused'},
      {pos: [5.2, 0.02, 3.4], rotY: -0.8, pose: 'idle', face: 'hmph'},
    ],
    cameras: {
      establishingWide: {
        start: {pos: [1.2, 4.2, 8.6], lookAt: [0, 2.2, -1.8], fov: 56},
        end: {pos: [-1.2, 4.0, 8.0], lookAt: [0, 2.2, -1.8], fov: 54},
      },
      centerMedium: {
        start: {pos: [1.2, 3.1, 5.8], lookAt: [0, 2.2, 0.4], fov: 50},
        end: {pos: [-1.0, 3.0, 5.4], lookAt: [0, 2.2, 0.4], fov: 49},
      },
      leftMedium: {
        start: {pos: [-0.8, 3.0, 4.0], lookAt: [-3.1, 2.2, -1.4], fov: 48},
        end: {pos: [-1.4, 2.9, 3.6], lookAt: [-3.1, 2.2, -1.4], fov: 47},
      },
      rightMedium: {
        start: {pos: [0.8, 3.0, 4.0], lookAt: [3.1, 2.2, -1.4], fov: 48},
        end: {pos: [1.4, 2.9, 3.6], lookAt: [3.1, 2.2, -1.4], fov: 47},
      },
    },
  },

  SchoolBasement: {
    id: 'SchoolBasement',
    label: 'Creepy School Basement (Interior)',
    isInterior: true,
    boundsKey: 'SchoolBasement',
    slots: {
      center: {pos: [0, 0.02, 0.2], rotY: 0.06},
      left: {pos: [-3.0, 0.02, -1.6], rotY: 0.55},
      right: {pos: [3.0, 0.02, -1.6], rotY: -0.55},
      back: {pos: [0, 0.02, -5.2], rotY: 0.0},
    },
    bgSlots: [
      {pos: [-6.2, 0.02, -3.5], rotY: 0.5, pose: 'scared', face: 'ohMy'},
      {pos: [6.2, 0.02, -3.5], rotY: -0.5, pose: 'crossedArms', face: 'neutral'},
      {pos: [-5.8, 0.02, 2.8], rotY: 0.9, pose: 'idle', face: 'hmph'},
    ],
    cameras: {
      establishingWide: {
        start: {pos: [1.0, 3.8, 7.8], lookAt: [0, 2.1, -1.6], fov: 56},
        end: {pos: [-1.0, 3.6, 7.2], lookAt: [0, 2.1, -1.6], fov: 54},
      },
      centerMedium: {
        start: {pos: [1.2, 2.9, 5.6], lookAt: [0, 2.1, 0.2], fov: 50},
        end: {pos: [-1.0, 2.8, 5.2], lookAt: [0, 2.1, 0.2], fov: 49},
      },
      leftMedium: {
        start: {pos: [-0.7, 2.9, 3.8], lookAt: [-3.0, 2.1, -1.6], fov: 48},
        end: {pos: [-1.3, 2.8, 3.4], lookAt: [-3.0, 2.1, -1.6], fov: 47},
      },
      rightMedium: {
        start: {pos: [0.7, 2.9, 3.8], lookAt: [3.0, 2.1, -1.6], fov: 48},
        end: {pos: [1.3, 2.8, 3.4], lookAt: [3.0, 2.1, -1.6], fov: 47},
      },
    },
  },

  BakeryInterior: {
    id: 'BakeryInterior',
    label: 'Cozy Midnight Bakery (Interior)',
    isInterior: true,
    boundsKey: 'BakeryInterior',
    slots: {
      center: {pos: [0, 0.02, 1.5], rotY: 0.08},
      left: {pos: [-3.0, 0.02, 0.0], rotY: 0.5},
      right: {pos: [3.0, 0.02, 0.0], rotY: -0.5},
      back: {pos: [0, 0.02, -3.5], rotY: 0.0},
    },
    bgSlots: [
      {pos: [-5.6, 0.02, -2.5], rotY: 0.4, pose: 'talk', face: 'happy'},
      {pos: [5.6, 0.02, -2.5], rotY: -0.4, pose: 'crossedArms', face: 'closedSmile'},
      {pos: [-5.4, 0.02, 4.5], rotY: 0.8, pose: 'wave', face: 'bigSmile'},
    ],
    cameras: {
      establishingWide: {
        start: {pos: [1.0, 3.8, 9.2], lookAt: [0, 2.1, 0.0], fov: 56},
        end: {pos: [-1.0, 3.6, 8.6], lookAt: [0, 2.1, 0.0], fov: 54},
      },
      centerMedium: {
        start: {pos: [1.2, 2.9, 6.8], lookAt: [0, 2.1, 1.5], fov: 50},
        end: {pos: [-1.0, 2.8, 6.4], lookAt: [0, 2.1, 1.5], fov: 49},
      },
      leftMedium: {
        start: {pos: [-0.7, 2.9, 5.2], lookAt: [-3.0, 2.1, 0.0], fov: 48},
        end: {pos: [-1.3, 2.8, 4.8], lookAt: [-3.0, 2.1, 0.0], fov: 47},
      },
      rightMedium: {
        start: {pos: [0.7, 2.9, 5.2], lookAt: [3.0, 2.1, 0.0], fov: 48},
        end: {pos: [1.3, 2.8, 4.8], lookAt: [3.0, 2.1, 0.0], fov: 47},
      },
    },
  },

  MansionNeighborhood: {
    id: 'MansionNeighborhood',
    label: 'Luxury Mansion Gates & Street (Exterior)',
    isInterior: false,
    slots: {
      center: {pos: [0, 0.02, 1.2], rotY: 0.08},
      left: {pos: [-3.1, 0.02, -0.4], rotY: 0.55},
      right: {pos: [3.1, 0.02, -0.4], rotY: -0.55},
      back: {pos: [0, 0.02, -4.5], rotY: 0.0},
    },
    bgSlots: [
      {pos: [-6.4, 0.02, -1.8], rotY: 0.5, pose: 'crossedArms', face: 'smug'},
      {pos: [6.4, 0.02, -1.8], rotY: -0.5, pose: 'talk', face: 'happy'},
      {pos: [-5.2, 0.02, 3.8], rotY: 0.8, pose: 'wave', face: 'closedSmile'},
    ],
    cameras: {
      establishingWide: {
        start: {pos: [1.1, 4.2, 9.0], lookAt: [0, 2.2, -1.2], fov: 56},
        end: {pos: [-1.1, 4.0, 8.4], lookAt: [0, 2.2, -1.2], fov: 54},
      },
      centerMedium: {
        start: {pos: [1.2, 3.1, 6.4], lookAt: [0, 2.2, 1.2], fov: 50},
        end: {pos: [-1.0, 3.0, 6.0], lookAt: [0, 2.2, 1.2], fov: 49},
      },
      leftMedium: {
        start: {pos: [-0.8, 3.0, 4.8], lookAt: [-3.1, 2.2, -0.4], fov: 48},
        end: {pos: [-1.4, 2.9, 4.4], lookAt: [-3.1, 2.2, -0.4], fov: 47},
      },
      rightMedium: {
        start: {pos: [0.8, 3.0, 4.8], lookAt: [3.1, 2.2, -0.4], fov: 48},
        end: {pos: [1.4, 2.9, 4.4], lookAt: [3.1, 2.2, -0.4], fov: 47},
      },
    },
  },

  SecretAuraFarm: {
    id: 'SecretAuraFarm',
    label: 'Secret Underground Aura Farm (Interior)',
    isInterior: true,
    boundsKey: 'SecretAuraFarm',
    slots: {
      center: {pos: [0, 0.02, 0.2], rotY: 0.08},
      left: {pos: [-3.1, 0.02, -1.6], rotY: 0.52},
      right: {pos: [3.1, 0.02, -1.6], rotY: -0.52},
      back: {pos: [0, 0.02, -5.2], rotY: 0.0},
    },
    bgSlots: [
      {pos: [-6.4, 0.02, -3.2], rotY: 0.5, pose: 'think', face: 'woah'},
      {pos: [6.4, 0.02, -3.2], rotY: -0.5, pose: 'crossedArms', face: 'smug'},
      {pos: [-6.0, 0.02, 2.8], rotY: 0.9, pose: 'idle', face: 'neutral'},
    ],
    cameras: {
      establishingWide: {
        start: {pos: [1.0, 3.9, 8.2], lookAt: [0, 2.2, -1.6], fov: 56},
        end: {pos: [-1.0, 3.7, 7.6], lookAt: [0, 2.2, -1.6], fov: 54},
      },
      centerMedium: {
        start: {pos: [1.2, 3.0, 5.8], lookAt: [0, 2.1, 0.2], fov: 50},
        end: {pos: [-1.0, 2.9, 5.4], lookAt: [0, 2.1, 0.2], fov: 49},
      },
      leftMedium: {
        start: {pos: [-0.8, 2.9, 3.8], lookAt: [-3.1, 2.1, -1.6], fov: 48},
        end: {pos: [-1.4, 2.8, 3.4], lookAt: [-3.1, 2.1, -1.6], fov: 47},
      },
      rightMedium: {
        start: {pos: [0.8, 2.9, 3.8], lookAt: [3.1, 2.1, -1.6], fov: 48},
        end: {pos: [1.4, 2.8, 3.4], lookAt: [3.1, 2.1, -1.6], fov: 47},
      },
    },
  },

  SecretSleepBunker: {
    id: 'SecretSleepBunker',
    label: 'Hidden Underground Bunker (Interior)',
    isInterior: true,
    boundsKey: 'SecretSleepBunker',
    slots: {
      center: {pos: [0, 0.02, 0.2], rotY: 0.08},
      left: {pos: [-3.1, 0.02, -1.6], rotY: 0.52},
      right: {pos: [3.1, 0.02, -1.6], rotY: -0.52},
      back: {pos: [0, 0.02, -5.2], rotY: 0.0},
    },
    bgSlots: [
      {pos: [-6.4, 0.02, -3.2], rotY: 0.5, pose: 'crossedArms', face: 'neutral'},
      {pos: [6.4, 0.02, -3.2], rotY: -0.5, pose: 'idle', face: 'hmph'},
      {pos: [-6.0, 0.02, 2.8], rotY: 0.9, pose: 'wave', face: 'happy'},
    ],
    cameras: {
      establishingWide: {
        start: {pos: [1.0, 3.9, 8.2], lookAt: [0, 2.2, -1.6], fov: 56},
        end: {pos: [-1.0, 3.7, 7.6], lookAt: [0, 2.2, -1.6], fov: 54},
      },
      centerMedium: {
        start: {pos: [1.2, 3.0, 5.8], lookAt: [0, 2.1, 0.2], fov: 50},
        end: {pos: [-1.0, 2.9, 5.4], lookAt: [0, 2.1, 0.2], fov: 49},
      },
      leftMedium: {
        start: {pos: [-0.8, 2.9, 3.8], lookAt: [-3.1, 2.1, -1.6], fov: 48},
        end: {pos: [-1.4, 2.8, 3.4], lookAt: [-3.1, 2.1, -1.6], fov: 47},
      },
      rightMedium: {
        start: {pos: [0.8, 2.9, 3.8], lookAt: [3.1, 2.1, -1.6], fov: 48},
        end: {pos: [1.4, 2.8, 3.4], lookAt: [3.1, 2.1, -1.6], fov: 47},
      },
    },
  },
};

export const LOCATION_IDS = Object.keys(LOCATION_PRESETS);
