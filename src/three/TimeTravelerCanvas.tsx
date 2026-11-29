import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { StageId } from '../types/game';
import {
  createGlowSpriteTex,
  createStage1TimeMachine,
  createStage2Library,
  createStage3VerbHunter,
  createStage4TimePuzzle,
  createStage5FinalSanctum,
  createSunnySkyDome,
  createTimeTraveler,
  StageContext,
} from './models';

export interface TimeTravelerCanvasProps {
  currentStage: StageId;
  selectedTopicId: string | null;
  discoveredTopics: string[];
  puzzleSolvedCount: number;
  celebrationTrigger: number;
  onSelectTopicFrom3D?: (topicId: string) => void;
  onPortalActivateFrom3D?: () => void;
  onCrystalClickFrom3D?: (crystalIndex: number) => void;
}

interface StageCameraPreset {
  pos: THREE.Vector3;
  target: THREE.Vector3;
  fogHex: number;
  travelerPos: THREE.Vector3;
  travelerRotY: number;
}

const STAGE_PRESETS: Record<StageId, StageCameraPreset> = {
  [StageId.Stage1Hub]: {
    pos: new THREE.Vector3(-1.4, 3.2, 6.4),
    target: new THREE.Vector3(0.8, 1.5, -1.6),
    fogHex: 0x87cefa,
    travelerPos: new THREE.Vector3(-2.3, 0, 0.8),
    travelerRotY: 0.45,
  },
  [StageId.Stage2Library]: {
    pos: new THREE.Vector3(0, 4.6, 4.8),
    target: new THREE.Vector3(0, 1.35, -4.6),
    fogHex: 0x93d5ff,
    travelerPos: new THREE.Vector3(0, 0, -0.5),
    travelerRotY: Math.PI,
  },
  [StageId.Stage3VerbHunter]: {
    pos: new THREE.Vector3(0, 4.2, 5.2),
    target: new THREE.Vector3(0, 1.4, -4.2),
    fogHex: 0x7ec8f2,
    travelerPos: new THREE.Vector3(-1.8, 0, -0.4),
    travelerRotY: 0.35,
  },
  [StageId.Stage4TimePuzzle]: {
    pos: new THREE.Vector3(0, 4.8, 6.5),
    target: new THREE.Vector3(0, 1.4, -2.5),
    fogHex: 0x8fd3fe,
    travelerPos: new THREE.Vector3(-2.5, 0, 0.6),
    travelerRotY: 0.5,
  },
  [StageId.Stage5FinalMission]: {
    pos: new THREE.Vector3(0, 3.8, 6.8),
    target: new THREE.Vector3(0, 1.8, -2.2),
    fogHex: 0x9cd8ff,
    travelerPos: new THREE.Vector3(-2.2, 0, 0.8),
    travelerRotY: 0.55,
  },
};

// Pre-allocated math helpers (zero GC in animation loop)
const _mouse = new THREE.Vector2();
const _targetFogColor = new THREE.Color();
const _camGoalPos = new THREE.Vector3();
const _camGoalTarget = new THREE.Vector3();

export const TimeTravelerCanvas: React.FC<TimeTravelerCanvasProps> = ({
  currentStage,
  selectedTopicId,
  discoveredTopics,
  puzzleSolvedCount,
  celebrationTrigger,
  onSelectTopicFrom3D,
  onPortalActivateFrom3D,
  onCrystalClickFrom3D,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [contextLost, setContextLost] = useState(false);

  // Latest props in refs so the WebGL lifecycle never restarts on React state updates
  const propsRef = useRef({
    currentStage,
    selectedTopicId,
    discoveredTopics,
    puzzleSolvedCount,
    onSelectTopicFrom3D,
    onPortalActivateFrom3D,
    onCrystalClickFrom3D,
  });
  propsRef.current = {
    currentStage,
    selectedTopicId,
    discoveredTopics,
    puzzleSolvedCount,
    onSelectTopicFrom3D,
    onPortalActivateFrom3D,
    onCrystalClickFrom3D,
  };

  const transitionRef = useRef<{
    active: boolean;
    warpPulse: number;
  }>({ active: true, warpPulse: 0 });

  const celebrateFnRef = useRef<(() => void) | null>(null);
  const stagesMapRef = useRef<Record<StageId, StageContext> | null>(null);
  const travelerRef = useRef<ReturnType<typeof createTimeTraveler> | null>(null);

  // Trigger stage transition camera glide when stage changes
  useEffect(() => {
    transitionRef.current.active = true;
    transitionRef.current.warpPulse = 1.0;

    const stages = stagesMapRef.current;
    const traveler = travelerRef.current;
    if (stages && traveler) {
      (Object.keys(stages) as unknown as StageId[]).forEach((id) => {
        stages[id].group.visible = Number(id) === currentStage;
      });
      const preset = STAGE_PRESETS[currentStage];
      traveler.group.position.copy(preset.travelerPos);
      traveler.group.rotation.y = preset.travelerRotY;
    }
  }, [currentStage]);

  // Sync Library & Puzzle 3D visual progress
  useEffect(() => {
    const stages = stagesMapRef.current;
    if (!stages) return;
    stages[StageId.Stage2Library].setProgressState?.({
      discoveredTopics,
      selectedTopicId,
    });
    stages[StageId.Stage4TimePuzzle].setProgressState?.({
      solvedCount: puzzleSolvedCount,
      totalCount: 12,
    });
  }, [discoveredTopics, selectedTopicId, puzzleSolvedCount, currentStage]);

  // Trigger 3D celebration burst + character jump
  useEffect(() => {
    if (celebrationTrigger > 0) {
      celebrateFnRef.current?.();
    }
  }, [celebrationTrigger]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // 1. Software WebGL probe
    const isSoftwareGl = (() => {
      try {
        const probe = document.createElement('canvas').getContext('webgl2');
        if (!probe) return true;
        const ext = probe.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
        const gpu = String(probe.getParameter(param));
        probe.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setContextLost(true);
      return;
    }

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    container.appendChild(renderer.domElement);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const handleContextRestored = () => {
      setContextLost(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);

    // 2. Scene, Camera, Fog & Studio Environment
    const scene = new THREE.Scene();
    const initialPreset = STAGE_PRESETS[propsRef.current.currentStage];
    scene.background = new THREE.Color(initialPreset.fogHex);
    scene.fog = new THREE.FogExp2(initialPreset.fogHex, 0.014);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 120);
    camera.position.copy(initialPreset.pos);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.minDistance = 3.2;
    controls.maxDistance = 16;
    controls.minPolarAngle = 0.25;
    controls.maxPolarAngle = Math.PI * 0.47;
    controls.target.copy(initialPreset.target);

    const cancelCameraGlide = () => {
      transitionRef.current.active = false;
    };
    controls.addEventListener('start', cancelCameraGlide);

    // 3. Bright Outdoor Daylight Three-Point Lighting Rig (<= 3 shadow casters)
    const hemiLight = new THREE.HemisphereLight(0xe0f2fe, 0x94a3b8, 1.35);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff7e6, 2.35);
    keyLight.position.set(10, 16, 10);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 42;
    keyLight.shadow.camera.left = -14;
    keyLight.shadow.camera.right = 14;
    keyLight.shadow.camera.top = 14;
    keyLight.shadow.camera.bottom = -14;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xbae6fd, 0.85);
    rimLight.position.set(-8, 7, -9);
    scene.add(rimLight);

    // 4. Build Worlds & Explorer Character
    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();
    const glowTex = createGlowSpriteTex();
    const skyDome = createSunnySkyDome(glowTex);
    scene.add(skyDome);

    const traveler = createTimeTraveler(glowTex);
    traveler.group.position.copy(initialPreset.travelerPos);
    traveler.group.rotation.y = initialPreset.travelerRotY;
    scene.add(traveler.group);
    travelerRef.current = traveler;

    const stages: Record<StageId, StageContext> = {
      [StageId.Stage1Hub]: createStage1TimeMachine(maxAnisotropy, isSoftwareGl, glowTex),
      [StageId.Stage2Library]: createStage2Library(maxAnisotropy, isSoftwareGl, glowTex),
      [StageId.Stage3VerbHunter]: createStage3VerbHunter(maxAnisotropy, isSoftwareGl, glowTex),
      [StageId.Stage4TimePuzzle]: createStage4TimePuzzle(maxAnisotropy, isSoftwareGl, glowTex),
      [StageId.Stage5FinalMission]: createStage5FinalSanctum(maxAnisotropy, isSoftwareGl, glowTex),
    };
    stagesMapRef.current = stages;

    (Object.keys(stages) as unknown as StageId[]).forEach((id) => {
      const stageCtx = stages[id];
      stageCtx.group.visible = Number(id) === propsRef.current.currentStage;
      scene.add(stageCtx.group);
    });

    // Apply initial progress state to library & puzzle
    stages[StageId.Stage2Library].setProgressState?.({
      discoveredTopics: propsRef.current.discoveredTopics,
      selectedTopicId: propsRef.current.selectedTopicId,
    });
    stages[StageId.Stage4TimePuzzle].setProgressState?.({
      solvedCount: propsRef.current.puzzleSolvedCount,
      totalCount: 12,
    });

    // Celebration Particle Burst Pool
    const burstCount = 48;
    const burstPositions = new Float32Array(burstCount * 3);
    const burstVelocities: THREE.Vector3[] = [];
    for (let i = 0; i < burstCount; i++) {
      burstVelocities.push(new THREE.Vector3());
      burstPositions[i * 3 + 1] = -999;
    }
    const burstGeo = new THREE.BufferGeometry();
    burstGeo.setAttribute('position', new THREE.BufferAttribute(burstPositions, 3));
    const burstMat = new THREE.PointsMaterial({
      color: 0xfbbf24,
      size: 0.28,
      map: glowTex,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    const burstPoints = new THREE.Points(burstGeo, burstMat);
    burstPoints.frustumCulled = false;
    scene.add(burstPoints);

    let burstLife = 0;
    celebrateFnRef.current = () => {
      traveler.celebrate();
      burstLife = 1.2;
      const origin = traveler.group.position;
      const attr = burstGeo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < burstCount; i++) {
        attr.setXYZ(i, origin.x, origin.y + 1.3, origin.z);
        const angle = (i / burstCount) * Math.PI * 2;
        const speed = 1.4 + Math.random() * 2.2;
        burstVelocities[i].set(
          Math.cos(angle) * speed,
          2.0 + Math.random() * 2.8,
          Math.sin(angle) * speed
        );
      }
      attr.needsUpdate = true;
    };

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // 5. Raycasting for 3D Interaction
    const raycaster = new THREE.Raycaster();
    let pointerDownPos = { x: 0, y: 0 };
    let lastHoverCheck = 0;

    const updateMouseNDC = (clientX: number, clientY: number) => {
      const rect = renderer.domElement.getBoundingClientRect();
      _mouse.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      _mouse.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    };

    const onPointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
    };

    const onPointerUp = (e: PointerEvent) => {
      const dx = e.clientX - pointerDownPos.x;
      const dy = e.clientY - pointerDownPos.y;
      if (Math.hypot(dx, dy) > 8) return; // Was an orbit drag, not a click

      updateMouseNDC(e.clientX, e.clientY);
      const activeStage = stages[propsRef.current.currentStage];
      if (!activeStage || activeStage.clickables.length === 0) return;

      raycaster.setFromCamera(_mouse, camera);
      const hits = raycaster.intersectObjects(activeStage.clickables, false);
      if (hits.length === 0) return;

      const hit = hits[0].object;
      if (hit.userData.topicId && propsRef.current.onSelectTopicFrom3D) {
        propsRef.current.onSelectTopicFrom3D(hit.userData.topicId);
      } else if (hit.userData.action === 'enter-portal' && propsRef.current.onPortalActivateFrom3D) {
        propsRef.current.onPortalActivateFrom3D();
      } else if (hit.userData.action === 'inspect-machine') {
        traveler.celebrate();
      } else if (
        typeof hit.userData.crystalIndex === 'number' &&
        propsRef.current.onCrystalClickFrom3D
      ) {
        propsRef.current.onCrystalClickFrom3D(hit.userData.crystalIndex);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      const now = performance.now();
      if (now - lastHoverCheck < 55) return;
      lastHoverCheck = now;

      const activeStage = stages[propsRef.current.currentStage];
      if (!activeStage || activeStage.clickables.length === 0) {
        renderer.domElement.style.cursor = 'grab';
        return;
      }
      updateMouseNDC(e.clientX, e.clientY);
      raycaster.setFromCamera(_mouse, camera);
      const hits = raycaster.intersectObjects(activeStage.clickables, false);
      renderer.domElement.style.cursor = hits.length > 0 ? 'pointer' : 'grab';
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);
    renderer.domElement.addEventListener('pointermove', onPointerMove);

    // 6. Responsive ResizeObserver
    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const resizeObs = new ResizeObserver(handleResize);
    resizeObs.observe(container);

    // 7. Animation Loop with Software-WebGL afterDraw Pacing
    const clock = new THREE.Clock();
    let frameId = 0;
    let disposed = false;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function tick() {
      if (disposed) return;
      const delta = Math.min(clock.getDelta(), 0.1);
      const elapsed = clock.getElapsedTime();

      const stageId = propsRef.current.currentStage;
      const preset = STAGE_PRESETS[stageId];

      // Smoothly transition background & fog color
      _targetFogColor.setHex(preset.fogHex);
      if (scene.background instanceof THREE.Color) {
        scene.background.lerp(_targetFogColor, 1 - Math.exp(-4 * delta));
      }
      if (scene.fog instanceof THREE.FogExp2) {
        scene.fog.color.lerp(_targetFogColor, 1 - Math.exp(-4 * delta));
      }

      // Smooth camera preset glide
      if (transitionRef.current.active) {
        _camGoalPos.copy(preset.pos);
        _camGoalTarget.copy(preset.target);

        camera.position.x = THREE.MathUtils.damp(camera.position.x, _camGoalPos.x, 4.5, delta);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, _camGoalPos.y, 4.5, delta);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, _camGoalPos.z, 4.5, delta);

        controls.target.x = THREE.MathUtils.damp(controls.target.x, _camGoalTarget.x, 5.5, delta);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, _camGoalTarget.y, 5.5, delta);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, _camGoalTarget.z, 5.5, delta);

        if (camera.position.distanceTo(_camGoalPos) < 0.04) {
          transitionRef.current.active = false;
        }
      }

      // Warp FOV pulse during portal jump
      if (transitionRef.current.warpPulse > 0.01) {
        transitionRef.current.warpPulse = THREE.MathUtils.damp(
          transitionRef.current.warpPulse,
          0,
          5,
          delta
        );
        camera.fov = 50 + transitionRef.current.warpPulse * 14;
        camera.updateProjectionMatrix();
      } else if (Math.abs(camera.fov - 50) > 0.05) {
        camera.fov = 50;
        camera.updateProjectionMatrix();
      }

      // Update active stage & character
      stages[stageId].update(elapsed, delta);
      traveler.update(elapsed, delta);
      skyDome.rotation.y = elapsed * 0.012;

      // Update celebration particles
      if (burstLife > 0) {
        burstLife = Math.max(0, burstLife - delta);
        burstMat.opacity = Math.min(1, burstLife * 1.1);
        const attr = burstGeo.attributes.position as THREE.BufferAttribute;
        for (let i = 0; i < burstCount; i++) {
          burstVelocities[i].y -= 6.5 * delta;
          attr.setXYZ(
            i,
            attr.getX(i) + burstVelocities[i].x * delta,
            attr.getY(i) + burstVelocities[i].y * delta,
            attr.getZ(i) + burstVelocities[i].z * delta
          );
        }
        attr.needsUpdate = true;
      } else if (burstMat.opacity > 0) {
        burstMat.opacity = 0;
      }

      controls.update();
      renderer.render(scene, camera);

      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    }

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObs.disconnect();
      controls.removeEventListener('start', cancelCameraGlide);
      controls.dispose();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);

      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const mesh = obj as THREE.Mesh;
          mesh.geometry?.dispose();
          if (Array.isArray(mesh.material)) {
            mesh.material.forEach((m) => m.dispose());
          } else {
            mesh.material?.dispose();
          }
        }
      });
      envTex.dispose();
      glowTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentElement === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#87cefa]">
      <div ref={mountRef} className="w-full h-full" />
      {contextLost && (
        <div className="absolute inset-0 flex items-center justify-center bg-[#090e1a] text-center p-6">
          <div className="max-w-md rounded-xl border border-white/15 bg-slate-900/95 p-6">
            <h2 className="font-display text-xl font-semibold text-amber-300">
              Mode Visual 2D Aktif
            </h2>
            <p className="mt-2 text-sm text-slate-300">
              Perangkatmu menonaktifkan akselerasi WebGL 3D. Kamu tetap dapat menjalankan seluruh materi, permainan, dan evaluasi Simple Past Tense dengan lancar.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
