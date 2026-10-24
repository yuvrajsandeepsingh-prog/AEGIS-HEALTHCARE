import * as THREE from 'three';
import { getStructureById } from '../services/anatomyService';

export interface CurveSpec {
  id: string;
  points: THREE.Vector3[];
  radius: number;
  radialSegments?: number;
  color?: string | number;
  system: 'nervous' | 'cardiovascular';
  vesselType?: 'artery' | 'vein';
}

// ============================================================================
// 1. ANATOMICAL NERVOUS SYSTEM NETWORK (Connected Neural Topology)
// ============================================================================
export const NERVE_CURVE_SPECS: CurveSpec[] = [
  // --- Central Brainstem & Spinal Cord ---
  {
    id: 'spinal-cord',
    points: [
      new THREE.Vector3(0.0, 1.82, -0.01),
      new THREE.Vector3(0.0, 1.68, -0.03),
      new THREE.Vector3(0.0, 1.45, -0.05),
      new THREE.Vector3(0.0, 1.15, -0.05),
      new THREE.Vector3(0.0, 0.85, -0.04),
      new THREE.Vector3(0.0, 0.55, -0.03),
      new THREE.Vector3(0.0, 0.38, -0.02)
    ],
    radius: 0.018,
    system: 'nervous'
  },
  {
    id: 'cauda-equina',
    points: [
      new THREE.Vector3(0.0, 0.38, -0.02),
      new THREE.Vector3(0.0, 0.22, -0.02),
      new THREE.Vector3(0.0, 0.08, 0.0)
    ],
    radius: 0.014,
    system: 'nervous'
  },

  // --- Cervical & Brachial Plexus -> Arms (Right Arm) ---
  {
    id: 'cervical-plexus',
    points: [
      new THREE.Vector3(0.0, 1.62, -0.03),
      new THREE.Vector3(0.04, 1.58, -0.01),
      new THREE.Vector3(0.08, 1.52, 0.01),
      new THREE.Vector3(0.06, 1.66, 0.02)
    ],
    radius: 0.007,
    system: 'nervous'
  },
  {
    id: 'brachial-plexus',
    points: [
      new THREE.Vector3(0.0, 1.42, -0.04),
      new THREE.Vector3(0.06, 1.38, -0.01),
      new THREE.Vector3(0.14, 1.33, 0.01),
      new THREE.Vector3(0.22, 1.25, -0.01)
    ],
    radius: 0.011,
    system: 'nervous'
  },
  {
    id: 'radial-nerve',
    points: [
      new THREE.Vector3(0.22, 1.25, -0.01),
      new THREE.Vector3(0.30, 1.15, -0.03),
      new THREE.Vector3(0.38, 0.98, -0.04),
      new THREE.Vector3(0.44, 0.80, -0.02),
      new THREE.Vector3(0.50, 0.65, 0.01),
      new THREE.Vector3(0.53, 0.52, 0.02)
    ],
    radius: 0.006,
    system: 'nervous'
  },
  {
    id: 'median-nerve',
    points: [
      new THREE.Vector3(0.22, 1.25, -0.01),
      new THREE.Vector3(0.28, 1.12, 0.01),
      new THREE.Vector3(0.36, 0.92, 0.01),
      new THREE.Vector3(0.42, 0.75, 0.02),
      new THREE.Vector3(0.48, 0.60, 0.02),
      new THREE.Vector3(0.52, 0.50, 0.03)
    ],
    radius: 0.006,
    system: 'nervous'
  },
  {
    id: 'ulnar-nerve',
    points: [
      new THREE.Vector3(0.22, 1.25, -0.01),
      new THREE.Vector3(0.29, 1.10, -0.02),
      new THREE.Vector3(0.37, 0.90, -0.03),
      new THREE.Vector3(0.43, 0.72, -0.01),
      new THREE.Vector3(0.49, 0.58, 0.0),
      new THREE.Vector3(0.54, 0.48, 0.01)
    ],
    radius: 0.005,
    system: 'nervous'
  },

  // --- Cervical & Brachial Plexus -> Left Arm ---
  {
    id: 'brachial-plexus',
    points: [
      new THREE.Vector3(0.0, 1.42, -0.04),
      new THREE.Vector3(-0.06, 1.38, -0.01),
      new THREE.Vector3(-0.14, 1.33, 0.01),
      new THREE.Vector3(-0.22, 1.25, -0.01)
    ],
    radius: 0.011,
    system: 'nervous'
  },
  {
    id: 'radial-nerve',
    points: [
      new THREE.Vector3(-0.22, 1.25, -0.01),
      new THREE.Vector3(-0.30, 1.15, -0.03),
      new THREE.Vector3(-0.38, 0.98, -0.04),
      new THREE.Vector3(-0.44, 0.80, -0.02),
      new THREE.Vector3(-0.50, 0.65, 0.01),
      new THREE.Vector3(-0.53, 0.52, 0.02)
    ],
    radius: 0.006,
    system: 'nervous'
  },
  {
    id: 'median-nerve',
    points: [
      new THREE.Vector3(-0.22, 1.25, -0.01),
      new THREE.Vector3(-0.28, 1.12, 0.01),
      new THREE.Vector3(-0.36, 0.92, 0.01),
      new THREE.Vector3(-0.42, 0.75, 0.02),
      new THREE.Vector3(-0.48, 0.60, 0.02),
      new THREE.Vector3(-0.52, 0.50, 0.03)
    ],
    radius: 0.006,
    system: 'nervous'
  },

  // --- Thoracic & Intercostal Nerves (Ribcage / Torso) ---
  {
    id: 'intercostal-nerves',
    points: [
      new THREE.Vector3(0.0, 1.32, -0.05),
      new THREE.Vector3(0.08, 1.30, -0.01),
      new THREE.Vector3(0.14, 1.27, 0.04),
      new THREE.Vector3(0.12, 1.25, 0.07)
    ],
    radius: 0.005,
    system: 'nervous'
  },
  {
    id: 'intercostal-nerves',
    points: [
      new THREE.Vector3(0.0, 1.32, -0.05),
      new THREE.Vector3(-0.08, 1.30, -0.01),
      new THREE.Vector3(-0.14, 1.27, 0.04),
      new THREE.Vector3(-0.12, 1.25, 0.07)
    ],
    radius: 0.005,
    system: 'nervous'
  },
  {
    id: 'intercostal-nerves',
    points: [
      new THREE.Vector3(0.0, 1.18, -0.05),
      new THREE.Vector3(0.10, 1.16, 0.0),
      new THREE.Vector3(0.16, 1.13, 0.05),
      new THREE.Vector3(0.13, 1.10, 0.08)
    ],
    radius: 0.005,
    system: 'nervous'
  },
  {
    id: 'intercostal-nerves',
    points: [
      new THREE.Vector3(0.0, 1.18, -0.05),
      new THREE.Vector3(-0.10, 1.16, 0.0),
      new THREE.Vector3(-0.16, 1.13, 0.05),
      new THREE.Vector3(-0.13, 1.10, 0.08)
    ],
    radius: 0.005,
    system: 'nervous'
  },
  {
    id: 'vagus-nerve',
    points: [
      new THREE.Vector3(0.02, 1.75, -0.01),
      new THREE.Vector3(0.03, 1.55, 0.01),
      new THREE.Vector3(0.02, 1.32, 0.04),
      new THREE.Vector3(0.01, 1.12, 0.05),
      new THREE.Vector3(0.02, 0.85, 0.03)
    ],
    radius: 0.006,
    system: 'nervous'
  },

  // --- Lumbosacral Plexus -> Lower Extremities (Right Leg) ---
  {
    id: 'lumbar-plexus',
    points: [
      new THREE.Vector3(0.0, 0.55, -0.03),
      new THREE.Vector3(0.05, 0.48, -0.02),
      new THREE.Vector3(0.10, 0.38, 0.0)
    ],
    radius: 0.009,
    system: 'nervous'
  },
  {
    id: 'femoral-nerve',
    points: [
      new THREE.Vector3(0.10, 0.38, 0.0),
      new THREE.Vector3(0.13, 0.22, 0.04),
      new THREE.Vector3(0.15, -0.10, 0.05),
      new THREE.Vector3(0.16, -0.45, 0.03),
      new THREE.Vector3(0.15, -0.72, 0.02)
    ],
    radius: 0.007,
    system: 'nervous'
  },
  {
    id: 'sciatic-nerve',
    points: [
      new THREE.Vector3(0.0, 0.38, -0.02),
      new THREE.Vector3(0.08, 0.28, -0.04),
      new THREE.Vector3(0.14, 0.12, -0.05),
      new THREE.Vector3(0.16, -0.15, -0.04),
      new THREE.Vector3(0.16, -0.52, -0.03)
    ],
    radius: 0.011,
    system: 'nervous'
  },
  {
    id: 'tibial-nerve',
    points: [
      new THREE.Vector3(0.16, -0.52, -0.03),
      new THREE.Vector3(0.15, -0.75, -0.03),
      new THREE.Vector3(0.14, -1.15, -0.02),
      new THREE.Vector3(0.13, -1.55, -0.01),
      new THREE.Vector3(0.12, -1.82, 0.02)
    ],
    radius: 0.006,
    system: 'nervous'
  },
  {
    id: 'common-peroneal-nerve',
    points: [
      new THREE.Vector3(0.16, -0.52, -0.03),
      new THREE.Vector3(0.18, -0.68, -0.01),
      new THREE.Vector3(0.18, -1.05, 0.03),
      new THREE.Vector3(0.16, -1.48, 0.04),
      new THREE.Vector3(0.14, -1.85, 0.06)
    ],
    radius: 0.005,
    system: 'nervous'
  },

  // --- Lumbosacral Plexus -> Lower Extremities (Left Leg) ---
  {
    id: 'lumbar-plexus',
    points: [
      new THREE.Vector3(0.0, 0.55, -0.03),
      new THREE.Vector3(-0.05, 0.48, -0.02),
      new THREE.Vector3(-0.10, 0.38, 0.0)
    ],
    radius: 0.009,
    system: 'nervous'
  },
  {
    id: 'femoral-nerve',
    points: [
      new THREE.Vector3(-0.10, 0.38, 0.0),
      new THREE.Vector3(-0.13, 0.22, 0.04),
      new THREE.Vector3(-0.15, -0.10, 0.05),
      new THREE.Vector3(-0.16, -0.45, 0.03),
      new THREE.Vector3(-0.15, -0.72, 0.02)
    ],
    radius: 0.007,
    system: 'nervous'
  },
  {
    id: 'sciatic-nerve',
    points: [
      new THREE.Vector3(0.0, 0.38, -0.02),
      new THREE.Vector3(-0.08, 0.28, -0.04),
      new THREE.Vector3(-0.14, 0.12, -0.05),
      new THREE.Vector3(-0.16, -0.15, -0.04),
      new THREE.Vector3(-0.16, -0.52, -0.03)
    ],
    radius: 0.011,
    system: 'nervous'
  },
  {
    id: 'tibial-nerve',
    points: [
      new THREE.Vector3(-0.16, -0.52, -0.03),
      new THREE.Vector3(-0.15, -0.75, -0.03),
      new THREE.Vector3(-0.14, -1.15, -0.02),
      new THREE.Vector3(-0.13, -1.55, -0.01),
      new THREE.Vector3(-0.12, -1.82, 0.02)
    ],
    radius: 0.006,
    system: 'nervous'
  },
  {
    id: 'common-peroneal-nerve',
    points: [
      new THREE.Vector3(-0.16, -0.52, -0.03),
      new THREE.Vector3(-0.18, -0.68, -0.01),
      new THREE.Vector3(-0.18, -1.05, 0.03),
      new THREE.Vector3(-0.16, -1.48, 0.04),
      new THREE.Vector3(-0.14, -1.85, 0.06)
    ],
    radius: 0.005,
    system: 'nervous'
  }
];

// ============================================================================
// 2. ANATOMICAL CARDIOVASCULAR SYSTEM NETWORK (Systemic Arteries & Veins)
// ============================================================================
export const VESSEL_CURVE_SPECS: CurveSpec[] = [
  // --- ARTERIES (Restrained Medical Red `#dc2626`) ---
  {
    id: 'ascending-aorta',
    points: [
      new THREE.Vector3(-0.02, 1.20, 0.06),
      new THREE.Vector3(-0.02, 1.34, 0.06),
      new THREE.Vector3(-0.01, 1.40, 0.05)
    ],
    radius: 0.016,
    system: 'cardiovascular',
    vesselType: 'artery'
  },
  {
    id: 'aortic-arch',
    points: [
      new THREE.Vector3(-0.01, 1.40, 0.05),
      new THREE.Vector3(0.0, 1.44, 0.02),
      new THREE.Vector3(0.01, 1.38, -0.02)
    ],
    radius: 0.015,
    system: 'cardiovascular',
    vesselType: 'artery'
  },
  {
    id: 'descending-aorta',
    points: [
      new THREE.Vector3(0.01, 1.38, -0.02),
      new THREE.Vector3(0.01, 1.10, -0.03),
      new THREE.Vector3(0.01, 0.80, -0.03),
      new THREE.Vector3(0.0, 0.50, -0.02)
    ],
    radius: 0.014,
    system: 'cardiovascular',
    vesselType: 'artery'
  },
  {
    id: 'carotid-arteries',
    points: [
      new THREE.Vector3(-0.01, 1.40, 0.05),
      new THREE.Vector3(0.04, 1.50, 0.03),
      new THREE.Vector3(0.05, 1.68, 0.02),
      new THREE.Vector3(0.05, 1.88, 0.01)
    ],
    radius: 0.009,
    system: 'cardiovascular',
    vesselType: 'artery'
  },
  {
    id: 'carotid-arteries',
    points: [
      new THREE.Vector3(-0.01, 1.40, 0.05),
      new THREE.Vector3(-0.04, 1.50, 0.03),
      new THREE.Vector3(-0.05, 1.68, 0.02),
      new THREE.Vector3(-0.05, 1.88, 0.01)
    ],
    radius: 0.009,
    system: 'cardiovascular',
    vesselType: 'artery'
  },
  // Subclavian & Brachial & Radial/Ulnar Arteries (Right Arm)
  {
    id: 'subclavian-arteries',
    points: [
      new THREE.Vector3(-0.01, 1.40, 0.05),
      new THREE.Vector3(0.12, 1.38, 0.01),
      new THREE.Vector3(0.24, 1.30, -0.02)
    ],
    radius: 0.010,
    system: 'cardiovascular',
    vesselType: 'artery'
  },
  {
    id: 'brachial-arteries',
    points: [
      new THREE.Vector3(0.24, 1.30, -0.02),
      new THREE.Vector3(0.33, 1.15, -0.03),
      new THREE.Vector3(0.42, 0.95, -0.02)
    ],
    radius: 0.008,
    system: 'cardiovascular',
    vesselType: 'artery'
  },
  {
    id: 'radial-arteries',
    points: [
      new THREE.Vector3(0.42, 0.95, -0.02),
      new THREE.Vector3(0.48, 0.75, 0.01),
      new THREE.Vector3(0.53, 0.55, 0.02)
    ],
    radius: 0.006,
    system: 'cardiovascular',
    vesselType: 'artery'
  },
  {
    id: 'ulnar-arteries',
    points: [
      new THREE.Vector3(0.42, 0.95, -0.02),
      new THREE.Vector3(0.46, 0.74, -0.01),
      new THREE.Vector3(0.51, 0.54, 0.01)
    ],
    radius: 0.006,
    system: 'cardiovascular',
    vesselType: 'artery'
  },
  // Subclavian & Brachial & Radial/Ulnar Arteries (Left Arm)
  {
    id: 'subclavian-arteries',
    points: [
      new THREE.Vector3(-0.01, 1.40, 0.05),
      new THREE.Vector3(-0.12, 1.38, 0.01),
      new THREE.Vector3(-0.24, 1.30, -0.02)
    ],
    radius: 0.010,
    system: 'cardiovascular',
    vesselType: 'artery'
  },
  {
    id: 'brachial-arteries',
    points: [
      new THREE.Vector3(-0.24, 1.30, -0.02),
      new THREE.Vector3(-0.33, 1.15, -0.03),
      new THREE.Vector3(-0.42, 0.95, -0.02)
    ],
    radius: 0.008,
    system: 'cardiovascular',
    vesselType: 'artery'
  },
  {
    id: 'radial-arteries',
    points: [
      new THREE.Vector3(-0.42, 0.95, -0.02),
      new THREE.Vector3(-0.48, 0.75, 0.01),
      new THREE.Vector3(-0.53, 0.55, 0.02)
    ],
    radius: 0.006,
    system: 'cardiovascular',
    vesselType: 'artery'
  },

  // Splanchnic & Renal Arteries
  {
    id: 'celiac-trunk',
    points: [
      new THREE.Vector3(0.01, 0.85, -0.03),
      new THREE.Vector3(0.03, 0.82, 0.02),
      new THREE.Vector3(0.06, 0.80, 0.04)
    ],
    radius: 0.008,
    system: 'cardiovascular',
    vesselType: 'artery'
  },
  {
    id: 'hepatic-artery',
    points: [
      new THREE.Vector3(0.06, 0.80, 0.04),
      new THREE.Vector3(0.08, 0.78, 0.05)
    ],
    radius: 0.006,
    system: 'cardiovascular',
    vesselType: 'artery'
  },
  {
    id: 'renal-arteries',
    points: [
      new THREE.Vector3(0.01, 0.70, -0.03),
      new THREE.Vector3(0.06, 0.68, -0.06)
    ],
    radius: 0.007,
    system: 'cardiovascular',
    vesselType: 'artery'
  },
  {
    id: 'renal-arteries',
    points: [
      new THREE.Vector3(0.01, 0.70, -0.03),
      new THREE.Vector3(-0.06, 0.68, -0.06)
    ],
    radius: 0.007,
    system: 'cardiovascular',
    vesselType: 'artery'
  },

  // Lower Extremity Arteries (Iliac -> Femoral -> Tibial - Right & Left)
  {
    id: 'common-iliac-arteries',
    points: [
      new THREE.Vector3(0.0, 0.50, -0.02),
      new THREE.Vector3(0.06, 0.38, 0.01),
      new THREE.Vector3(0.12, 0.22, 0.03)
    ],
    radius: 0.010,
    system: 'cardiovascular',
    vesselType: 'artery'
  },
  {
    id: 'femoral-arteries',
    points: [
      new THREE.Vector3(0.12, 0.22, 0.03),
      new THREE.Vector3(0.15, -0.10, 0.05),
      new THREE.Vector3(0.16, -0.50, 0.02)
    ],
    radius: 0.009,
    system: 'cardiovascular',
    vesselType: 'artery'
  },
  {
    id: 'popliteal-arteries',
    points: [
      new THREE.Vector3(0.16, -0.50, 0.02),
      new THREE.Vector3(0.15, -0.75, -0.03),
      new THREE.Vector3(0.14, -1.05, -0.02)
    ],
    radius: 0.007,
    system: 'cardiovascular',
    vesselType: 'artery'
  },
  {
    id: 'anterior-tibial-arteries',
    points: [
      new THREE.Vector3(0.14, -1.05, -0.02),
      new THREE.Vector3(0.15, -1.45, 0.03),
      new THREE.Vector3(0.14, -1.82, 0.05)
    ],
    radius: 0.005,
    system: 'cardiovascular',
    vesselType: 'artery'
  },
  {
    id: 'common-iliac-arteries',
    points: [
      new THREE.Vector3(0.0, 0.50, -0.02),
      new THREE.Vector3(-0.06, 0.38, 0.01),
      new THREE.Vector3(-0.12, 0.22, 0.03)
    ],
    radius: 0.010,
    system: 'cardiovascular',
    vesselType: 'artery'
  },
  {
    id: 'femoral-arteries',
    points: [
      new THREE.Vector3(-0.12, 0.22, 0.03),
      new THREE.Vector3(-0.15, -0.10, 0.05),
      new THREE.Vector3(-0.16, -0.50, 0.02)
    ],
    radius: 0.009,
    system: 'cardiovascular',
    vesselType: 'artery'
  },
  {
    id: 'popliteal-arteries',
    points: [
      new THREE.Vector3(-0.16, -0.50, 0.02),
      new THREE.Vector3(-0.15, -0.75, -0.03),
      new THREE.Vector3(-0.14, -1.05, -0.02)
    ],
    radius: 0.007,
    system: 'cardiovascular',
    vesselType: 'artery'
  },
  {
    id: 'anterior-tibial-arteries',
    points: [
      new THREE.Vector3(-0.14, -1.05, -0.02),
      new THREE.Vector3(-0.15, -1.45, 0.03),
      new THREE.Vector3(-0.14, -1.82, 0.05)
    ],
    radius: 0.005,
    system: 'cardiovascular',
    vesselType: 'artery'
  },

  // --- VEINS (Restrained Medical Blue `#2563eb`) ---
  {
    id: 'superior-vena-cava',
    points: [
      new THREE.Vector3(0.02, 1.38, 0.06),
      new THREE.Vector3(0.02, 1.25, 0.06),
      new THREE.Vector3(0.01, 1.15, 0.05)
    ],
    radius: 0.018,
    system: 'cardiovascular',
    vesselType: 'vein'
  },
  {
    id: 'inferior-vena-cava',
    points: [
      new THREE.Vector3(0.03, 0.45, -0.01),
      new THREE.Vector3(0.03, 0.75, 0.0),
      new THREE.Vector3(0.02, 1.05, 0.03),
      new THREE.Vector3(0.01, 1.15, 0.05)
    ],
    radius: 0.019,
    system: 'cardiovascular',
    vesselType: 'vein'
  },
  {
    id: 'jugular-veins',
    points: [
      new THREE.Vector3(0.05, 1.90, 0.01),
      new THREE.Vector3(0.06, 1.68, 0.03),
      new THREE.Vector3(0.04, 1.48, 0.05),
      new THREE.Vector3(0.02, 1.38, 0.06)
    ],
    radius: 0.010,
    system: 'cardiovascular',
    vesselType: 'vein'
  },
  {
    id: 'jugular-veins',
    points: [
      new THREE.Vector3(-0.05, 1.90, 0.01),
      new THREE.Vector3(-0.06, 1.68, 0.03),
      new THREE.Vector3(-0.04, 1.48, 0.05),
      new THREE.Vector3(0.02, 1.38, 0.06)
    ],
    radius: 0.010,
    system: 'cardiovascular',
    vesselType: 'vein'
  },

  // Upper Extremity Veins (Cephalic / Subclavian - Right & Left)
  {
    id: 'subclavian-veins',
    points: [
      new THREE.Vector3(0.30, 1.25, -0.01),
      new THREE.Vector3(0.18, 1.35, 0.02),
      new THREE.Vector3(0.02, 1.38, 0.06)
    ],
    radius: 0.010,
    system: 'cardiovascular',
    vesselType: 'vein'
  },
  {
    id: 'cephalic-veins',
    points: [
      new THREE.Vector3(0.53, 0.52, 0.02),
      new THREE.Vector3(0.44, 0.90, -0.01),
      new THREE.Vector3(0.30, 1.25, -0.01)
    ],
    radius: 0.007,
    system: 'cardiovascular',
    vesselType: 'vein'
  },
  {
    id: 'subclavian-veins',
    points: [
      new THREE.Vector3(-0.30, 1.25, -0.01),
      new THREE.Vector3(-0.18, 1.35, 0.02),
      new THREE.Vector3(0.02, 1.38, 0.06)
    ],
    radius: 0.010,
    system: 'cardiovascular',
    vesselType: 'vein'
  },
  {
    id: 'cephalic-veins',
    points: [
      new THREE.Vector3(-0.53, 0.52, 0.02),
      new THREE.Vector3(-0.44, 0.90, -0.01),
      new THREE.Vector3(-0.30, 1.25, -0.01)
    ],
    radius: 0.007,
    system: 'cardiovascular',
    vesselType: 'vein'
  },

  // Lower Extremity Veins (Great Saphenous & Femoral Veins - Right & Left)
  {
    id: 'common-iliac-veins',
    points: [
      new THREE.Vector3(0.14, 0.20, 0.02),
      new THREE.Vector3(0.07, 0.35, 0.01),
      new THREE.Vector3(0.03, 0.45, -0.01)
    ],
    radius: 0.011,
    system: 'cardiovascular',
    vesselType: 'vein'
  },
  {
    id: 'femoral-veins',
    points: [
      new THREE.Vector3(0.15, -0.50, 0.03),
      new THREE.Vector3(0.16, -0.10, 0.05),
      new THREE.Vector3(0.14, 0.20, 0.02)
    ],
    radius: 0.010,
    system: 'cardiovascular',
    vesselType: 'vein'
  },
  {
    id: 'great-saphenous-veins',
    points: [
      new THREE.Vector3(0.12, -1.82, 0.03),
      new THREE.Vector3(0.13, -1.25, 0.03),
      new THREE.Vector3(0.14, -0.65, 0.04),
      new THREE.Vector3(0.15, -0.15, 0.06),
      new THREE.Vector3(0.14, 0.20, 0.02)
    ],
    radius: 0.007,
    system: 'cardiovascular',
    vesselType: 'vein'
  },
  {
    id: 'common-iliac-veins',
    points: [
      new THREE.Vector3(-0.14, 0.20, 0.02),
      new THREE.Vector3(-0.07, 0.35, 0.01),
      new THREE.Vector3(0.03, 0.45, -0.01)
    ],
    radius: 0.011,
    system: 'cardiovascular',
    vesselType: 'vein'
  },
  {
    id: 'femoral-veins',
    points: [
      new THREE.Vector3(-0.15, -0.50, 0.03),
      new THREE.Vector3(-0.16, -0.10, 0.05),
      new THREE.Vector3(-0.14, 0.20, 0.02)
    ],
    radius: 0.010,
    system: 'cardiovascular',
    vesselType: 'vein'
  },
  {
    id: 'great-saphenous-veins',
    points: [
      new THREE.Vector3(-0.12, -1.82, 0.03),
      new THREE.Vector3(-0.13, -1.25, 0.03),
      new THREE.Vector3(-0.14, -0.65, 0.04),
      new THREE.Vector3(-0.15, -0.15, 0.06),
      new THREE.Vector3(-0.14, 0.20, 0.02)
    ],
    radius: 0.007,
    system: 'cardiovascular',
    vesselType: 'vein'
  }
];

/**
 * Builds a THREE.Group of connected TubeGeometry meshes for the nervous or circulatory system.
 */
export function createProceduralAnatomyGroup(
  specs: CurveSpec[],
  groupName: string
): THREE.Group {
  const group = new THREE.Group();
  group.name = groupName;

  specs.forEach((spec, idx) => {
    const curve = new THREE.CatmullRomCurve3(spec.points, false, 'catmullrom', 0.2);
    const geometry = new THREE.TubeGeometry(curve, 32, spec.radius, spec.radialSegments || 12, false);

    let material: THREE.MeshStandardMaterial;

    if (spec.system === 'nervous') {
      material = new THREE.MeshStandardMaterial({
        color: new THREE.Color(spec.color || '#f59e0b'), // Warm neural amber gold
        roughness: 0.38,
        metalness: 0.05,
        emissive: new THREE.Color(0x331e00),
        emissiveIntensity: 0.15
      });
    } else {
      const isVein = spec.vesselType === 'vein';
      material = new THREE.MeshStandardMaterial({
        color: new THREE.Color(isVein ? '#2563eb' : '#dc2626'),
        roughness: 0.35,
        metalness: 0.08,
        emissive: new THREE.Color(isVein ? 0x0f2b66 : 0x660f0f),
        emissiveIntensity: 0.2
      });
    }

    const mesh = new THREE.Mesh(geometry, material);
    mesh.name = `${spec.id}_tube_${idx}`;
    mesh.castShadow = true;
    mesh.receiveShadow = true;

    const struct = getStructureById(spec.id);

    mesh.userData = {
      structureId: spec.id,
      system: spec.system,
      layerKey: spec.system === 'nervous' ? 'nervous' : 'vessels',
      vesselType: spec.vesselType,
      structure: struct
    };

    group.add(mesh);
  });

  return group;
}
