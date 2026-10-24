import React, { useEffect, useRef, useState, useCallback } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  AnatomicalStructure,
  PatientAnatomyAnnotation,
  AnatomicalSystem,
  ClinicalStatus,
  SystemLayerVisibility
} from '../../types/anatomy';
import {
  getClinicalStatusColor,
  getClinicalStatusLabel,
  getStructureById,
  resolveCanonicalStructureId,
  ORGAN_MODELS,
  OrganModelSpec
} from '../../services/anatomyService';
import { VESSEL_STRUCTURES } from '../../data/vesselsData';
import {
  createProceduralAnatomyGroup,
  NERVE_CURVE_SPECS,
  VESSEL_CURVE_SPECS
} from '../../data/proceduralAnatomyNetworks';
import {
  RotateCcw,
  ZoomIn,
  ZoomOut,
  ChevronLeft,
  ChevronRight,
  Eye,
  Layers,
  Sparkles,
  Info,
  Loader2,
  AlertCircle,
  Compass,
  CheckCircle2,
  Heart,
  Activity,
  Focus,
  Zap,
  Filter,
  Check,
  Play,
  Pause,
  Gauge
} from 'lucide-react';
// 3D Vasculature Path Splines for Cardiovascular Flow Simulation (Calibrated to vessels.glb)
const CIRCULATION_SPLINES: Record<string, THREE.CatmullRomCurve3> = {
  // Arterial paths (Oxygenated: Heart Outflow -> Periphery)
  aorta: new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.02, 1.22, 0.07),
    new THREE.Vector3(-0.01, 1.39, 0.07),
    new THREE.Vector3(0.01, 1.10, -0.02),
    new THREE.Vector3(0.02, 0.80, -0.04),
    new THREE.Vector3(0.0, 0.50, -0.03)
  ]),
  carotidRight: new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.01, 1.39, 0.07),
    new THREE.Vector3(0.04, 1.45, 0.05),
    new THREE.Vector3(0.06, 1.65, 0.02),
    new THREE.Vector3(0.05, 1.92, 0.01)
  ]),
  carotidLeft: new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.01, 1.39, 0.07),
    new THREE.Vector3(-0.04, 1.45, 0.05),
    new THREE.Vector3(-0.06, 1.65, 0.02),
    new THREE.Vector3(-0.05, 1.92, 0.01)
  ]),
  armRight: new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.01, 1.39, 0.07),
    new THREE.Vector3(0.16, 1.35, 0.01),
    new THREE.Vector3(0.32, 1.22, -0.03),
    new THREE.Vector3(0.44, 0.95, -0.04),
    new THREE.Vector3(0.54, 0.65, 0.01)
  ]),
  armLeft: new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.01, 1.39, 0.07),
    new THREE.Vector3(-0.16, 1.35, 0.01),
    new THREE.Vector3(-0.32, 1.22, -0.03),
    new THREE.Vector3(-0.44, 0.95, -0.04),
    new THREE.Vector3(-0.54, 0.65, 0.01)
  ]),
  legRight: new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.0, 0.50, -0.03),
    new THREE.Vector3(0.08, 0.35, 0.01),
    new THREE.Vector3(0.14, 0.0, 0.06),
    new THREE.Vector3(0.16, -0.55, 0.04),
    new THREE.Vector3(0.15, -1.20, -0.02),
    new THREE.Vector3(0.14, -1.85, 0.02)
  ]),
  legLeft: new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.0, 0.50, -0.03),
    new THREE.Vector3(-0.08, 0.35, 0.01),
    new THREE.Vector3(-0.14, 0.0, 0.06),
    new THREE.Vector3(-0.16, -0.55, 0.04),
    new THREE.Vector3(-0.15, -1.20, -0.02),
    new THREE.Vector3(-0.14, -1.85, 0.02)
  ]),

  // Venous paths (Deoxygenated: Periphery -> Right Atrium Return)
  venousLegRight: new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.14, -1.85, 0.03),
    new THREE.Vector3(0.15, -1.20, 0.0),
    new THREE.Vector3(0.16, -0.55, 0.06),
    new THREE.Vector3(0.08, 0.35, 0.02),
    new THREE.Vector3(0.02, 0.50, -0.01),
    new THREE.Vector3(0.03, 0.85, 0.04),
    new THREE.Vector3(0.02, 1.20, 0.07)
  ]),
  venousLegLeft: new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.14, -1.85, 0.03),
    new THREE.Vector3(-0.15, -1.20, 0.0),
    new THREE.Vector3(-0.16, -0.55, 0.06),
    new THREE.Vector3(-0.08, 0.35, 0.02),
    new THREE.Vector3(0.02, 0.50, -0.01),
    new THREE.Vector3(0.03, 0.85, 0.04),
    new THREE.Vector3(0.02, 1.20, 0.07)
  ]),
  venousHead: new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.05, 1.92, 0.02),
    new THREE.Vector3(0.06, 1.65, 0.03),
    new THREE.Vector3(0.04, 1.48, 0.05),
    new THREE.Vector3(0.03, 1.35, 0.06),
    new THREE.Vector3(0.02, 1.20, 0.07)
  ]),
  venousArmRight: new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.54, 0.65, 0.02),
    new THREE.Vector3(0.44, 0.95, -0.02),
    new THREE.Vector3(0.32, 1.22, 0.0),
    new THREE.Vector3(0.16, 1.38, 0.03),
    new THREE.Vector3(0.03, 1.35, 0.06),
    new THREE.Vector3(0.02, 1.20, 0.07)
  ]),
  venousArmLeft: new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.54, 0.65, 0.02),
    new THREE.Vector3(-0.44, 0.95, -0.02),
    new THREE.Vector3(-0.32, 1.22, 0.0),
    new THREE.Vector3(-0.16, 1.38, 0.03),
    new THREE.Vector3(0.03, 1.35, 0.06),
    new THREE.Vector3(0.02, 1.20, 0.07)
  ])
};

interface FlowParticle {
  splineKey: string;
  type: 'arterial' | 'venous';
  progress: number;
  speed: number;
  size: number;
}

// Composite anatomical organ placement configuration (Calibrated to skeleton.glb landmarks)
interface CompositeOrganPlacement {
  id: string;
  name: string;
  fileName: string;
  pos: [number, number, number];
  targetScale: number;
  baseColor: string;
}

const COMPOSITE_ORGANS: CompositeOrganPlacement[] = [
  { id: 'brain', name: 'Brain', fileName: 'brain.glb', pos: [0.0, 1.86, 0.0], targetScale: 0.26, baseColor: '#e2e8f0' },
  { id: 'heart', name: 'Heart & Great Vessels', fileName: 'heart.glb', pos: [-0.03, 1.12, 0.05], targetScale: 0.18, baseColor: '#b91c1c' },
  { id: 'lungs', name: 'Lungs', fileName: 'lungs.glb', pos: [0.0, 1.15, 0.01], targetScale: 0.38, baseColor: '#fda4af' },
  { id: 'liver', name: 'Liver', fileName: 'liver.glb', pos: [0.08, 0.82, 0.03], targetScale: 0.24, baseColor: '#854d0e' },
  { id: 'gallbladder', name: 'Gallbladder', fileName: 'gallbladder.glb', pos: [0.09, 0.76, 0.06], targetScale: 0.06, baseColor: '#059669' },
  { id: 'stomach', name: 'Stomach', fileName: 'stomach.glb', pos: [-0.07, 0.78, 0.04], targetScale: 0.18, baseColor: '#f43f5e' },
  { id: 'pancreas', name: 'Pancreas', fileName: 'pancreas.glb', pos: [-0.01, 0.74, 0.01], targetScale: 0.12, baseColor: '#d97706' },
  { id: 'spleen', name: 'Spleen', fileName: 'spleen.glb', pos: [-0.14, 0.82, -0.04], targetScale: 0.09, baseColor: '#701a75' },
  { id: 'kidneys', name: 'Kidneys', fileName: 'kidneys.glb', pos: [0.0, 0.68, -0.08], targetScale: 0.15, baseColor: '#881337' },
  { id: 'intestines', name: 'Intestines', fileName: 'intestines.glb', pos: [0.0, 0.44, 0.03], targetScale: 0.32, baseColor: '#ea580c' },
  { id: 'bladder', name: 'Urinary Bladder', fileName: 'bladder.glb', pos: [0.0, 0.10, 0.03], targetScale: 0.09, baseColor: '#f59e0b' }
];

interface Anatomy3DCanvasProps {
  annotations: Map<string, PatientAnatomyAnnotation>;
  selectedStructureId: string | null;
  onSelectStructure: (structure: AnatomicalStructure) => void;
  activeSystem: AnatomicalSystem;
  searchFilter: string;
  selectedOrganId?: string;
  onSelectOrgan?: (organId: string) => void;
  onFocusOperativeSite?: (structureId: string) => void;
}

export const Anatomy3DCanvas: React.FC<Anatomy3DCanvasProps> = ({
  annotations,
  selectedStructureId,
  onSelectStructure,
  activeSystem,
  searchFilter,
  selectedOrganId: propSelectedOrganId,
  onSelectOrgan
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);

  // Active scene root group
  const activeModelGroupRef = useRef<THREE.Group | null>(null);

  // In-memory model cache to prevent redundant network fetches
  const glbCacheRef = useRef<Map<string, THREE.Group>>(new Map());

  // Loading & Error States
  const [loadingProgress, setLoadingProgress] = useState<number | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [webGlError, setWebGlError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState<number>(0);
  const [activeOrganId, setActiveOrganId] = useState<string>(propSelectedOrganId || 'liver');

  // Interactive Hover & View States
  const [hoveredStructure, setHoveredStructure] = useState<AnatomicalStructure | null>(null);
  const [tooltipPos, setTooltipPos] = useState<{ x: number; y: number } | null>(null);
  const [viewAspect, setViewAspect] = useState<'anterior' | 'posterior' | 'lateral_left' | 'lateral_right'>('anterior');
  const [isIsolated, setIsIsolated] = useState(false);

  // Circulation animation controls (Play/Pause and BPM tempo)
  const [isCirculationPlaying, setIsCirculationPlaying] = useState<boolean>(true);
  const [circulationBpm, setCirculationBpm] = useState<number>(72);
  const isCirculationPlayingRef = useRef<boolean>(true);
  const circulationBpmRef = useRef<number>(72);

  // Particle mesh references
  const circulationParticlesGroupRef = useRef<THREE.Group | null>(null);
  const arterialMeshRef = useRef<THREE.InstancedMesh | null>(null);
  const venousMeshRef = useRef<THREE.InstancedMesh | null>(null);

  // Initialize animated flow particles along arterial and venous splines
  const arterialParticlesRef = useRef<FlowParticle[]>(
    (() => {
      const keys = ['aorta', 'carotidRight', 'carotidLeft', 'armRight', 'armLeft', 'legRight', 'legLeft'];
      const particles: FlowParticle[] = [];
      keys.forEach((key) => {
        const count = key === 'aorta' ? 14 : 9;
        for (let i = 0; i < count; i++) {
          particles.push({
            splineKey: key,
            type: 'arterial',
            progress: i / count,
            speed: 0.22 + (i % 3) * 0.04,
            size: key === 'aorta' ? 1.25 : 1.0
          });
        }
      });
      return particles;
    })()
  );

  const venousParticlesRef = useRef<FlowParticle[]>(
    (() => {
      const keys = ['venousLegRight', 'venousLegLeft', 'venousHead', 'venousArmRight', 'venousArmLeft'];
      const particles: FlowParticle[] = [];
      keys.forEach((key) => {
        const count = 10;
        for (let i = 0; i < count; i++) {
          particles.push({
            splineKey: key,
            type: 'venous',
            progress: i / count,
            speed: 0.18 + (i % 3) * 0.03,
            size: key.includes('Leg') ? 1.15 : 0.95
          });
        }
      });
      return particles;
    })()
  );

  // Keep refs in sync for requestAnimationFrame loop
  useEffect(() => {
    isCirculationPlayingRef.current = isCirculationPlaying;
  }, [isCirculationPlaying]);

  useEffect(() => {
    circulationBpmRef.current = circulationBpm;
  }, [circulationBpm]);

  // Layer Visibility Controls
  const [layers, setLayers] = useState<SystemLayerVisibility>({
    skeletal: true,
    muscular: activeSystem === 'all' || activeSystem === 'muscular',
    cardiovascular: activeSystem === 'all' || activeSystem === 'cardiovascular',
    nervous: activeSystem === 'all' || activeSystem === 'nervous',
    organs: activeSystem === 'all' || activeSystem === 'organ',
    circulationMode: activeSystem === 'cardiovascular' || activeSystem === 'all',
    vesselFilter: 'all'
  });

  const layersRef = useRef<SystemLayerVisibility>(layers);
  useEffect(() => {
    layersRef.current = layers;
  }, [layers]);

  // Target camera position animation
  const targetCamPosRef = useRef<THREE.Vector3 | null>(null);
  const targetLookAtRef = useRef<THREE.Vector3 | null>(null);

  // Sync activeSystem changes with appropriate layers
  useEffect(() => {
    if (activeSystem === 'all') {
      setLayers({
        skeletal: true,
        muscular: true,
        cardiovascular: true,
        nervous: true,
        organs: true,
        circulationMode: true,
        vesselFilter: 'all'
      });
    } else if (activeSystem === 'cardiovascular') {
      setLayers({
        skeletal: true, // provide skeletal reference
        muscular: false,
        cardiovascular: true,
        nervous: false,
        organs: false,
        circulationMode: true,
        vesselFilter: 'all'
      });
    } else if (activeSystem === 'skeletal') {
      setLayers({
        skeletal: true,
        muscular: false,
        cardiovascular: false,
        nervous: false,
        organs: false,
        circulationMode: false,
        vesselFilter: 'all'
      });
    } else if (activeSystem === 'muscular') {
      setLayers({
        skeletal: false,
        muscular: true,
        cardiovascular: false,
        nervous: false,
        organs: false,
        circulationMode: false,
        vesselFilter: 'all'
      });
    } else if (activeSystem === 'nervous') {
      setLayers({
        skeletal: true,
        muscular: false,
        cardiovascular: false,
        nervous: true,
        organs: false,
        circulationMode: false,
        vesselFilter: 'all'
      });
    } else if (activeSystem === 'organ') {
      setLayers({
        skeletal: false,
        muscular: false,
        cardiovascular: false,
        nervous: false,
        organs: true,
        circulationMode: false,
        vesselFilter: 'all'
      });
    }
  }, [activeSystem]);

  // Sync prop changes for organ selection
  useEffect(() => {
    if (propSelectedOrganId && propSelectedOrganId !== activeOrganId) {
      setActiveOrganId(propSelectedOrganId);
    }
  }, [propSelectedOrganId]);

  // Smooth camera transition animation function
  const animateCameraTo = useCallback((targetPos: THREE.Vector3, targetLookAt: THREE.Vector3) => {
    targetCamPosRef.current = targetPos.clone();
    targetLookAtRef.current = targetLookAt.clone();
  }, []);

  // Auto focus camera when selected structure changes from outside
  useEffect(() => {
    if (!selectedStructureId || !activeModelGroupRef.current) return;
    const canonId = resolveCanonicalStructureId(selectedStructureId);
    let targetMesh: THREE.Mesh | null = null;
    activeModelGroupRef.current.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        const id = child.userData.structureId || child.name;
        if (id === canonId || id === selectedStructureId) {
          targetMesh = child;
        }
      }
    });

    if (targetMesh) {
      const worldPos = new THREE.Vector3();
      (targetMesh as THREE.Mesh).getWorldPosition(worldPos);
      const camDist = activeSystem === 'organ' ? 2.6 : 3.8;
      animateCameraTo(
        new THREE.Vector3(worldPos.x * 0.4, worldPos.y, viewAspect === 'posterior' ? -camDist : camDist),
        new THREE.Vector3(worldPos.x * 0.2, worldPos.y, 0)
      );
    }
  }, [selectedStructureId, activeSystem, animateCameraTo, viewAspect]);

  // Camera presets
  const handleSetFrontView = () => {
    setViewAspect('anterior');
    const dist = activeSystem === 'organ' ? 3.2 : 6.2;
    animateCameraTo(new THREE.Vector3(0, 0, dist), new THREE.Vector3(0, 0, 0));
  };

  const handleSetBackView = () => {
    setViewAspect('posterior');
    const dist = activeSystem === 'organ' ? 3.2 : 6.2;
    animateCameraTo(new THREE.Vector3(0, 0, -dist), new THREE.Vector3(0, 0, 0));
  };

  const handleSetLeftView = () => {
    setViewAspect('lateral_left');
    const dist = activeSystem === 'organ' ? 3.2 : 6.2;
    animateCameraTo(new THREE.Vector3(-dist, 0, 0), new THREE.Vector3(0, 0, 0));
  };

  const handleSetRightView = () => {
    setViewAspect('lateral_right');
    const dist = activeSystem === 'organ' ? 3.2 : 6.2;
    animateCameraTo(new THREE.Vector3(dist, 0, 0), new THREE.Vector3(0, 0, 0));
  };

  const handleResetView = () => {
    setViewAspect('anterior');
    const dist = activeSystem === 'organ' ? 3.2 : 6.2;
    animateCameraTo(new THREE.Vector3(0, 0.0, dist), new THREE.Vector3(0, 0, 0));
    if (controlsRef.current) {
      controlsRef.current.target.set(0, 0, 0);
    }
  };

  const handleZoom = (delta: number) => {
    if (!cameraRef.current || !controlsRef.current) return;
    const dir = new THREE.Vector3();
    cameraRef.current.getWorldDirection(dir);
    cameraRef.current.position.addScaledVector(dir, delta);
    controlsRef.current.update();
  };

  const handleRotateStep = (direction: 'left' | 'right') => {
    if (!cameraRef.current || !controlsRef.current) return;
    const angle = (direction === 'left' ? -1 : 1) * (Math.PI / 4);
    const pos = cameraRef.current.position;
    const target = controlsRef.current.target;
    const x = pos.x - target.x;
    const z = pos.z - target.z;
    const newX = x * Math.cos(angle) - z * Math.sin(angle);
    const newZ = x * Math.sin(angle) + z * Math.cos(angle);
    pos.x = target.x + newX;
    pos.z = target.z + newZ;
    controlsRef.current.update();
  };

  const handleOrganChange = (organId: string) => {
    setActiveOrganId(organId);
    if (onSelectOrgan) onSelectOrgan(organId);
  };


  // 1. Initialize Three.js Scene, Camera, Renderer, Controls & Lighting
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    setWebGlError(null);

    let renderer: THREE.WebGLRenderer;
    try {
      const probeCanvas = document.createElement('canvas');
      const gl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
      if (!gl) {
        throw new Error('WebGL is not supported or was blocked by browser policies.');
      }
      probeCanvas.getContext('webgl2')?.getExtension('WEBGL_lose_context')?.loseContext();

      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'default',
        precision: 'mediump'
      });
    } catch (err: unknown) {
      console.error('THREE.WebGLRenderer initialization error:', err);
      setWebGlError('WebGL graphics context could not be created or was suspended by the browser.');
      return;
    }

    rendererRef.current = renderer;

    const scene = new THREE.Scene();
    sceneRef.current = scene;
    scene.background = new THREE.Color('#090d16');

    const width = container.clientWidth || 800;
    const height = container.clientHeight || 600;
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 50);
    camera.position.set(0, 0.0, 6.2);
    cameraRef.current = camera;

    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.minDistance = 1.2;
    controls.maxDistance = 9.0;
    controls.minPolarAngle = Math.PI * 0.05;
    controls.maxPolarAngle = Math.PI * 0.95;
    controls.target.set(0, 0, 0);
    controlsRef.current = controls;

    try {
      const pmremGenerator = new THREE.PMREMGenerator(renderer);
      scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
      pmremGenerator.dispose();
    } catch (envErr) {
      console.warn('RoomEnvironment generation skipped:', envErr);
    }

    const ambientLight = new THREE.AmbientLight(0xffffff, 1.1);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
    keyLight.position.set(3, 4, 5);
    keyLight.castShadow = true;
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0x93c5fd, 1.2);
    fillLight.position.set(-3, 2, 4);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0x38bdf8, 1.6);
    rimLight.position.set(0, 3, -5);
    scene.add(rimLight);

    const bottomFill = new THREE.PointLight(0x0d9488, 1.0, 10);
    bottomFill.position.set(0, -2, 2);
    scene.add(bottomFill);

    // 3D Animated Cardiovascular Circulation Particle System
    const circulationGroup = new THREE.Group();
    circulationGroup.name = 'circulationParticlesGroup';

    const particleGeom = new THREE.SphereGeometry(0.008, 8, 8);
    const redMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
    const blueMat = new THREE.MeshBasicMaterial({ color: 0x3b82f6 });

    const arterialMesh = new THREE.InstancedMesh(particleGeom, redMat, arterialParticlesRef.current.length);
    arterialMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    arterialMeshRef.current = arterialMesh;
    circulationGroup.add(arterialMesh);

    const venousMesh = new THREE.InstancedMesh(particleGeom, blueMat, venousParticlesRef.current.length);
    venousMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    venousMeshRef.current = venousMesh;
    circulationGroup.add(venousMesh);

    circulationParticlesGroupRef.current = circulationGroup;
    scene.add(circulationGroup);

    const grid = new THREE.GridHelper(5, 20, 0x334155, 0x1e293b);
    grid.position.y = -2.15;
    scene.add(grid);

    const handleResize = () => {
      if (!container || !rendererRef.current || !cameraRef.current) return;
      const newWidth = container.clientWidth;
      const newHeight = container.clientHeight || 600;
      cameraRef.current.aspect = newWidth / newHeight;
      cameraRef.current.updateProjectionMatrix();
      rendererRef.current.setSize(newWidth, newHeight);
    };

    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    let animationFrameId: number;
    let isContextLost = false;

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      console.warn('WebGL context lost - preventing browser context block');
      isContextLost = true;
      cancelAnimationFrame(animationFrameId);
      setWebGlError('WebGL graphics context was suspended. Click below to reload.');
    };

    const handleContextRestored = () => {
      console.info('WebGL context restored');
      isContextLost = false;
      setWebGlError(null);
      animationFrameId = requestAnimationFrame(animate);
    };

    const domElem = renderer.domElement;
    domElem.addEventListener('webglcontextlost', handleContextLost, false);
    domElem.addEventListener('webglcontextrestored', handleContextRestored, false);

    const clock = new THREE.Clock();
    let lastTime = performance.now();

    const animate = () => {
      if (isContextLost) return;
      animationFrameId = requestAnimationFrame(animate);

      const now = performance.now();
      const delta = Math.min((now - lastTime) / 1000, 0.1);
      lastTime = now;
      const elapsed = clock.getElapsedTime();

      // Flow particle kinematics along arterial and venous splines
      if (circulationParticlesGroupRef.current) {
        const isCircActive = layersRef.current.circulationMode && activeSystem !== 'organ';
        circulationParticlesGroupRef.current.visible = isCircActive;

        if (isCircActive && isCirculationPlayingRef.current) {
          const speedFactor = circulationBpmRef.current / 72.0;
          const dummy = new THREE.Object3D();
          const tempVec = new THREE.Vector3();
          const filter = layersRef.current.vesselFilter;

          // Arterial Particles (Oxygenated: Heart -> Periphery)
          if (arterialMeshRef.current) {
            const showArteries = filter === 'all' || filter === 'arteries';
            arterialMeshRef.current.visible = showArteries;
            if (showArteries) {
              const particles = arterialParticlesRef.current;
              for (let i = 0; i < particles.length; i++) {
                const p = particles[i];
                p.progress = (p.progress + delta * p.speed * speedFactor) % 1.0;
                const spline = CIRCULATION_SPLINES[p.splineKey];
                if (spline) {
                  spline.getPointAt(p.progress, tempVec);
                  dummy.position.copy(tempVec);
                  dummy.scale.setScalar(p.size);
                  dummy.updateMatrix();
                  arterialMeshRef.current.setMatrixAt(i, dummy.matrix);
                }
              }
              arterialMeshRef.current.instanceMatrix.needsUpdate = true;
            }
          }

          // Venous Particles (Deoxygenated: Periphery -> Right Atrium)
          if (venousMeshRef.current) {
            const showVeins = filter === 'all' || filter === 'veins';
            venousMeshRef.current.visible = showVeins;
            if (showVeins) {
              const particles = venousParticlesRef.current;
              for (let i = 0; i < particles.length; i++) {
                const p = particles[i];
                p.progress = (p.progress + delta * p.speed * speedFactor) % 1.0;
                const spline = CIRCULATION_SPLINES[p.splineKey];
                if (spline) {
                  spline.getPointAt(p.progress, tempVec);
                  dummy.position.copy(tempVec);
                  dummy.scale.setScalar(p.size);
                  dummy.updateMatrix();
                  venousMeshRef.current.setMatrixAt(i, dummy.matrix);
                }
              }
              venousMeshRef.current.instanceMatrix.needsUpdate = true;
            }
          }
        }
      }

      // Synchronized vessel emissive pulse wave animation for Circulation Mode
      if (activeModelGroupRef.current && isCirculationPlayingRef.current && layersRef.current.circulationMode) {
        const speedFactor = circulationBpmRef.current / 72.0;
        const pulseGroup = (grp: THREE.Object3D) => {
          grp.traverse((child) => {
            if (child instanceof THREE.Mesh && child.material instanceof THREE.MeshStandardMaterial) {
              const vType = child.userData.vesselType;
              if (vType === 'artery') {
                const wave = Math.sin(elapsed * 4.5 * speedFactor - child.position.y * 1.5);
                child.material.emissiveIntensity = 0.25 + 0.35 * Math.max(0, wave);
              } else if (vType === 'vein') {
                const wave = Math.sin(elapsed * 4.0 * speedFactor + child.position.y * 1.5);
                child.material.emissiveIntensity = 0.2 + 0.3 * Math.max(0, wave);
              }
            }
          });
        };
        const vesselsGrp = activeModelGroupRef.current.getObjectByName('vesselsGroup');
        const procVesselsGrp = activeModelGroupRef.current.getObjectByName('proceduralVesselsGroup');
        if (vesselsGrp && vesselsGrp.visible) pulseGroup(vesselsGrp);
        if (procVesselsGrp && procVesselsGrp.visible) pulseGroup(procVesselsGrp);
      }

      // Smooth camera interpolation if transitioning
      if (targetCamPosRef.current && cameraRef.current && controlsRef.current) {
        cameraRef.current.position.lerp(targetCamPosRef.current, 0.08);
        if (targetLookAtRef.current) {
          controlsRef.current.target.lerp(targetLookAtRef.current, 0.08);
        }
        if (cameraRef.current.position.distanceTo(targetCamPosRef.current) < 0.02) {
          targetCamPosRef.current = null;
          targetLookAtRef.current = null;
        }
      }

      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(animationFrameId);
      resizeObserver.disconnect();
      domElem.removeEventListener('webglcontextlost', handleContextLost);
      domElem.removeEventListener('webglcontextrestored', handleContextRestored);
      controls.dispose();

      try {
        renderer.forceContextLoss();
        renderer.dispose();
      } catch (err) {
        // ignore
      }

      if (container) {
        container.innerHTML = '';
      }
    };
  }, [reloadKey]);

  // Helper function to load a GLB with in-memory caching
  const loadGlbCached = useCallback((url: string, key: string): Promise<THREE.Group> => {
    if (glbCacheRef.current.has(key)) {
      return Promise.resolve(glbCacheRef.current.get(key)!.clone(true));
    }
    const loader = new GLTFLoader();
    return new Promise((resolve, reject) => {
      loader.load(
        url,
        (gltf) => {
          const root = gltf.scene;
          root.name = key;
          root.traverse((child) => {
            if (child instanceof THREE.Mesh) {
              child.castShadow = true;
              child.receiveShadow = true;
              const meshId = child.userData.structureId || child.name;
              const canonicalId = resolveCanonicalStructureId(meshId);
              const struct = getStructureById(canonicalId) || getStructureById(meshId);
              const vesselSpec = VESSEL_STRUCTURES.find((v) => v.id === canonicalId || v.id === meshId);

              const isVein =
                canonicalId.includes('vein') ||
                canonicalId.includes('vena-cava') ||
                canonicalId.includes('jugular') ||
                canonicalId.includes('azygos');
              const isArtery =
                canonicalId.includes('arter') ||
                canonicalId.includes('aorta') ||
                canonicalId.includes('trunk');

              const system =
                key === 'muscles'
                  ? 'muscular'
                  : key === 'vessels'
                  ? 'cardiovascular'
                  : key === 'spinal-cord' || key === 'nervous'
                  ? 'nervous'
                  : key.startsWith('organ_') || key === 'organs'
                  ? 'organ'
                  : 'skeletal';

              child.userData = {
                layerKey: key,
                system,
                structureId: canonicalId,
                rawName: child.name,
                structure: struct,
                vesselType: vesselSpec?.vesselType || (isVein ? 'vein' : isArtery ? 'artery' : 'conduit')
              };
            }
          });
          glbCacheRef.current.set(key, root.clone(true));
          resolve(root);
        },
        undefined,
        reject
      );
    });
  }, []);

  // Dynamic Multi-Layer Anatomy Asset Loading & Scene Assembly
  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;

    setLoadingProgress(20);
    setLoadError(null);

    // Case 1: Individual Organ Inspection
    if (activeSystem === 'organ') {
      const organUrl = `/models/organs/${activeOrganId}.glb`;
      loadGlbCached(organUrl, `organ_${activeOrganId}`)
        .then((organGroup) => {
          if (activeModelGroupRef.current) {
            scene.remove(activeModelGroupRef.current);
          }

          const box = new THREE.Box3().setFromObject(organGroup);
          const size = new THREE.Vector3();
          box.getSize(size);
          const center = new THREE.Vector3();
          box.getCenter(center);

          const maxDim = Math.max(size.x, size.y, size.z);
          const scale = maxDim > 0 ? 2.6 / maxDim : 0.85;
          organGroup.scale.set(scale, scale, scale);
          organGroup.position.set(-center.x * scale, -center.y * scale, -center.z * scale);

          activeModelGroupRef.current = organGroup;
          scene.add(organGroup);

          setLoadingProgress(null);
          updateMeshMaterials(organGroup);
        })
        .catch((err) => {
          console.error('Failed to load organ model:', err);
          setLoadError(`Failed to load organ ${activeOrganId}.`);
          setLoadingProgress(null);
        });
      return;
    }

    // Case 2: Full-Body Anatomy Views (All Systems, Cardiovascular, Skeletal, Muscular, Nervous)
    const compositeGroup = new THREE.Group();
    compositeGroup.name = 'compositeAnatomyGroup';

    const loadOrgansComposite = async (): Promise<{ name: string; group: THREE.Group }> => {
      const organsGroup = new THREE.Group();
      organsGroup.name = 'organsGroup';

      await Promise.all(
        COMPOSITE_ORGANS.map(async (spec) => {
          try {
            const organRoot = await loadGlbCached(`/models/organs/${spec.fileName}`, `organ_${spec.id}`);
            const organWrapper = new THREE.Group();
            organWrapper.name = `organ_${spec.id}_wrapper`;

            const box = new THREE.Box3().setFromObject(organRoot);
            const center = new THREE.Vector3();
            box.getCenter(center);
            const size = new THREE.Vector3();
            box.getSize(size);
            const maxDim = Math.max(size.x, size.y, size.z);
            const scaleFactor = maxDim > 0 ? spec.targetScale / maxDim : 0.2;

            organRoot.position.set(-center.x, -center.y, -center.z);
            organWrapper.add(organRoot);
            organWrapper.scale.set(scaleFactor, scaleFactor, scaleFactor);
            organWrapper.position.set(spec.pos[0], spec.pos[1], spec.pos[2]);

            organRoot.traverse((child) => {
              if (child instanceof THREE.Mesh) {
                child.userData.organId = spec.id;
                child.userData.layerKey = 'organs';
                child.userData.system = 'organ';
                child.userData.defaultOrganColor = spec.baseColor;
                if (!child.userData.structureId) {
                  child.userData.structureId = spec.id;
                }
              }
            });

            organsGroup.add(organWrapper);
          } catch (err) {
            console.warn(`Failed to preload organ ${spec.id} for composite:`, err);
          }
        })
      );

      return { name: 'organs', group: organsGroup };
    };

    const loadTasks: Promise<{ name: string; group: THREE.Group }>[] = [
      loadGlbCached('/models/skeleton.glb', 'skeleton').then((g) => {
        g.name = 'skeletonGroup';
        g.scale.set(1, 1, 1);
        g.position.set(0, 0, 0);
        return { name: 'skeleton', group: g };
      }),
      loadGlbCached('/models/muscles.glb', 'muscles').then((g) => {
        g.name = 'musclesGroup';
        g.scale.set(0.6234, 0.6234, 0.6234);
        g.position.set(0, 0, 0);
        return { name: 'muscles', group: g };
      }),
      loadGlbCached('/models/vessels.glb', 'vessels').then((g) => {
        g.name = 'vesselsGroup';
        g.scale.set(0.642, 0.642, 0.642);
        g.position.set(0, 0, 0);
        return { name: 'vessels', group: g };
      }),
      loadGlbCached('/models/spinal-cord.glb', 'spinal-cord').then((g) => {
        g.name = 'nervousGroup';
        g.traverse((child) => {
          if (child instanceof THREE.Mesh) {
            const rawName = (child.name || '').toLowerCase();
            const isDuplicateBone =
              rawName.startsWith('vertebra-') ||
              rawName === 'sacrum' ||
              rawName.startsWith('disc-') ||
              rawName === 'vertebral-arteries';
            if (isDuplicateBone) {
              child.visible = false;
              child.userData.excludeFromRaycast = true;
            } else {
              child.userData.layerKey = 'nervous';
              child.userData.system = 'nervous';
            }
          }
        });
        g.scale.set(0.272, 0.272, 0.272);
        g.position.set(0.0, 0.915, -0.14);
        return { name: 'nervous', group: g };
      }),
      Promise.resolve({
        name: 'proceduralNervous',
        group: createProceduralAnatomyGroup(NERVE_CURVE_SPECS, 'proceduralNervousGroup')
      }),
      Promise.resolve({
        name: 'proceduralVessels',
        group: createProceduralAnatomyGroup(VESSEL_CURVE_SPECS, 'proceduralVesselsGroup')
      }),
      loadOrgansComposite()
    ];

    Promise.all(loadTasks)
      .then((loadedLayers) => {
        if (activeModelGroupRef.current) {
          scene.remove(activeModelGroupRef.current);
        }

        loadedLayers.forEach(({ group }) => {
          compositeGroup.add(group);
        });

        activeModelGroupRef.current = compositeGroup;
        scene.add(compositeGroup);

        setLoadingProgress(null);
        setLoadError(null);
        updateMeshMaterials(compositeGroup);
      })
      .catch((err) => {
        console.error('Failed to load multi-layer anatomical assets:', err);
        setLoadError('Failed to load anatomical 3D layers.');
        setLoadingProgress(null);
      });
  }, [activeSystem, activeOrganId, loadGlbCached]);

  // Update mesh materials, colors, opacity, patient highlights, and layer visibility
  const updateMeshMaterials = useCallback(
    (rootGroup: THREE.Group) => {
      const activeCanonId = selectedStructureId ? resolveCanonicalStructureId(selectedStructureId) : null;
      const hoveredCanonId = hoveredStructure?.id ? resolveCanonicalStructureId(hoveredStructure.id) : null;

      // In composite full-body mode, control visibility of each layer subgroup
      const skeletonGrp = rootGroup.getObjectByName('skeletonGroup');
      const musclesGrp = rootGroup.getObjectByName('musclesGroup');
      const vesselsGrp = rootGroup.getObjectByName('vesselsGroup');
      const nervousGrp = rootGroup.getObjectByName('nervousGroup');
      const organsGrp = rootGroup.getObjectByName('organsGroup');
      const procNervousGrp = rootGroup.getObjectByName('proceduralNervousGroup');
      const procVesselsGrp = rootGroup.getObjectByName('proceduralVesselsGroup');

      if (skeletonGrp) skeletonGrp.visible = layers.skeletal;
      if (musclesGrp) musclesGrp.visible = layers.muscular;
      if (vesselsGrp) vesselsGrp.visible = layers.cardiovascular;
      if (nervousGrp) nervousGrp.visible = layers.nervous;
      if (organsGrp) organsGrp.visible = layers.organs;
      if (procNervousGrp) procNervousGrp.visible = layers.nervous;
      if (procVesselsGrp) procVesselsGrp.visible = layers.cardiovascular;

      // Traverse all meshes to apply medical PBR shading
      rootGroup.traverse((obj) => {
        if (!(obj instanceof THREE.Mesh)) return;

        // Never display excluded duplicate bones or utility geometry
        if (obj.userData.excludeFromRaycast) {
          obj.visible = false;
          return;
        }

        const structId = obj.userData.structureId || obj.name;
        const canonicalId = resolveCanonicalStructureId(structId);
        const annotation = annotations.get(canonicalId) || annotations.get(structId);
        const status: ClinicalStatus = annotation ? annotation.status : 'no_records';
        const vType = obj.userData.vesselType;

        // 1. Search Query Filter
        let isSearchMatch = true;
        if (searchFilter.trim()) {
          const q = searchFilter.toLowerCase();
          const struct = obj.userData.structure as AnatomicalStructure | undefined;
          const nameMatch = struct?.name.toLowerCase().includes(q) || structId.toLowerCase().includes(q);
          const regionMatch = struct?.region.toLowerCase().includes(q);
          isSearchMatch = Boolean(nameMatch || regionMatch);
        }

        // 2. Circulation Vessel Filter (Arteries vs Veins)
        let isVesselVisible = true;
        if (vType) {
          if (layers.vesselFilter === 'arteries' && vType !== 'artery') {
            isVesselVisible = false;
          } else if (layers.vesselFilter === 'veins' && vType !== 'vein') {
            isVesselVisible = false;
          }
        }

        obj.visible = isSearchMatch && isVesselVisible;

        // 3. Compute PBR Colors & Shading
        const isSelected = activeCanonId === canonicalId || activeCanonId === structId;
        const isHovered = hoveredCanonId === canonicalId || hoveredCanonId === structId;

        let baseColor = '#e2d8bd'; // Default bone ivory
        let emissiveColor = 0x000000;
        let emissiveIntensity = 0.0;
        let roughness = 0.55;
        let metalness = 0.06;
        let opacity = 1.0;
        let transparent = false;
        let depthWrite = true;

        // Check which system this mesh belongs to using tagged layerKey / system
        const system = obj.userData.system;
        const layerKey = obj.userData.layerKey;
        const isMuscleLayer = system === 'muscular' || layerKey === 'muscles';
        const isVesselLayer = system === 'cardiovascular' || layerKey === 'vessels';
        const isNervousLayer = system === 'nervous' || layerKey === 'spinal-cord' || layerKey === 'nervous';
        const isOrganLayer = system === 'organ' || (layerKey && layerKey.startsWith('organ')) || layerKey === 'organs';

        if (isMuscleLayer) {
          baseColor = '#9b2c3b'; // Natural medical anatomical muscle crimson
          roughness = 0.52;
          metalness = 0.04;
          // In combined multi-system view with inner layers enabled, render muscle envelope with restrained opacity
          if (activeSystem === 'all' && (layers.skeletal || layers.cardiovascular || layers.nervous || layers.organs)) {
            opacity = 0.28;
            transparent = true;
            depthWrite = false;
          } else {
            opacity = 1.0;
            transparent = false;
            depthWrite = true;
          }
        } else if (isVesselLayer) {
          roughness = 0.35;
          metalness = 0.08;
          if (vType === 'artery') {
            baseColor = '#dc2626'; // Arterial scarlet (oxygenated)
            emissiveColor = layers.circulationMode ? 0x991b1b : 0x000000;
            emissiveIntensity = layers.circulationMode ? 0.35 : 0.0;
          } else if (vType === 'vein') {
            baseColor = '#2563eb'; // Venous royal blue (deoxygenated)
            emissiveColor = layers.circulationMode ? 0x1e40af : 0x000000;
            emissiveIntensity = layers.circulationMode ? 0.3 : 0.0;
          } else {
            baseColor = '#dc2626';
          }
        } else if (isNervousLayer) {
          baseColor = '#eab308'; // Anatomical neural amber gold (restrained)
          roughness = 0.40;
          metalness = 0.05;
        } else if (isOrganLayer) {
          roughness = 0.45;
          metalness = 0.05;
          if (obj.userData.defaultOrganColor) {
            baseColor = obj.userData.defaultOrganColor;
          } else if (canonicalId === 'gallbladder') baseColor = '#059669';
          else if (canonicalId === 'biliary' || canonicalId === 'cystic') baseColor = '#059669';
          else if (canonicalId === 'liver') baseColor = '#854d0e';
          else if (canonicalId === 'pancreas') baseColor = '#d97706';
          else if (canonicalId.includes('ventricle') || canonicalId.includes('atrium') || canonicalId.includes('heart')) baseColor = '#b91c1c';
          else if (canonicalId.includes('aorta') || canonicalId.includes('artery')) baseColor = '#dc2626';
          else if (canonicalId.includes('vein') || canonicalId.includes('vena-cava')) baseColor = '#2563eb';
          else if (canonicalId.includes('kidney')) baseColor = '#881337';
          else if (canonicalId === 'spleen') baseColor = '#701a75';
          else if (canonicalId === 'stomach') baseColor = '#f43f5e';
          else if (canonicalId.includes('lung')) baseColor = '#fda4af';
          else if (canonicalId.includes('brain')) baseColor = '#e2e8f0';
          else if (canonicalId.includes('bladder')) baseColor = '#f59e0b';
          else if (canonicalId.includes('intestin') || canonicalId.includes('colon')) baseColor = '#ea580c';
          else baseColor = '#f43f5e';
        } else {
          // Skeletal (Bone)
          baseColor = '#e2d8bd'; // Bone ivory
          roughness = 0.62;
          metalness = 0.02;
        }

        // Apply Patient Clinical Records Status Overrides
        if (status === 'under_treatment') {
          baseColor = '#f59e0b';
          emissiveColor = isSelected ? 0xd97706 : 0x78350f;
          emissiveIntensity = isSelected ? 0.6 : 0.25;
          opacity = 1.0;
          transparent = false;
          depthWrite = true;
        } else if (status === 'active_concern') {
          baseColor = '#ef4444';
          emissiveColor = isSelected ? 0xb91c1c : 0x7f1d1d;
          emissiveIntensity = isSelected ? 0.7 : 0.35;
          opacity = 1.0;
          transparent = false;
          depthWrite = true;
        } else if (status === 'normal_finding') {
          baseColor = '#10b981';
          emissiveColor = isSelected ? 0x059669 : 0x064e3b;
          emissiveIntensity = isSelected ? 0.5 : 0.2;
          opacity = 1.0;
          transparent = false;
          depthWrite = true;
        }

        // Selection & Hover Accents
        if (isSelected) {
          emissiveColor = 0x38bdf8;
          emissiveIntensity = 0.65;
          opacity = 1.0;
          transparent = false;
          depthWrite = true;
        } else if (isHovered) {
          emissiveColor = 0xffffff;
          emissiveIntensity = 0.4;
          opacity = 1.0;
        }

        // Isolation Mode Ghosting
        if (isIsolated && activeCanonId && activeCanonId !== canonicalId && activeCanonId !== structId) {
          opacity = 0.08;
          transparent = true;
          depthWrite = false;
          roughness = 0.85;
          emissiveIntensity = 0.0;
        }

        // Apply or clone material safely
        if (!(obj.material instanceof THREE.MeshStandardMaterial)) {
          obj.material = new THREE.MeshStandardMaterial({
            color: new THREE.Color(baseColor),
            roughness,
            metalness,
            emissive: new THREE.Color(emissiveColor),
            emissiveIntensity,
            transparent,
            opacity,
            depthWrite
          });
        } else {
          const mat = obj.material;
          mat.color.set(baseColor);
          mat.emissive.setHex(emissiveColor);
          mat.emissiveIntensity = emissiveIntensity;
          mat.roughness = roughness;
          mat.metalness = metalness;
          mat.transparent = transparent;
          mat.opacity = opacity;
          mat.depthWrite = depthWrite;
          mat.needsUpdate = true;
        }
      });
    },
    [activeSystem, selectedStructureId, hoveredStructure, annotations, searchFilter, isIsolated, layers]
  );

  // Trigger material refresh when state updates
  useEffect(() => {
    if (activeModelGroupRef.current) {
      updateMeshMaterials(activeModelGroupRef.current);
    }
  }, [updateMeshMaterials]);

  // Pointer Raycasting (Hover)
  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const container = mountRef.current;
    if (!container || !cameraRef.current || !activeModelGroupRef.current) return;

    const rect = container.getBoundingClientRect();
    const mouseX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const mouseY = -((e.clientY - rect.top) / rect.height) * 2 + 1;

    const raycaster = new THREE.Raycaster();
    raycaster.setFromCamera(new THREE.Vector2(mouseX, mouseY), cameraRef.current);

    const visibleChildren: THREE.Object3D[] = [];
    activeModelGroupRef.current.traverse((child) => {
      if (
        child instanceof THREE.Mesh &&
        child.visible &&
        child.parent?.visible !== false &&
        !child.userData.excludeFromRaycast
      ) {
        visibleChildren.push(child);
      }
    });

    const intersects = raycaster.intersectObjects(visibleChildren, false);

    if (intersects.length > 0) {
      const topHit = intersects[0].object as THREE.Mesh;
      const rawId = topHit.userData.structureId || topHit.name;
      const canonId = resolveCanonicalStructureId(rawId);
      const struct = getStructureById(canonId) || (topHit.userData.structure as AnatomicalStructure);

      if (struct) {
        setHoveredStructure(struct);
        setTooltipPos({ x: e.clientX - rect.left, y: e.clientY - rect.top });
        container.style.cursor = 'pointer';
        return;
      } else {
        const dynamicStruct: AnatomicalStructure = {
          id: canonId,
          name: canonId.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
          latinName: topHit.name,
          system: activeSystem === 'muscular' ? 'muscular' : activeSystem === 'cardiovascular' ? 'cardiovascular' : 'skeletal',
          region: 'chest',
          viewAspect: 'both',
          description: `Anatomical structure: ${topHit.name}.`,
          anatomicalRole: 'Identified anatomical mesh.',
          position: [0, 0, 0]
        };
        setHoveredStructure(dynamicStruct);
        setTooltipPos({ x: e.clientX - rect.left, y: e.clientY - rect.top });
        container.style.cursor = 'pointer';
        return;
      }
    }

    setHoveredStructure(null);
    setTooltipPos(null);
    container.style.cursor = 'grab';
  };

  // Pointer Raycasting (Click Selection)
  const handleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const container = mountRef.current;
    if (!container || !cameraRef.current || !activeModelGroupRef.current) return;

    const rect = container.getBoundingClientRect();
    const mouseX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const mouseY = -((e.clientY - rect.top) / rect.height) * 2 + 1;

    const raycaster = new THREE.Raycaster();
    raycaster.setFromCamera(new THREE.Vector2(mouseX, mouseY), cameraRef.current);

    const visibleChildren: THREE.Object3D[] = [];
    activeModelGroupRef.current.traverse((child) => {
      if (
        child instanceof THREE.Mesh &&
        child.visible &&
        child.parent?.visible !== false &&
        !child.userData.excludeFromRaycast
      ) {
        visibleChildren.push(child);
      }
    });

    const intersects = raycaster.intersectObjects(visibleChildren, false);

    if (intersects.length > 0) {
      const topHit = intersects[0].object as THREE.Mesh;
      const rawId = topHit.userData.structureId || topHit.name;
      const canonId = resolveCanonicalStructureId(rawId);
      const struct = getStructureById(canonId) || (topHit.userData.structure as AnatomicalStructure);

      if (struct) {
        onSelectStructure(struct);

        const meshWorldPos = new THREE.Vector3();
        topHit.getWorldPosition(meshWorldPos);
        const camDist = activeSystem === 'organ' ? 2.8 : 3.8;
        animateCameraTo(
          new THREE.Vector3(meshWorldPos.x * 0.4, meshWorldPos.y, viewAspect === 'posterior' ? -camDist : camDist),
          new THREE.Vector3(meshWorldPos.x * 0.2, meshWorldPos.y, 0)
        );
      }
    }
  };

  const handlePointerLeave = () => {
    setHoveredStructure(null);
    setTooltipPos(null);
  };

  return (
    <div className="relative w-full h-[620px] sm:h-[700px] rounded-2xl overflow-hidden bg-slate-950 border border-slate-800 shadow-2xl select-none flex flex-col justify-between">
      {/* 1. Main Three.js Canvas Container */}
      <div
        ref={mountRef}
        className="w-full h-full cursor-grab active:cursor-grabbing"
        onPointerMove={handlePointerMove}
        onClick={handleClick}
        onPointerLeave={handlePointerLeave}
      />

      {/* WebGL Context Suspended / Blocked Fallback */}
      {webGlError && (
        <div className="absolute inset-0 z-50 bg-slate-950 flex flex-col items-center justify-center p-6 text-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
            <AlertCircle className="w-7 h-7" />
          </div>
          <div className="space-y-1.5 max-w-md">
            <h3 className="text-base font-bold text-white">3D WebGL Context Suspended</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Your browser temporarily limited WebGL GPU resources. Click below to re-initialize the 3D anatomical viewer.
            </p>
          </div>
          <button
            onClick={() => {
              setWebGlError(null);
              setReloadKey((prev) => prev + 1);
            }}
            className="px-4 py-2 bg-teal-600 hover:bg-teal-500 text-white rounded-xl text-xs font-semibold shadow-lg transition-all flex items-center gap-2 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Reload 3D Anatomy View</span>
          </button>
        </div>
      )}

      {/* 2. Loading Overlay Indicator */}
      {loadingProgress !== null && (
        <div className="absolute inset-0 z-40 bg-slate-950/80 backdrop-blur-md flex flex-col items-center justify-center space-y-4">
          <div className="relative flex items-center justify-center">
            <Loader2 className="w-10 h-10 text-teal-400 animate-spin" />
            <Activity className="w-5 h-5 text-teal-200 absolute" />
          </div>
          <div className="text-center space-y-1.5">
            <p className="text-sm font-semibold text-white">
              Loading {activeSystem === 'all' ? 'All Anatomical Systems' : activeSystem === 'cardiovascular' ? 'Cardiovascular Network & Circulation' : activeSystem === 'skeletal' ? 'Skeletal Anatomy' : activeSystem === 'muscular' ? 'Muscular Anatomy' : 'Organ Model'}
            </p>
            <p className="text-xs text-slate-400">Aligning 3D anatomical structures...</p>
          </div>
          <div className="w-48 bg-slate-800 rounded-full h-1.5 overflow-hidden border border-slate-700/60">
            <div
              className="bg-teal-400 h-full rounded-full transition-all duration-300 ease-out"
              style={{ width: `${loadingProgress}%` }}
            />
          </div>
        </div>
      )}

      {/* 3. Load Error Recovery Banner */}
      {loadError && (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 z-40 bg-red-950/90 border border-red-800 text-red-200 px-4 py-2.5 rounded-xl text-xs flex items-center gap-2 shadow-xl">
          <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
          <span>{loadError}</span>
          <button
            onClick={() => handleResetView()}
            className="ml-2 px-2 py-0.5 bg-red-900/60 hover:bg-red-800 text-white rounded font-medium text-[11px]"
          >
            Retry
          </button>
        </div>
      )}

      {/* 4. Top-Left Floating Orientation & System HUD */}
      <div className="absolute top-4 left-4 z-10 flex flex-wrap items-center gap-2">
        <div className="bg-slate-900/85 backdrop-blur-md px-3 py-1.5 rounded-xl border border-slate-700/70 text-xs font-semibold text-slate-200 flex items-center gap-2 shadow-lg">
          <span className="w-2 h-2 rounded-full bg-teal-400" />
          <span className="capitalize">
            {viewAspect === 'anterior'
              ? 'Anterior (Front)'
              : viewAspect === 'posterior'
              ? 'Posterior (Back)'
              : viewAspect === 'lateral_left'
              ? 'Left Lateral'
              : 'Right Lateral'}
          </span>
          <span className="text-slate-500">·</span>
          <span className="text-teal-400 capitalize">
            {activeSystem === 'all' ? 'All Systems (Integrated)' : activeSystem === 'cardiovascular' ? 'Cardiovascular & Circulation' : `${activeSystem} System`}
          </span>
        </div>


        {selectedStructureId && (
          <button
            onClick={() => setIsIsolated(!isIsolated)}
            className={`px-3 py-1.5 rounded-xl border text-xs font-semibold backdrop-blur-md transition-all flex items-center gap-1.5 ${
              isIsolated
                ? 'bg-amber-500/25 border-amber-500/50 text-amber-300 ring-1 ring-amber-500/50'
                : 'bg-slate-900/80 border-slate-700/60 text-slate-300 hover:text-white'
            }`}
            title="Isolate selected anatomical structure"
          >
            <Focus className="w-3.5 h-3.5" />
            <span>{isIsolated ? 'Show All Anatomy' : 'Isolate Selection'}</span>
          </button>
        )}
      </div>

      {/* 5. Top-Right 4-Way Anatomical Aspect Switcher */}
      <div className="absolute top-4 right-4 z-10 flex items-center bg-slate-900/90 backdrop-blur-md p-1 rounded-xl border border-slate-700/80 shadow-lg text-xs font-semibold">
        <button
          onClick={handleSetFrontView}
          className={`px-2.5 py-1.5 rounded-lg transition-all ${
            viewAspect === 'anterior'
              ? 'bg-teal-500 text-slate-950 font-bold shadow-xs'
              : 'text-slate-400 hover:text-slate-200'
          }`}
          title="Anterior (Front) View"
        >
          Front
        </button>
        <button
          onClick={handleSetBackView}
          className={`px-2.5 py-1.5 rounded-lg transition-all ${
            viewAspect === 'posterior'
              ? 'bg-teal-500 text-slate-950 font-bold shadow-xs'
              : 'text-slate-400 hover:text-slate-200'
          }`}
          title="Posterior (Back) View"
        >
          Back
        </button>
        <button
          onClick={handleSetLeftView}
          className={`px-2.5 py-1.5 rounded-lg transition-all ${
            viewAspect === 'lateral_left'
              ? 'bg-teal-500 text-slate-950 font-bold shadow-xs'
              : 'text-slate-400 hover:text-slate-200'
          }`}
          title="Left Lateral (Side) View"
        >
          Left Side
        </button>
        <button
          onClick={handleSetRightView}
          className={`px-2.5 py-1.5 rounded-lg transition-all ${
            viewAspect === 'lateral_right'
              ? 'bg-teal-500 text-slate-950 font-bold shadow-xs'
              : 'text-slate-400 hover:text-slate-200'
          }`}
          title="Right Lateral (Side) View"
        >
          Right Side
        </button>
      </div>

      {/* 6. Educational Circulation Simulation Banner */}
      {layers.circulationMode && (
        <div className="absolute top-16 left-4 right-4 z-10">
          <div className="bg-slate-900/95 backdrop-blur-md p-2.5 rounded-xl border border-teal-500/40 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3">
              <div className="flex items-center gap-2">
                <span className={`w-2.5 h-2.5 rounded-full ${isCirculationPlaying ? 'bg-rose-500 animate-ping' : 'bg-slate-500'}`} />
                <span className="font-bold text-white flex items-center gap-1.5">
                  <Zap className="w-3.5 h-3.5 text-teal-400" />
                  <span>Cardiovascular Circulation Mode</span>
                </span>
              </div>
              {/* Explanatory Flow Legend */}
              <div className="flex items-center gap-3 text-[11px] text-slate-300 bg-slate-950/60 px-2 py-0.5 rounded-lg border border-slate-800">
                <span className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-rose-500 shadow-sm" />
                  <span>Arteries (Heart → Body)</span>
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-sky-400 shadow-sm" />
                  <span>Veins (Return to Heart)</span>
                </span>
                <span className="hidden md:inline text-slate-500">|</span>
                <span className="hidden md:inline text-teal-400 font-medium">Kinematic Flow Nodes (~120)</span>
              </div>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              {/* Play / Pause Toggle */}
              <button
                onClick={() => setIsCirculationPlaying(!isCirculationPlaying)}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1 transition-all ${
                  isCirculationPlaying
                    ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                    : 'bg-teal-500/20 text-teal-300 border border-teal-500/40'
                }`}
                title={isCirculationPlaying ? 'Pause flow particle kinematics' : 'Play flow particle kinematics'}
              >
                {isCirculationPlaying ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                <span>{isCirculationPlaying ? 'Pause Flow' : 'Play Flow'}</span>
              </button>

              {/* BPM Speed Selector */}
              <div className="flex items-center gap-1 bg-slate-800/80 px-2 py-0.5 rounded-lg border border-slate-700 text-[11px]">
                <Gauge className="w-3 h-3 text-teal-400" />
                <span className="text-slate-400">Rate:</span>
                {[60, 72, 90].map((bpm) => (
                  <button
                    key={bpm}
                    onClick={() => setCirculationBpm(bpm)}
                    className={`px-1.5 py-0.2 rounded font-bold transition-all ${
                      circulationBpm === bpm
                        ? 'bg-teal-500 text-slate-950 shadow-xs'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {bpm}
                  </button>
                ))}
              </div>

              {/* Filter */}
              <div className="flex items-center gap-1 text-[11px] font-semibold pl-1 border-l border-slate-700">
                <button
                  onClick={() => setLayers((prev) => ({ ...prev, vesselFilter: 'all' }))}
                  className={`px-2 py-0.5 rounded-lg transition-all ${
                    layers.vesselFilter === 'all'
                      ? 'bg-slate-700 text-white font-bold'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  All
                </button>
                <button
                  onClick={() => setLayers((prev) => ({ ...prev, vesselFilter: 'arteries' }))}
                  className={`px-2 py-0.5 rounded-lg transition-all flex items-center gap-1 ${
                    layers.vesselFilter === 'arteries'
                      ? 'bg-rose-600 text-white font-bold'
                      : 'text-rose-400 hover:text-rose-300'
                  }`}
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
                  <span>Arteries</span>
                </button>
                <button
                  onClick={() => setLayers((prev) => ({ ...prev, vesselFilter: 'veins' }))}
                  className={`px-2 py-0.5 rounded-lg transition-all flex items-center gap-1 ${
                    layers.vesselFilter === 'veins'
                      ? 'bg-blue-600 text-white font-bold'
                      : 'text-blue-400 hover:text-blue-300'
                  }`}
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                  <span>Veins</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 7. Sub-Organ Switcher Bar (Appears when activeSystem === 'organ') */}
      {activeSystem === 'organ' && (
        <div className="absolute top-16 left-4 right-4 z-10 flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
          <div className="bg-slate-900/90 backdrop-blur-md p-1 rounded-xl border border-slate-700/70 shadow-lg flex items-center gap-1 text-xs">
            <span className="text-[11px] text-slate-400 font-medium px-2 flex items-center gap-1">
              <Heart className="w-3.5 h-3.5 text-rose-400" />
              <span>Select Organ:</span>
            </span>
            {ORGAN_MODELS.map((spec) => (
              <button
                key={spec.id}
                onClick={() => handleOrganChange(spec.id)}
                className={`px-2.5 py-1 rounded-lg font-medium whitespace-nowrap transition-all ${
                  activeOrganId === spec.id
                    ? 'bg-teal-500 text-slate-950 font-bold shadow-xs'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800'
                }`}
              >
                {spec.name}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 8. Bottom Multi-Layer Toggles Bar (Active for All Systems & Full-Body views) */}
      {activeSystem !== 'organ' && (
        <div className="absolute bottom-16 left-4 right-4 z-20 flex items-center justify-center">
          <div className="bg-slate-900/95 backdrop-blur-md px-3 py-2 rounded-2xl border border-slate-700/90 shadow-2xl flex flex-wrap items-center justify-center gap-2 text-xs">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mr-1 hidden sm:inline">
              Anatomical Layers:
            </span>

            {/* Skeletal Layer Toggle */}
            <button
              onClick={() => setLayers((prev) => ({ ...prev, skeletal: !prev.skeletal }))}
              className={`px-3 py-1 rounded-xl font-semibold transition-all flex items-center gap-1.5 border ${
                layers.skeletal
                  ? 'bg-indigo-600/80 border-indigo-500 text-white shadow-xs'
                  : 'bg-slate-800/80 border-slate-700 text-slate-400 hover:text-slate-200'
              }`}
            >
              <span>🦴 Bones</span>
              {layers.skeletal && <Check className="w-3 h-3 text-indigo-200" />}
            </button>

            {/* Muscular Layer Toggle */}
            <button
              onClick={() => setLayers((prev) => ({ ...prev, muscular: !prev.muscular }))}
              className={`px-3 py-1 rounded-xl font-semibold transition-all flex items-center gap-1.5 border ${
                layers.muscular
                  ? 'bg-amber-600/80 border-amber-500 text-white shadow-xs'
                  : 'bg-slate-800/80 border-slate-700 text-slate-400 hover:text-slate-200'
              }`}
            >
              <span>💪 Muscles</span>
              {layers.muscular && <Check className="w-3 h-3 text-amber-200" />}
            </button>

            {/* Cardiovascular Layer Toggle */}
            <button
              onClick={() => setLayers((prev) => ({ ...prev, cardiovascular: !prev.cardiovascular }))}
              className={`px-3 py-1 rounded-xl font-semibold transition-all flex items-center gap-1.5 border ${
                layers.cardiovascular
                  ? 'bg-rose-600/80 border-rose-500 text-white shadow-xs'
                  : 'bg-slate-800/80 border-slate-700 text-slate-400 hover:text-slate-200'
              }`}
            >
              <span>🫀 Vessels (51)</span>
              {layers.cardiovascular && <Check className="w-3 h-3 text-rose-200" />}
            </button>

            {/* Nervous Layer Toggle */}
            <button
              onClick={() => setLayers((prev) => ({ ...prev, nervous: !prev.nervous }))}
              className={`px-3 py-1 rounded-xl font-semibold transition-all flex items-center gap-1.5 border ${
                layers.nervous
                  ? 'bg-yellow-600/80 border-yellow-500 text-white shadow-xs'
                  : 'bg-slate-800/80 border-slate-700 text-slate-400 hover:text-slate-200'
              }`}
            >
              <span>🧠 Nerves (63)</span>
              {layers.nervous && <Check className="w-3 h-3 text-yellow-200" />}
            </button>

            {/* Internal Organs Layer Toggle */}
            <button
              onClick={() => setLayers((prev) => ({ ...prev, organs: !prev.organs }))}
              className={`px-3 py-1 rounded-xl font-semibold transition-all flex items-center gap-1.5 border ${
                layers.organs
                  ? 'bg-emerald-600/80 border-emerald-500 text-white shadow-xs'
                  : 'bg-slate-800/80 border-slate-700 text-slate-400 hover:text-slate-200'
              }`}
            >
              <span>🫁 Organs (11)</span>
              {layers.organs && <Check className="w-3 h-3 text-emerald-200" />}
            </button>

            <div className="h-4 w-px bg-slate-700 mx-1 hidden sm:block" />

            {/* Circulation Pulse Mode Toggle */}
            <button
              onClick={() =>
                setLayers((prev) => ({
                  ...prev,
                  cardiovascular: true,
                  circulationMode: !prev.circulationMode
                }))
              }
              className={`px-3 py-1 rounded-xl font-bold transition-all flex items-center gap-1.5 border ${
                layers.circulationMode
                  ? 'bg-teal-500 border-teal-400 text-slate-950 shadow-md shadow-teal-500/20'
                  : 'bg-slate-800/80 border-slate-700 text-teal-400 hover:bg-slate-700'
              }`}
              title="Toggle animated cardiovascular circulation flow"
            >
              <Zap className={`w-3.5 h-3.5 ${layers.circulationMode ? 'fill-current' : ''}`} />
              <span>Circulation Mode</span>
            </button>
          </div>
        </div>
      )}

      {/* 9. Bottom Navigation Dock: Camera Pan/Zoom/Rotate */}
      <div className="absolute bottom-4 left-4 z-10 flex items-center gap-1.5 bg-slate-900/90 backdrop-blur-md p-1.5 rounded-2xl border border-slate-700/80 shadow-lg text-slate-300">
        <button
          onClick={() => handleRotateStep('left')}
          className="p-2 rounded-xl hover:bg-slate-800 hover:text-white transition-colors"
          title="Rotate Left (↶ 45°)"
          aria-label="Rotate Left"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
        <button
          onClick={() => handleRotateStep('right')}
          className="p-2 rounded-xl hover:bg-slate-800 hover:text-white transition-colors"
          title="Rotate Right (↷ 45°)"
          aria-label="Rotate Right"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
        <div className="h-4 w-px bg-slate-700" />
        <button
          onClick={() => handleZoom(0.6)}
          className="p-2 rounded-xl hover:bg-slate-800 hover:text-white transition-colors"
          title="Zoom In"
          aria-label="Zoom In"
        >
          <ZoomIn className="w-4 h-4" />
        </button>
        <button
          onClick={() => handleZoom(-0.6)}
          className="p-2 rounded-xl hover:bg-slate-800 hover:text-white transition-colors"
          title="Zoom Out"
          aria-label="Zoom Out"
        >
          <ZoomOut className="w-4 h-4" />
        </button>
        <div className="h-4 w-px bg-slate-700" />
        <button
          onClick={handleResetView}
          className="px-2.5 py-1.5 rounded-xl hover:bg-slate-800 hover:text-white transition-colors text-xs font-semibold flex items-center gap-1"
          title="Reset Camera View (⟲)"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Reset</span>
        </button>
      </div>

      {/* 10. Bottom-Right Navigation Hint & Attribution */}
      <div className="absolute bottom-4 right-4 z-10 hidden sm:flex items-center gap-2">
        <div className="bg-slate-900/85 backdrop-blur-md px-3 py-1.5 rounded-xl border border-slate-800 text-[11px] text-slate-400 flex items-center gap-2">
          <span>Click to inspect · Orbit & zoom</span>
        </div>
        <div className="bg-slate-900/85 backdrop-blur-md px-2.5 py-1.5 rounded-xl border border-slate-800 text-[10px] text-slate-400">
          <span>BodyParts3D (CC BY-SA 2.1 JP)</span>
        </div>
      </div>

      {/* 11. Dynamic Floating Hover Tooltip */}
      {hoveredStructure && tooltipPos && (
        <div
          style={{
            left: Math.min(tooltipPos.x + 14, (mountRef.current?.clientWidth || 500) - 240),
            top: Math.max(tooltipPos.y - 50, 15)
          }}
          className="pointer-events-none absolute z-30 bg-slate-900/95 text-white p-3 rounded-xl border border-slate-700/90 shadow-2xl backdrop-blur-md min-w-[220px] max-w-[320px] space-y-1 animate-in fade-in zoom-in-95 duration-150"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="font-bold text-xs text-white truncate">{hoveredStructure.name}</span>
            {(() => {
              const ann = annotations.get(hoveredStructure.id);
              const status: ClinicalStatus = ann ? ann.status : 'no_records';
              return (
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0 shadow-xs"
                  style={{ backgroundColor: getClinicalStatusColor(status) }}
                  title={getClinicalStatusLabel(status)}
                />
              );
            })()}
          </div>
          <p className="text-[11px] text-teal-300 italic truncate">{hoveredStructure.latinName}</p>
          {hoveredStructure.vesselType && (
            <span
              className={`inline-block px-1.5 py-0.5 rounded text-[9px] font-bold uppercase ${
                hoveredStructure.vesselType === 'artery'
                  ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                  : 'bg-blue-500/20 text-blue-300 border border-blue-500/30'
              }`}
            >
              {hoveredStructure.vesselType === 'artery' ? 'Systemic Artery (Oxygenated)' : 'Systemic Vein (Deoxygenated)'}
            </span>
          )}
          <p className="text-[11px] text-slate-300 line-clamp-2 leading-relaxed pt-0.5">
            {hoveredStructure.description}
          </p>
          <div className="pt-1.5 flex items-center justify-between text-[10px] text-slate-400 border-t border-slate-800">
            <span className="capitalize">{hoveredStructure.system} System</span>
            <span className="text-teal-400 font-medium">Click for medical records</span>
          </div>
        </div>
      )}
    </div>
  );
};
