import React, { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Footprints } from 'lucide-react';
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
const _camFwd = new THREE.Vector3();
const _camRight = new THREE.Vector3();
const _moveVec = new THREE.Vector3();
const _walkHit = new THREE.Vector3();
const _groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);

function shortestAngleLerp(current: number, target: number, factor: number): number {
  let diff = ((target - current + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return current + diff * factor;
}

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
  const keysPressedRef = useRef<Record<string, boolean>>({});
  const dpadInputRef = useRef<{ x: number; z: number }>({ x: 0, z: 0 });
  const walkTargetRef = useRef<THREE.Vector3 | null>(null);

  // Trigger stage transition camera glide when stage changes
  useEffect(() => {
    transitionRef.current.active = true;
    transitionRef.current.warpPulse = 1.0;
    walkTargetRef.current = null;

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

    // Walk destination ring indicator on ground
    const walkMarkerMat = new THREE.MeshBasicMaterial({
      color: 0x0284c7,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const walkMarker = new THREE.Mesh(new THREE.RingGeometry(0.28, 0.42, 24), walkMarkerMat);
    walkMarker.rotation.x = -Math.PI / 2;
    walkMarker.position.y = 0.035;
    scene.add(walkMarker);

    // Keyboard movement listeners (WASD / Arrow keys + Space jump)
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      keysPressedRef.current[e.code] = true;
      if (e.code === 'Space') {
        e.preventDefault();
        traveler.celebrate();
      }
      if (
        e.code === 'KeyW' ||
        e.code === 'KeyA' ||
        e.code === 'KeyS' ||
        e.code === 'KeyD' ||
        e.code === 'ArrowUp' ||
        e.code === 'ArrowDown' ||
        e.code === 'ArrowLeft' ||
        e.code === 'ArrowRight'
      ) {
        walkTargetRef.current = null; // Manual keyboard overrides click-walk
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keysPressedRef.current[e.code] = false;
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    // 5. Raycasting for 3D Object Interaction & Click-Ground-to-Walk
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
      raycaster.setFromCamera(_mouse, camera);

      if (activeStage && activeStage.clickables.length > 0) {
        const hits = raycaster.intersectObjects(activeStage.clickables, false);
        if (hits.length > 0) {
          const hit = hits[0].object;
          if (hit.userData.topicId && propsRef.current.onSelectTopicFrom3D) {
            propsRef.current.onSelectTopicFrom3D(hit.userData.topicId);
            return;
          } else if (
            hit.userData.action === 'enter-portal' &&
            propsRef.current.onPortalActivateFrom3D
          ) {
            propsRef.current.onPortalActivateFrom3D();
            return;
          } else if (hit.userData.action === 'inspect-machine') {
            traveler.celebrate();
            return;
          } else if (
            typeof hit.userData.crystalIndex === 'number' &&
            propsRef.current.onCrystalClickFrom3D
          ) {
            propsRef.current.onCrystalClickFrom3D(hit.userData.crystalIndex);
            return;
          }
        }
      }

      // Click empty plaza ground -> walk student there!
      if (raycaster.ray.intersectPlane(_groundPlane, _walkHit)) {
        const maxR = propsRef.current.currentStage === StageId.Stage4TimePuzzle ? 7.2 : 8.4;
        const dist = Math.hypot(_walkHit.x, _walkHit.z);
        if (dist <= 16) {
          if (dist > maxR) {
            _walkHit.multiplyScalar(maxR / dist);
          }
          if (!walkTargetRef.current) {
            walkTargetRef.current = new THREE.Vector3();
          }
          walkTargetRef.current.set(_walkHit.x, 0, _walkHit.z);
        }
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      const now = performance.now();
      if (now - lastHoverCheck < 55) return;
      lastHoverCheck = now;

      const activeStage = stages[propsRef.current.currentStage];
      if (!activeStage || activeStage.clickables.length === 0) {
        renderer.domElement.style.cursor = 'pointer';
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

      // Character movement (Keyboard / D-Pad / Click-ground)
      const keys = keysPressedRef.current;
      const dpad = dpadInputRef.current;
      let inputX = (keys['KeyD'] || keys['ArrowRight'] ? 1 : 0) - (keys['KeyA'] || keys['ArrowLeft'] ? 1 : 0) + dpad.x;
      let inputZ = (keys['KeyW'] || keys['ArrowUp'] ? 1 : 0) - (keys['KeyS'] || keys['ArrowDown'] ? 1 : 0) - dpad.z;

      let isMoving = false;
      const walkSpeed = 3.4;

      if (Math.abs(inputX) > 0.01 || Math.abs(inputZ) > 0.01) {
        walkTargetRef.current = null;
        camera.getWorldDirection(_camFwd);
        _camFwd.y = 0;
        if (_camFwd.lengthSq() < 0.001) _camFwd.set(0, 0, -1);
        _camFwd.normalize();
        _camRight.set(-_camFwd.z, 0, _camFwd.x);

        _moveVec
          .set(0, 0, 0)
          .addScaledVector(_camFwd, inputZ)
          .addScaledVector(_camRight, inputX);

        if (_moveVec.lengthSq() > 0.001) {
          _moveVec.normalize();
          traveler.group.position.x += _moveVec.x * walkSpeed * delta;
          traveler.group.position.z += _moveVec.z * walkSpeed * delta;
          const targetYaw = Math.atan2(_moveVec.x, _moveVec.z);
          traveler.group.rotation.y = shortestAngleLerp(
            traveler.group.rotation.y,
            targetYaw,
            1 - Math.exp(-12 * delta)
          );
          isMoving = true;
        }
      } else if (walkTargetRef.current) {
        const dx = walkTargetRef.current.x - traveler.group.position.x;
        const dz = walkTargetRef.current.z - traveler.group.position.z;
        const dist = Math.hypot(dx, dz);
        if (dist > 0.14) {
          const step = Math.min(dist, walkSpeed * delta);
          traveler.group.position.x += (dx / dist) * step;
          traveler.group.position.z += (dz / dist) * step;
          const targetYaw = Math.atan2(dx, dz);
          traveler.group.rotation.y = shortestAngleLerp(
            traveler.group.rotation.y,
            targetYaw,
            1 - Math.exp(-12 * delta)
          );
          isMoving = true;

          walkMarker.position.set(walkTargetRef.current.x, 0.035, walkTargetRef.current.z);
          const pulse = 0.85 + Math.sin(elapsed * 8) * 0.15;
          walkMarker.scale.setScalar(pulse);
          walkMarkerMat.opacity = 0.85;
        } else {
          walkTargetRef.current = null;
          walkMarkerMat.opacity = 0;
        }
      } else if (walkMarkerMat.opacity > 0) {
        walkMarkerMat.opacity = 0;
      }

      // Clamp character inside safe walkable plaza perimeter
      const maxWalkR = stageId === StageId.Stage4TimePuzzle ? 7.2 : 8.4;
      const curR = Math.hypot(traveler.group.position.x, traveler.group.position.z);
      if (curR > maxWalkR) {
        const scaleBack = maxWalkR / curR;
        traveler.group.position.x *= scaleBack;
        traveler.group.position.z *= scaleBack;
      }
      // Keep clear of Stage 1 Time Machine dais center
      if (stageId === StageId.Stage1Hub) {
        const mx = traveler.group.position.x - 0;
        const mz = traveler.group.position.z - -1.6;
        const md = Math.hypot(mx, mz);
        if (md > 0.001 && md < 2.55) {
          traveler.group.position.x = (mx / md) * 2.55;
          traveler.group.position.z = -1.6 + (mz / md) * 2.55;
        }
      }

      // Update active stage & character
      stages[stageId].update(elapsed, delta);
      traveler.update(elapsed, delta, isMoving);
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
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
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

  const setDpad = (x: number, z: number) => {
    dpadInputRef.current = { x, z };
  };

  // Position D-pad on the opposite open 3D corner of the active stage panel
  const dpadCornerClass =
    currentStage === StageId.Stage3VerbHunter || currentStage === StageId.Stage5FinalMission
      ? 'left-4 bottom-4'
      : currentStage === StageId.Stage2Library
        ? 'right-4 bottom-24'
        : 'right-4 bottom-4';

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#87cefa]">
      <div ref={mountRef} className="w-full h-full" />

      {/* Compact On-Screen Character Movement Controls (Desktop open corner) */}
      {!contextLost && (
        <div
          className={`hidden lg:flex flex-col items-center gap-1.5 fixed ${dpadCornerClass} z-20 pointer-events-auto select-none`}
        >
          <div className="rounded-xl border border-white/20 bg-[#0b1120]/85 p-2 shadow-xl">
            <div className="grid grid-cols-3 gap-1 w-[108px]">
              <div />
              <button
                type="button"
                aria-label="Jalan maju"
                onPointerDown={() => setDpad(0, -1)}
                onPointerUp={() => setDpad(0, 0)}
                onPointerLeave={() => setDpad(0, 0)}
                onPointerCancel={() => setDpad(0, 0)}
                className="h-8 rounded-md bg-slate-800 hover:bg-amber-500 hover:text-slate-950 text-slate-100 flex items-center justify-center transition-colors"
              >
                <ArrowUp className="w-4 h-4" />
              </button>
              <div />

              <button
                type="button"
                aria-label="Jalan ke kiri"
                onPointerDown={() => setDpad(-1, 0)}
                onPointerUp={() => setDpad(0, 0)}
                onPointerLeave={() => setDpad(0, 0)}
                onPointerCancel={() => setDpad(0, 0)}
                className="h-8 rounded-md bg-slate-800 hover:bg-amber-500 hover:text-slate-950 text-slate-100 flex items-center justify-center transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                aria-label="Lompat"
                title="Lompat (Spasi)"
                onClick={() => celebrateFnRef.current?.()}
                className="h-8 rounded-md bg-amber-500 hover:bg-amber-400 text-slate-950 flex items-center justify-center transition-colors"
              >
                <Footprints className="w-4 h-4" />
              </button>
              <button
                type="button"
                aria-label="Jalan ke kanan"
                onPointerDown={() => setDpad(1, 0)}
                onPointerUp={() => setDpad(0, 0)}
                onPointerLeave={() => setDpad(0, 0)}
                onPointerCancel={() => setDpad(0, 0)}
                className="h-8 rounded-md bg-slate-800 hover:bg-amber-500 hover:text-slate-950 text-slate-100 flex items-center justify-center transition-colors"
              >
                <ArrowRight className="w-4 h-4" />
              </button>

              <div />
              <button
                type="button"
                aria-label="Jalan mundur"
                onPointerDown={() => setDpad(0, 1)}
                onPointerUp={() => setDpad(0, 0)}
                onPointerLeave={() => setDpad(0, 0)}
                onPointerCancel={() => setDpad(0, 0)}
                className="h-8 rounded-md bg-slate-800 hover:bg-amber-500 hover:text-slate-950 text-slate-100 flex items-center justify-center transition-colors"
              >
                <ArrowDown className="w-4 h-4" />
              </button>
              <div />
            </div>
            <div className="mt-1.5 text-[10px] text-slate-300 text-center whitespace-nowrap">
              WASD / Klik Lantai · Spasi
            </div>
          </div>
        </div>
      )}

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
