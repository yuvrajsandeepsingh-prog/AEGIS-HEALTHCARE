import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import type { MotionValue } from 'motion/react';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

// Pre-allocated math helpers outside render loop (zero GC)
const _mouseTarget = { x: 0, y: 0 };

interface HolographicBioCanvasProps {
  className?: string;
  reducedMotion?: boolean;
  scrollProgress?: MotionValue<number>;
}

export const HolographicBioCanvas: React.FC<HolographicBioCanvasProps> = ({
  className = '',
  reducedMotion = false,
  scrollProgress
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const scrollValRef = useRef(0);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    if (!scrollProgress) {
      scrollValRef.current = 0;
      return;
    }
    scrollValRef.current = scrollProgress.get();
    return scrollProgress.on('change', (v) => {
      scrollValRef.current = Math.max(0, Math.min(1, v));
    });
  }, [scrollProgress]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // Software WebGL guard per Three.js studio guidelines
    let isSoftwareGl = false;
    try {
      const probeCanvas = document.createElement('canvas');
      const gl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
      if (!gl) {
        setWebglFailed(true);
        return;
      }
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param) || '');
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    } catch {
      setWebglFailed(true);
      return;
    }

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance'
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    renderer.setSize(width, height);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0xffffff, 0.026);

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.set(0, 0.1, 11.2);

    // Studio environment reflection for translucent glass & pearl-white highlights
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTexture = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTexture;
    pmremGenerator.dispose();

    // Lighting rig: soft white sky + pastel mint fill + medical-green cardiac pulse
    const hemiLight = new THREE.HemisphereLight(0xffffff, 0xe7f2ee, 1.55);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.0);
    keyLight.position.set(6, 7, 8);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xd5e8df, 1.45);
    rimLight.position.set(-7, -3, -5);
    scene.add(rimLight);

    const pulseLight = new THREE.PointLight(0x287c73, 2.1, 18, 1.4);
    pulseLight.position.set(0.4, 0, 2.8);
    scene.add(pulseLight);

    // Main holographic assembly
    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    // 1. Central Pulsing Anatomical Human Heart (/models/organs/heart.glb)
    // Translucent medical-green chambers & coronaries + translucent pearl-white great vessels
    const coreGroup = new THREE.Group();
    const heartChamberMat = new THREE.MeshPhysicalMaterial({
      color: 0x287c73,
      emissive: 0x3b968b,
      emissiveIntensity: 0.24,
      roughness: 0.2,
      metalness: 0.08,
      clearcoat: 1.0,
      clearcoatRoughness: 0.1,
      transparent: true,
      opacity: 0.78
    });
    const heartGreatVesselMat = new THREE.MeshPhysicalMaterial({
      color: 0xf7faf8,
      emissive: 0xd5e8df,
      emissiveIntensity: 0.28,
      roughness: 0.14,
      metalness: 0.06,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
      transparent: true,
      opacity: 0.88
    });
    const heartCoronaryMat = new THREE.MeshPhysicalMaterial({
      color: 0x4fb3a5,
      emissive: 0x287c73,
      emissiveIntensity: 0.34,
      roughness: 0.18,
      metalness: 0.14,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.92
    });
    const loadedHeartGeometries: THREE.BufferGeometry[] = [];
    const gltfLoader = new GLTFLoader();
    gltfLoader.load(
      '/models/organs/heart.glb',
      (gltf) => {
        if (disposed) {
          gltf.scene.traverse((child) => {
            if (child instanceof THREE.Mesh) {
              child.geometry?.dispose();
            }
          });
          return;
        }

        const heartRoot = gltf.scene;
        const box = new THREE.Box3().setFromObject(heartRoot);
        const size = new THREE.Vector3();
        const center = new THREE.Vector3();
        box.getSize(size);
        box.getCenter(center);

        const maxDim = Math.max(size.x, size.y, size.z);
        const scale = maxDim > 0 ? 2.85 / maxDim : 1;

        heartRoot.scale.setScalar(scale);
        heartRoot.position.set(-center.x * scale, -center.y * scale, -center.z * scale);

        heartRoot.traverse((child) => {
          if (child instanceof THREE.Mesh) {
            if (child.geometry) {
              loadedHeartGeometries.push(child.geometry);
            }
            const meshName = (child.name || '').toLowerCase();
            if (meshName.includes('coronary')) {
              child.material = heartCoronaryMat;
            } else if (
              meshName.includes('aort') ||
              meshName.includes('pulmonary') ||
              meshName.includes('vena')
            ) {
              child.material = heartGreatVesselMat;
            } else {
              child.material = heartChamberMat;
            }
          }
        });

        coreGroup.add(heartRoot);
        if (reducedMotion && !disposed) {
          renderer.render(scene, camera);
        }
      },
      undefined,
      (err) => {
        console.error('Failed to load anatomical heart model:', err);
      }
    );
    rootGroup.add(coreGroup);

    // 2. Medical Double-Helix DNA Structure (2 glowing strands + base pairs)
    const helixGroup = new THREE.Group();
    helixGroup.rotation.z = -0.32;
    const strandPointsA: THREE.Vector3[] = [];
    const strandPointsB: THREE.Vector3[] = [];
    const turns = 2.6;
    const segments = 90;
    const heightSpan = 7.4;
    const radius = 1.65;

    for (let i = 0; i <= segments; i++) {
      const t = i / segments;
      const angle = t * Math.PI * 2 * turns;
      const y = (t - 0.5) * heightSpan;
      strandPointsA.push(new THREE.Vector3(Math.cos(angle) * radius, y, Math.sin(angle) * radius));
      strandPointsB.push(new THREE.Vector3(Math.cos(angle + Math.PI) * radius, y, Math.sin(angle + Math.PI) * radius));
    }

    const curveA = new THREE.CatmullRomCurve3(strandPointsA);
    const curveB = new THREE.CatmullRomCurve3(strandPointsB);

    const tubeGeoA = new THREE.TubeGeometry(curveA, 120, 0.065, 10, false);
    const tubeGeoB = new THREE.TubeGeometry(curveB, 120, 0.065, 10, false);

    const strandMatA = new THREE.MeshPhysicalMaterial({
      color: 0x287c73,
      emissive: 0x3f998f,
      emissiveIntensity: 0.25,
      roughness: 0.2,
      metalness: 0.3,
      clearcoat: 1.0
    });
    const strandMatB = new THREE.MeshPhysicalMaterial({
      color: 0x7cb8aa,
      emissive: 0xd5e8df,
      emissiveIntensity: 0.22,
      roughness: 0.18,
      metalness: 0.2,
      clearcoat: 1.0
    });

    const strandMeshA = new THREE.Mesh(tubeGeoA, strandMatA);
    const strandMeshB = new THREE.Mesh(tubeGeoB, strandMatB);
    helixGroup.add(strandMeshA, strandMeshB);

    // Base-pair nucleotide bridges + soft synaptic nodes
    const rungCount = 24;
    const rungGeo = new THREE.CylinderGeometry(0.025, 0.025, radius * 2, 8);
    const rungMat = new THREE.MeshStandardMaterial({
      color: 0xb7d9ce,
      emissive: 0x287c73,
      emissiveIntensity: 0.12,
      transparent: true,
      opacity: 0.65,
      roughness: 0.3,
      metalness: 0.2
    });
    const nodeGeo = new THREE.SphereGeometry(0.11, 14, 14);
    const nodeMatA = new THREE.MeshStandardMaterial({
      color: 0x287c73,
      emissive: 0x56aba1,
      emissiveIntensity: 0.28,
      roughness: 0.2,
      metalness: 0.35
    });
    const nodeMatB = new THREE.MeshStandardMaterial({
      color: 0xe7f2ee,
      emissive: 0x99cbc0,
      emissiveIntensity: 0.28,
      roughness: 0.18,
      metalness: 0.25
    });

    for (let i = 1; i < rungCount; i++) {
      const t = i / rungCount;
      const angle = t * Math.PI * 2 * turns;
      const y = (t - 0.5) * heightSpan;

      const rung = new THREE.Mesh(rungGeo, rungMat);
      rung.position.set(0, y, 0);
      rung.rotation.z = Math.PI / 2;
      rung.rotation.y = -angle;
      helixGroup.add(rung);

      const nodeA = new THREE.Mesh(nodeGeo, nodeMatA);
      nodeA.position.set(Math.cos(angle) * radius, y, Math.sin(angle) * radius);
      helixGroup.add(nodeA);

      const nodeB = new THREE.Mesh(nodeGeo, nodeMatB);
      nodeB.position.set(Math.cos(angle + Math.PI) * radius, y, Math.sin(angle + Math.PI) * radius);
      helixGroup.add(nodeB);
    }

    rootGroup.add(helixGroup);

    // 3. Orbital Gyroscopic Telemetry Rings
    const ringGeo1 = new THREE.TorusGeometry(3.25, 0.02, 12, 120);
    const ringMat1 = new THREE.MeshStandardMaterial({
      color: 0x287c73,
      emissive: 0x4ca69b,
      emissiveIntensity: 0.2,
      transparent: true,
      opacity: 0.42
    });
    const ring1 = new THREE.Mesh(ringGeo1, ringMat1);
    ring1.rotation.x = Math.PI / 2.6;
    ring1.rotation.y = 0.25;

    const ringGeo2 = new THREE.TorusGeometry(3.95, 0.016, 12, 120);
    const ringMat2 = new THREE.MeshStandardMaterial({
      color: 0x8fc7b9,
      emissive: 0xd5e8df,
      emissiveIntensity: 0.18,
      transparent: true,
      opacity: 0.45
    });
    const ring2 = new THREE.Mesh(ringGeo2, ringMat2);
    ring2.rotation.x = -Math.PI / 3.2;
    ring2.rotation.z = 0.4;

    rootGroup.add(ring1, ring2);

    // 4. Floating Bio-Neural Particles & Synaptic Field
    const particleCount = isSoftwareGl ? 130 : 260;
    const particlePositions = new Float32Array(particleCount * 3);
    const particleColors = new Float32Array(particleCount * 3);
    const cTeal = new THREE.Color(0x287c73);
    const cSage = new THREE.Color(0x7cb8aa);
    const cMint = new THREE.Color(0xa6d6c8);

    for (let i = 0; i < particleCount; i++) {
      const i3 = i * 3;
      const r = 3.2 + Math.random() * 8.5;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      particlePositions[i3] = r * Math.sin(phi) * Math.cos(theta);
      particlePositions[i3 + 1] = (Math.random() - 0.5) * 10;
      particlePositions[i3 + 2] = r * Math.cos(phi) - 1.5;

      const pick = i % 3 === 0 ? cTeal : i % 3 === 1 ? cSage : cMint;
      particleColors[i3] = pick.r;
      particleColors[i3 + 1] = pick.g;
      particleColors[i3 + 2] = pick.b;
    }

    const particlesGeo = new THREE.BufferGeometry();
    particlesGeo.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
    particlesGeo.setAttribute('color', new THREE.BufferAttribute(particleColors, 3));

    const particlesMat = new THREE.PointsMaterial({
      size: 0.09,
      vertexColors: true,
      transparent: true,
      opacity: 0.56,
      blending: THREE.NormalBlending,
      depthWrite: false
    });
    const particleField = new THREE.Points(particlesGeo, particlesMat);
    scene.add(particleField);

    // Neural synaptic connecting lines around the core
    const linePoints: THREE.Vector3[] = [];
    for (let i = 0; i < 36; i++) {
      const a = (i / 36) * Math.PI * 2;
      const b = a + 0.85;
      linePoints.push(
        new THREE.Vector3(Math.cos(a) * 3.1, Math.sin(a * 2) * 1.8, Math.sin(a) * 3.1),
        new THREE.Vector3(Math.cos(b) * 3.8, Math.cos(b * 2) * 2.1, Math.sin(b) * 3.8)
      );
    }
    const neuralGeo = new THREE.BufferGeometry().setFromPoints(linePoints);
    const neuralMat = new THREE.LineBasicMaterial({
      color: 0x287c73,
      transparent: true,
      opacity: 0.16
    });
    const neuralLines = new THREE.LineSegments(neuralGeo, neuralMat);
    rootGroup.add(neuralLines);

    let viewportWidth = width;

    // Responsive sizing
    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      viewportWidth = w;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    // Mouse parallax tracking
    const handlePointerMove = (e: PointerEvent) => {
      _mouseTarget.x = (e.clientX / window.innerWidth - 0.5) * 2;
      _mouseTarget.y = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener('pointermove', handlePointerMove, { passive: true });

    // Pre-warm shaders on GPU
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const clock = new THREE.Clock();
    let frameId = 0;
    let disposed = false;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      if (!sync) {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      gl.flush();
      const poll = () => {
        if (disposed) {
          gl.deleteSync(sync);
          return;
        }
        const state = gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    // Position the 3D bio-structure cleanly on the right editorial stage on desktop
    const initialX = viewportWidth >= 1024 ? 1.95 : 0;
    rootGroup.position.set(initialX, 0, 0);

    const tick = () => {
      if (disposed) return;
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();
      const s = scrollValRef.current; // 0..1 scroll progress

      if (!reducedMotion) {
        // Continuous smooth rotation & cardiac pulse even without mouse input
        helixGroup.rotation.y += dt * 0.34;
        coreGroup.rotation.y -= dt * 0.42;
        coreGroup.rotation.x = Math.sin(elapsed * 0.45) * 0.12;

        // Subtle double-lub-dub cardiac beat scale on anatomical heart
        const beatPhase = (elapsed * 1.15) % 1;
        const beatPulse =
          beatPhase < 0.14
            ? Math.sin((beatPhase / 0.14) * Math.PI) * 0.14
            : beatPhase > 0.2 && beatPhase < 0.36
            ? Math.sin(((beatPhase - 0.2) / 0.16) * Math.PI) * 0.08
            : 0;
        const scrollHeartScale = 1 + s * 0.28;
        coreGroup.scale.setScalar((1 + beatPulse) * scrollHeartScale);
        pulseLight.intensity = 2.6 + beatPulse * 14;

        ring1.rotation.z += dt * 0.22;
        ring2.rotation.y -= dt * 0.18;
        neuralLines.rotation.y += dt * 0.12;
        particleField.rotation.y += dt * 0.04;
        particleField.rotation.x = Math.sin(elapsed * 0.18) * 0.06;

        // Scroll-driven spatial transition: shift toward center, zoom forward, & elevate slightly
        const targetGroupX = (viewportWidth >= 1024 ? 1.95 : 0) * (1 - s * 0.85);
        const targetGroupY = viewportWidth >= 1024 ? s * 0.32 : -0.35 + s * 0.35;
        const targetCameraZ = 11.2 - s * 3.1;

        rootGroup.position.x = THREE.MathUtils.damp(rootGroup.position.x, targetGroupX, 5.0, dt);
        rootGroup.position.y = THREE.MathUtils.damp(rootGroup.position.y, targetGroupY, 5.0, dt);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, targetCameraZ, 5.0, dt);

        // Mouse-responsive exponential damping parallax + subtle scroll rotation
        rootGroup.rotation.y = THREE.MathUtils.damp(
          rootGroup.rotation.y,
          _mouseTarget.x * 0.38 + s * 0.65,
          4.5,
          dt
        );
        rootGroup.rotation.x = THREE.MathUtils.damp(
          rootGroup.rotation.x,
          _mouseTarget.y * 0.22 - s * 0.12,
          4.5,
          dt
        );
        camera.position.x = THREE.MathUtils.damp(
          camera.position.x,
          _mouseTarget.x * 0.45,
          3.2,
          dt
        );
        camera.position.y = THREE.MathUtils.damp(
          camera.position.y,
          0.1 - _mouseTarget.y * 0.3,
          3.2,
          dt
        );
        camera.lookAt(0, 0, 0);
      }

      renderer.render(scene, camera);

      if (reducedMotion) return; // Single static frame for reduced-motion accessibility

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('pointermove', handlePointerMove);

      loadedHeartGeometries.forEach((geo) => geo.dispose());
      heartChamberMat.dispose();
      heartGreatVesselMat.dispose();
      heartCoronaryMat.dispose();
      tubeGeoA.dispose();
      tubeGeoB.dispose();
      strandMatA.dispose();
      strandMatB.dispose();
      rungGeo.dispose();
      rungMat.dispose();
      nodeGeo.dispose();
      nodeMatA.dispose();
      nodeMatB.dispose();
      ringGeo1.dispose();
      ringMat1.dispose();
      ringGeo2.dispose();
      ringMat2.dispose();
      particlesGeo.dispose();
      particlesMat.dispose();
      neuralGeo.dispose();
      neuralMat.dispose();
      envTexture.dispose();
      renderer.dispose();
    };
  }, [reducedMotion]);

  if (webglFailed) {
    // Lightweight animated SVG holographic fallback when WebGL is unavailable
    return (
      <div className={`relative w-full h-full flex items-center justify-center overflow-hidden ${className}`}>
        <div className="w-[460px] h-[460px] rounded-full bg-radial from-[#E7F2EE]/90 via-[#D5E8DF]/60 to-transparent blur-2xl" />
        <svg
          viewBox="0 0 240 360"
          className="absolute w-72 h-96 opacity-50 animate-float-slow"
          fill="none"
        >
          <path
            d="M60 20 C180 70, 180 130, 60 180 C-60 230, 180 290, 60 340"
            stroke="#287C73"
            strokeWidth="3"
          />
          <path
            d="M180 20 C60 70, 60 130, 180 180 C300 230, 60 290, 180 340"
            stroke="#7CB8AA"
            strokeWidth="3"
          />
          {[50, 95, 140, 180, 220, 265, 310].map((y, idx) => (
            <line key={idx} x1="65" y1={y} x2="175" y2={y} stroke="#287C73" strokeOpacity="0.35" strokeWidth="2" />
          ))}
        </svg>
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className={`w-full h-full pointer-events-none select-none ${className}`}
    />
  );
};
