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
  const [isSilhouetteVisible, setIsSilhouetteVisible] = useState(true);
  const [isIsolated, setIsIsolated] = useState(false);

  // Circulation animation controls (Play/Pause and BPM tempo)
  const [isCirculationPlaying, setIsCirculationPlaying] = useState<boolean>(true);
  const [circulationBpm, setCirculationBpm] = useState<number>(72);
  const isCirculationPlayingRef = useRef<boolean>(true);
  const circulationBpmRef = useRef<number>(72);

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
    const dist = activeSystem === 'organ' ? 3.0 : 4.4;
    animateCameraTo(new THREE.Vector3(0, 0, dist), new THREE.Vector3(0, 0, 0));
  };

  const handleSetBackView = () => {
    setViewAspect('posterior');
    const dist = activeSystem === 'organ' ? 3.0 : 4.4;
    animateCameraTo(new THREE.Vector3(0, 0, -dist), new THREE.Vector3(0, 0, 0));
  };

  const handleSetLeftView = () => {
    setViewAspect('lateral_left');
    const dist = activeSystem === 'organ' ? 3.0 : 4.4;
    animateCameraTo(new THREE.Vector3(-dist, 0, 0), new THREE.Vector3(0, 0, 0));
  };

  const handleSetRightView = () => {
    setViewAspect('lateral_right');
    const dist = activeSystem === 'organ' ? 3.0 : 4.4;
    animateCameraTo(new THREE.Vector3(dist, 0, 0), new THREE.Vector3(0, 0, 0));
  };

  const handleResetView = () => {
    setViewAspect('anterior');
    const dist = activeSystem === 'organ' ? 3.0 : 4.4;
    animateCameraTo(new THREE.Vector3(0, 0.1, dist), new THREE.Vector3(0, 0, 0));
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

  const toggleSilhouette = () => {
    if (!sceneRef.current) return;
    const sil = sceneRef.current.getObjectByName('silhouetteGroup');
    if (sil) {
      sil.visible = !isSilhouetteVisible;
      setIsSilhouetteVisible(!isSilhouetteVisible);
    }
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
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 50);
    camera.position.set(0, 0.1, 4.4);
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

    // Translucent Body Dermal Silhouette Outline
    const silhouetteGroup = new THREE.Group();
    silhouetteGroup.name = 'silhouetteGroup';

    const headGeom = new THREE.SphereGeometry(0.32, 24, 20);
    headGeom.scale(0.85, 1.12, 1.05);
    const torsoMat = new THREE.MeshPhysicalMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.08,
      roughness: 0.2,
      transmission: 0.7,
      thickness: 0.4,
      depthWrite: false
    });
    const headMesh = new THREE.Mesh(headGeom, torsoMat);
    headMesh.position.set(0, 1.82, 0.04);
    silhouetteGroup.add(headMesh);

    const torsoGeom = new THREE.CylinderGeometry(0.42, 0.35, 1.45, 24);
    torsoGeom.scale(1.05, 1.0, 0.72);
    const torsoMesh = new THREE.Mesh(torsoGeom, torsoMat);
    torsoMesh.position.set(0, 0.75, 0.02);
    silhouetteGroup.add(torsoMesh);

    [-0.56, 0.56].forEach((x) => {
      const armGeom = new THREE.CylinderGeometry(0.09, 0.07, 1.35, 14);
      const armMesh = new THREE.Mesh(armGeom, torsoMat);
      armMesh.position.set(x, 0.72, 0.04);
      silhouetteGroup.add(armMesh);
    });

    [-0.22, 0.22].forEach((x) => {
      const legGeom = new THREE.CylinderGeometry(0.14, 0.09, 1.85, 16);
      const legMesh = new THREE.Mesh(legGeom, torsoMat);
      legMesh.position.set(x, -0.95, 0.04);
      silhouetteGroup.add(legMesh);
    });

    scene.add(silhouetteGroup);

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

    const animate = () => {
      if (isContextLost) return;
      animationFrameId = requestAnimationFrame(animate);

      const elapsed = clock.getElapsedTime();

      // Pulse wave animation for Circulation Mode
      if (activeModelGroupRef.current) {
        const vesselsGrp = activeModelGroupRef.current.getObjectByName('vesselsGroup');
        if (vesselsGrp && vesselsGrp.visible) {
          vesselsGrp.traverse((child) => {
            if (child instanceof THREE.Mesh && child.material instanceof THREE.MeshStandardMaterial) {
              const vType = child.userData.vesselType;
              if (vType === 'artery') {
                const wave = Math.sin(elapsed * 4.5 - child.position.y * 1.5);
                child.material.emissiveIntensity = 0.25 + 0.35 * Math.max(0, wave);
              } else if (vType === 'vein') {
                const wave = Math.sin(elapsed * 4.0 + child.position.y * 1.5);
                child.material.emissiveIntensity = 0.2 + 0.3 * Math.max(0, wave);
              }
            }
          });
        }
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

              child.userData = {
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

          const sil = scene.getObjectByName('silhouetteGroup');
          if (sil) sil.visible = false;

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
        g.scale.set(0.7096, 0.7096, 0.7096);
        g.position.set(0, 0, 0);
        return { name: 'nervous', group: g };
      })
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

        const sil = scene.getObjectByName('silhouetteGroup');
        if (sil) sil.visible = isSilhouetteVisible;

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

      if (skeletonGrp) skeletonGrp.visible = layers.skeletal;
      if (musclesGrp) musclesGrp.visible = layers.muscular;
      if (vesselsGrp) vesselsGrp.visible = layers.cardiovascular;
      if (nervousGrp) nervousGrp.visible = layers.nervous;

      // Traverse all meshes to apply medical PBR shading
      rootGroup.traverse((obj) => {
        if (!(obj instanceof THREE.Mesh)) return;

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

        // Check which system this mesh belongs to
        const parentName = obj.parent?.name || '';
        const isMuscleLayer = parentName === 'musclesGroup' || activeSystem === 'muscular';
        const isVesselLayer = parentName === 'vesselsGroup' || activeSystem === 'cardiovascular';
        const isNervousLayer = parentName === 'nervousGroup' || activeSystem === 'nervous';

        if (isMuscleLayer) {
          baseColor = '#be4b58'; // Deep muscle crimson
          roughness = 0.45;
          // In combined view with bones/vessels visible, make muscles semi-translucent shell
          if (activeSystem === 'all' && (layers.skeletal || layers.cardiovascular || layers.nervous)) {
            opacity = 0.32;
            transparent = true;
          }
        } else if (isVesselLayer) {
          roughness = 0.35;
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
          baseColor = '#eab308'; // Anatomical neural gold
          roughness = 0.35;
        } else if (activeSystem === 'organ') {
          if (canonicalId === 'gallbladder') baseColor = '#10b981';
          else if (canonicalId === 'biliary' || canonicalId === 'cystic') baseColor = '#059669';
          else if (canonicalId === 'liver') baseColor = '#9a3412';
          else if (canonicalId === 'pancreas') baseColor = '#eab308';
          else if (canonicalId.includes('ventricle') || canonicalId.includes('atrium')) baseColor = '#e11d48';
          else if (canonicalId.includes('aorta') || canonicalId.includes('artery')) baseColor = '#dc2626';
          else if (canonicalId.includes('vein') || canonicalId.includes('vena-cava')) baseColor = '#2563eb';
          else if (canonicalId.includes('kidney')) baseColor = '#881337';
          else if (canonicalId === 'stomach') baseColor = '#f472b6';
          else baseColor = '#f43f5e';
        }

        // Apply Patient Clinical Records Status Overrides
        if (status === 'under_treatment') {
          baseColor = '#f59e0b';
          emissiveColor = isSelected ? 0xd97706 : 0x78350f;
          emissiveIntensity = isSelected ? 0.6 : 0.25;
          opacity = 1.0;
        } else if (status === 'active_concern') {
          baseColor = '#ef4444';
          emissiveColor = isSelected ? 0xb91c1c : 0x7f1d1d;
          emissiveIntensity = isSelected ? 0.7 : 0.35;
          opacity = 1.0;
        } else if (status === 'normal_finding') {
          baseColor = '#10b981';
          emissiveColor = isSelected ? 0x059669 : 0x064e3b;
          emissiveIntensity = isSelected ? 0.5 : 0.2;
          opacity = 1.0;
        }

        // Selection & Hover Accents
        if (isSelected) {
          emissiveColor = 0x38bdf8;
          emissiveIntensity = 0.65;
          opacity = 1.0;
        } else if (isHovered) {
          emissiveColor = 0xffffff;
          emissiveIntensity = 0.4;
          opacity = 1.0;
        }

        // Isolation Mode Ghosting
        if (isIsolated && activeCanonId && activeCanonId !== canonicalId && activeCanonId !== structId) {
          opacity = 0.08;
          transparent = true;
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
            opacity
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
      if (child instanceof THREE.Mesh && child.visible && child.parent?.visible !== false) {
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
      if (child instanceof THREE.Mesh && child.visible && child.parent?.visible !== false) {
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

        <button
          onClick={toggleSilhouette}
          className={`px-3 py-1.5 rounded-xl border text-xs font-semibold backdrop-blur-md transition-all flex items-center gap-1.5 ${
            isSilhouetteVisible
              ? 'bg-teal-500/20 border-teal-500/40 text-teal-300'
              : 'bg-slate-900/80 border-slate-700/60 text-slate-400 hover:text-white'
          }`}
          title="Toggle translucent body outline"
        >
          <Eye className="w-3.5 h-3.5" />
          <span>Body Outline</span>
        </button>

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
          <div className="bg-slate-900/95 backdrop-blur-md p-2.5 rounded-xl border border-teal-500/40 shadow-xl flex items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-ping" />
              <span className="font-bold text-white flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5 text-teal-400" />
                <span>Cardiovascular Circulation Mode Active</span>
              </span>
              <span className="hidden md:inline text-[11px] text-slate-400">
                — Directional flow indicates standard physiological pathways (Arterial ↔ Venous)
              </span>
            </div>
            <div className="flex items-center gap-1 text-[11px] font-semibold">
              <span className="text-slate-400 mr-1 hidden sm:inline">Filter:</span>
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
