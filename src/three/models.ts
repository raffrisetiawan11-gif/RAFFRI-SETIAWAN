import * as THREE from 'three';
import { LIBRARY_TOPICS } from '../data/curriculum';
import {
  createClockDialTexture,
  createFloorCompassTexture,
  createSoftGlowTexture,
  createVortexTexture,
} from './textures';

export interface CharacterController {
  group: THREE.Group;
  update: (elapsed: number, delta: number) => void;
  celebrate: () => void;
}

export interface StageContext {
  group: THREE.Group;
  clickables: THREE.Object3D[];
  update: (elapsed: number, delta: number) => void;
  setProgressState?: (state: {
    discoveredTopics?: string[];
    selectedTopicId?: string | null;
    solvedCount?: number;
    totalCount?: number;
  }) => void;
}

function createContactShadow(radius: number, glowTex: THREE.Texture, opacity = 0.45): THREE.Mesh {
  const mat = new THREE.MeshBasicMaterial({
    map: glowTex,
    color: 0x020617,
    transparent: true,
    opacity,
    depthWrite: false,
  });
  const plane = new THREE.Mesh(new THREE.PlaneGeometry(radius * 2, radius * 2), mat);
  plane.rotation.x = -Math.PI / 2;
  plane.position.y = 0.015;
  return plane;
}

export function createTimeTraveler(glowTex: THREE.Texture): CharacterController {
  const root = new THREE.Group();

  const bodyPivot = new THREE.Group();
  root.add(bodyPivot);
  root.add(createContactShadow(0.7, glowTex, 0.5));

  const bootMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.75, metalness: 0.15 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.85, metalness: 0.05 });
  const jacketMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.55, metalness: 0.1 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.28, metalness: 0.78 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xf1c27d, roughness: 0.65, metalness: 0.02 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x1e1b4b, roughness: 0.8, metalness: 0.05 });
  const visorMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0284c7,
    emissiveIntensity: 0.7,
    roughness: 0.15,
    metalness: 0.6,
  });

  // Boots & legs (grounded at y=0)
  const leftLeg = new THREE.Group();
  leftLeg.position.set(-0.14, 0.45, 0);
  const leftThigh = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.08, 0.36, 12), pantsMat);
  leftThigh.position.y = -0.14;
  leftThigh.castShadow = true;
  const leftBoot = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.14, 0.26), bootMat);
  leftBoot.position.set(0, -0.38, 0.04);
  leftBoot.castShadow = true;
  leftLeg.add(leftThigh, leftBoot);

  const rightLeg = new THREE.Group();
  rightLeg.position.set(0.14, 0.45, 0);
  const rightThigh = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.08, 0.36, 12), pantsMat);
  rightThigh.position.y = -0.14;
  rightThigh.castShadow = true;
  const rightBoot = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.14, 0.26), bootMat);
  rightBoot.position.set(0, -0.38, 0.04);
  rightBoot.castShadow = true;
  rightLeg.add(rightThigh, rightBoot);

  bodyPivot.add(leftLeg, rightLeg);

  // Torso jacket + utility belt
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.21, 0.55, 16), jacketMat);
  torso.position.y = 0.78;
  torso.castShadow = true;
  bodyPivot.add(torso);

  const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.225, 0.225, 0.08, 16), trimMat);
  belt.position.y = 0.56;
  bodyPivot.add(belt);

  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.045, 10, 20), trimMat);
  collar.rotation.x = Math.PI / 2;
  collar.position.y = 1.04;
  bodyPivot.add(collar);

  // Chrono-backpack
  const pack = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.38, 0.16), bootMat);
  pack.position.set(0, 0.8, -0.24);
  pack.castShadow = true;
  const packCore = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.22, 12), visorMat);
  packCore.position.set(0, 0.82, -0.33);
  const antenna = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.02, 0.28, 8), trimMat);
  antenna.position.set(0.1, 1.1, -0.24);
  bodyPivot.add(pack, packCore, antenna);

  // Arms + wrist chronometer
  const leftArm = new THREE.Group();
  leftArm.position.set(-0.31, 0.96, 0);
  const leftSleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.065, 0.44, 12), jacketMat);
  leftSleeve.position.y = -0.18;
  leftSleeve.castShadow = true;
  const leftHand = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 12), skinMat);
  leftHand.position.y = -0.43;
  const chronoBand = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.082, 0.07, 12), visorMat);
  chronoBand.position.y = -0.34;
  leftArm.add(leftSleeve, leftHand, chronoBand);

  const rightArm = new THREE.Group();
  rightArm.position.set(0.31, 0.96, 0);
  const rightSleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.065, 0.44, 12), jacketMat);
  rightSleeve.position.y = -0.18;
  rightSleeve.castShadow = true;
  const rightHand = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 12), skinMat);
  rightHand.position.y = -0.43;
  rightArm.add(rightSleeve, rightHand);

  bodyPivot.add(leftArm, rightArm);

  // Head, hair, and glowing explorer goggles
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.28, 0);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.21, 20, 20), skinMat);
  head.castShadow = true;
  const hairCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.222, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.56),
    hairMat
  );
  hairCap.rotation.x = -0.22;
  hairCap.position.y = 0.02;

  const goggleFrame = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.11, 0.12), trimMat);
  goggleFrame.position.set(0, 0.06, 0.17);
  const goggleLens = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.075, 0.13), visorMat);
  goggleLens.position.set(0, 0.06, 0.175);

  headGroup.add(head, hairCap, goggleFrame, goggleLens);
  bodyPivot.add(headGroup);

  let jumpTimer = 0;

  return {
    group: root,
    celebrate() {
      jumpTimer = 0.85;
    },
    update(elapsed: number, delta: number) {
      // Idle breathing & subtle look
      const breath = Math.sin(elapsed * 2.4) * 0.02;
      bodyPivot.position.y = breath;
      leftArm.rotation.x = Math.sin(elapsed * 2.0) * 0.08;
      rightArm.rotation.x = -Math.sin(elapsed * 2.0) * 0.08;
      headGroup.rotation.y = Math.sin(elapsed * 0.9) * 0.12;

      if (jumpTimer > 0) {
        jumpTimer = Math.max(0, jumpTimer - delta);
        const phase = 1 - jumpTimer / 0.85;
        const arc = Math.sin(phase * Math.PI) * 0.55;
        bodyPivot.position.y = arc;
        rightArm.rotation.z = Math.sin(phase * Math.PI) * 2.2;
        leftArm.rotation.z = -Math.sin(phase * Math.PI) * 1.4;
      } else {
        rightArm.rotation.z = THREE.MathUtils.damp(rightArm.rotation.z, -0.1, 8, delta);
        leftArm.rotation.z = THREE.MathUtils.damp(leftArm.rotation.z, 0.1, 8, delta);
      }
    },
  };
}

function createTimePortal(vortexTex: THREE.Texture, accentColor = 0x38bdf8): {
  group: THREE.Group;
  update: (elapsed: number) => void;
} {
  const group = new THREE.Group();

  const stoneMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.72, metalness: 0.25 });
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.28, metalness: 0.85 });
  const runeMat = new THREE.MeshStandardMaterial({
    color: accentColor,
    emissive: accentColor,
    emissiveIntensity: 1.1,
    roughness: 0.2,
    metalness: 0.4,
  });

  // Base platform
  const base = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.5, 0.28, 8), stoneMat);
  base.position.y = 0.14;
  base.receiveShadow = true;
  group.add(base);

  // Arch pillars
  [-1.55, 1.55].forEach((x) => {
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.46, 3.2, 0.56), stoneMat);
    pillar.position.set(x, 1.75, 0);
    pillar.castShadow = true;
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.24, 0.68), brassMat);
    cap.position.set(x, 3.35, 0);
    group.add(pillar, cap);
  });

  // Outer & inner portal rings
  const outerRing = new THREE.Mesh(new THREE.TorusGeometry(1.58, 0.14, 16, 48), brassMat);
  outerRing.position.y = 2.05;
  outerRing.castShadow = true;

  const runeRing = new THREE.Mesh(new THREE.TorusGeometry(1.36, 0.055, 12, 48), runeMat);
  runeRing.position.y = 2.05;

  const vortex = new THREE.Mesh(
    new THREE.CircleGeometry(1.3, 36),
    new THREE.MeshBasicMaterial({
      map: vortexTex,
      transparent: true,
      opacity: 0.85,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  vortex.position.y = 2.05;
  vortex.renderOrder = 5;

  group.add(outerRing, runeRing, vortex);

  return {
    group,
    update(elapsed: number) {
      vortex.rotation.z = elapsed * 0.7;
      runeRing.rotation.z = -elapsed * 0.35;
    },
  };
}

export function createStage1TimeMachine(
  maxAnisotropy: number,
  isSoftwareGl: boolean,
  glowTex: THREE.Texture
): StageContext {
  const group = new THREE.Group();
  const clickables: THREE.Object3D[] = [];

  const floorTex = createFloorCompassTexture(maxAnisotropy, '#0f172a', '#38bdf8', '#f59e0b');
  const clockTex = createClockDialTexture(maxAnisotropy);
  const vortexTex = createVortexTexture(maxAnisotropy, '#38bdf8');

  // Expansive lab floor
  const floor = new THREE.Mesh(
    new THREE.CircleGeometry(28, 64),
    new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.7, metalness: 0.2 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  group.add(floor);

  // Futuristic Time Machine centerpiece
  const machine = new THREE.Group();
  machine.position.set(0, 0, -1.6);
  group.add(machine);

  const daisMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.6, metalness: 0.35 });
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.24, metalness: 0.88 });
  const steelMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.32, metalness: 0.8 });
  const coreMat = new THREE.MeshPhysicalMaterial({
    color: 0x38bdf8,
    emissive: 0x0284c7,
    emissiveIntensity: 0.85,
    roughness: 0.1,
    metalness: 0.1,
    transmission: isSoftwareGl ? 0 : 0.75,
    transparent: true,
    opacity: isSoftwareGl ? 0.65 : 1,
    ior: 1.5,
    thickness: 1.2,
  });

  const step1 = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.5, 0.25, 12), daisMat);
  step1.position.y = 0.125;
  step1.receiveShadow = true;
  const step2 = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.7, 0.25, 12), steelMat);
  step2.position.y = 0.375;
  step2.receiveShadow = true;
  machine.add(step1, step2);

  // 4 energy pylons
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const pylon = new THREE.Group();
    pylon.position.set(Math.cos(a) * 2.1, 0.5, Math.sin(a) * 2.1);
    pylon.rotation.y = -a;
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.28, 2.2, 0.28), daisMat);
    body.position.y = 1.1;
    body.castShadow = true;
    const tip = new THREE.Mesh(new THREE.OctahedronGeometry(0.2, 0), brassMat);
    tip.position.y = 2.35;
    pylon.add(body, tip);
    machine.add(pylon);
  }

  // Rotating gyroscopic rings
  const outerGyro = new THREE.Mesh(new THREE.TorusGeometry(1.65, 0.09, 16, 48), brassMat);
  outerGyro.position.y = 2.25;
  outerGyro.castShadow = true;

  const innerGyro = new THREE.Mesh(new THREE.TorusGeometry(1.25, 0.075, 16, 48), steelMat);
  innerGyro.position.y = 2.25;
  innerGyro.castShadow = true;

  // Crystal core & holographic clock dial
  const crystalCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.55, 1), coreMat);
  crystalCore.position.y = 2.25;

  const clockDisc = new THREE.Mesh(
    new THREE.CircleGeometry(0.92, 32),
    new THREE.MeshBasicMaterial({ map: clockTex, transparent: true, opacity: 0.92, side: THREE.DoubleSide })
  );
  clockDisc.position.set(0, 2.25, -0.05);

  // Clock hands
  const hourHand = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.42, 0.03), brassMat);
  hourHand.position.set(0, 2.25, 0.02);
  const minuteHand = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.62, 0.03), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
  minuteHand.position.set(0, 2.25, 0.04);

  machine.add(outerGyro, innerGyro, crystalCore, clockDisc, hourHand, minuteHand);

  // Interactive hit sphere for Time Machine
  const machineHit = new THREE.Mesh(
    new THREE.SphereGeometry(1.8, 12, 12),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  machineHit.position.set(0, 2.2, -1.6);
  machineHit.userData.action = 'inspect-machine';
  group.add(machineHit);
  clickables.push(machineHit);

  // Portal on right side
  const portal = createTimePortal(vortexTex, 0xf59e0b);
  portal.group.position.set(4.5, 0, -2.5);
  portal.group.rotation.y = -0.45;
  group.add(portal.group);

  const portalHit = new THREE.Mesh(
    new THREE.BoxGeometry(3.2, 3.6, 1.0),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  portalHit.position.set(4.5, 1.8, -2.5);
  portalHit.rotation.y = -0.45;
  portalHit.userData.action = 'enter-portal';
  group.add(portalHit);
  clickables.push(portalHit);

  // Background starfield / temporal motes
  const moteCount = 120;
  const moteGeo = new THREE.OctahedronGeometry(0.08, 0);
  const moteMat = new THREE.MeshBasicMaterial({ color: 0x7dd3fc });
  const motes = new THREE.InstancedMesh(moteGeo, moteMat, moteCount);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < moteCount; i++) {
    const r = 6 + Math.random() * 14;
    const a = Math.random() * Math.PI * 2;
    dummy.position.set(Math.cos(a) * r, 0.6 + Math.random() * 6, Math.sin(a) * r);
    dummy.scale.setScalar(0.6 + Math.random() * 0.9);
    dummy.updateMatrix();
    motes.setMatrixAt(i, dummy.matrix);
  }
  motes.instanceMatrix.needsUpdate = true;
  motes.computeBoundingSphere();
  group.add(motes);
  group.add(createContactShadow(3.6, glowTex, 0.35));

  return {
    group,
    clickables,
    update(elapsed: number) {
      outerGyro.rotation.y = elapsed * 0.55;
      outerGyro.rotation.x = Math.sin(elapsed * 0.4) * 0.25;
      innerGyro.rotation.x = elapsed * 0.8;
      innerGyro.rotation.z = elapsed * 0.4;
      crystalCore.rotation.y = -elapsed * 0.9;
      crystalCore.position.y = 2.25 + Math.sin(elapsed * 2) * 0.08;
      // Time machine clocks run backwards to symbolize traveling into the past!
      minuteHand.rotation.z = elapsed * 1.4;
      hourHand.rotation.z = elapsed * 0.25;
      portal.update(elapsed);
      motes.rotation.y = elapsed * 0.04;
    },
  };
}

function buildArtifactMesh(topicIndex: number, colorHex: string): THREE.Group {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({
    color: colorHex,
    emissive: colorHex,
    emissiveIntensity: 0.35,
    roughness: 0.25,
    metalness: 0.65,
  });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.25, metalness: 0.85 });

  switch (topicIndex) {
    case 1: {
      // Hourglass
      const top = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.34, 16), mat);
      top.rotation.x = Math.PI;
      top.position.y = 0.35;
      const bot = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.34, 16), mat);
      bot.position.y = 0.05;
      const cap1 = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.06, 16), goldMat);
      cap1.position.y = 0.54;
      const cap2 = cap1.clone();
      cap2.position.y = -0.14;
      g.add(top, bot, cap1, cap2);
      break;
    }
    case 2: {
      // Chrono Blueprint Prism
      const slab = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.56, 0.08), mat);
      slab.position.y = 0.2;
      const frame = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.035, 10, 24), goldMat);
      frame.position.y = 0.2;
      g.add(slab, frame);
      break;
    }
    case 3: {
      // Sunlit Scroll
      const scroll = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.54, 16), mat);
      scroll.rotation.z = Math.PI / 5;
      scroll.position.y = 0.2;
      const ring1 = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.025, 8, 16), goldMat);
      ring1.rotation.z = Math.PI / 5;
      ring1.position.y = 0.2;
      g.add(scroll, ring1);
      break;
    }
    case 4: {
      // Shadow Prism
      const prism = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0), mat);
      prism.position.y = 0.2;
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.03, 10, 24), goldMat);
      ring.rotation.x = Math.PI / 3;
      ring.position.y = 0.2;
      g.add(prism, ring);
      break;
    }
    case 5: {
      // Inquiry Astrolabe
      const r1 = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.035, 10, 28), goldMat);
      r1.position.y = 0.2;
      const r2 = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.03, 10, 24), mat);
      r2.rotation.y = Math.PI / 2;
      r2.position.y = 0.2;
      const core = new THREE.Mesh(new THREE.SphereGeometry(0.1, 14, 14), mat);
      core.position.y = 0.2;
      g.add(r1, r2, core);
      break;
    }
    case 6: {
      // Twin Verb Crystals
      const c1 = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.5, 6), mat);
      c1.position.set(-0.14, 0.2, 0);
      c1.rotation.z = 0.18;
      const c2 = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.5, 6), goldMat);
      c2.position.set(0.14, 0.24, 0);
      c2.rotation.z = -0.18;
      g.add(c1, c2);
      break;
    }
    case 7: {
      // Balance Scale
      const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, 0.55, 10), goldMat);
      pillar.position.y = 0.18;
      const beam = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.045, 0.045), goldMat);
      beam.position.y = 0.42;
      const panL = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.08, 0.06, 12), mat);
      panL.position.set(-0.26, 0.26, 0);
      const panR = panL.clone();
      panR.position.x = 0.26;
      g.add(pillar, beam, panL, panR);
      break;
    }
    default: {
      // Calendar Sundial
      const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.06, 20), mat);
      disc.rotation.x = Math.PI / 4;
      disc.position.y = 0.2;
      const gnomon = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.36, 4), goldMat);
      gnomon.position.set(0, 0.3, 0.06);
      g.add(disc, gnomon);
      break;
    }
  }
  return g;
}

export function createStage2Library(
  maxAnisotropy: number,
  _isSoftwareGl: boolean,
  _glowTex: THREE.Texture
): StageContext {
  const group = new THREE.Group();
  const clickables: THREE.Object3D[] = [];

  const floorTex = createFloorCompassTexture(maxAnisotropy, '#141a29', '#f59e0b', '#38bdf8');
  const floor = new THREE.Mesh(
    new THREE.CircleGeometry(24, 64),
    new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.62, metalness: 0.18 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  group.add(floor);

  const woodMat = new THREE.MeshStandardMaterial({ color: 0x3b2416, roughness: 0.78, metalness: 0.08 });
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.3, metalness: 0.85 });

  // 5 tall curved bookshelves forming the Library Archive behind pedestals
  const shelfCount = 5;
  for (let i = 0; i < shelfCount; i++) {
    const angle = -Math.PI * 0.78 + (i / (shelfCount - 1)) * (Math.PI * 0.56);
    const radius = 9.2;
    const shelf = new THREE.Group();
    shelf.position.set(Math.cos(angle) * radius, 0, Math.sin(angle) * radius);
    shelf.lookAt(0, 0, 0);

    const frame = new THREE.Mesh(new THREE.BoxGeometry(3.1, 4.4, 0.65), woodMat);
    frame.position.y = 2.2;
    frame.castShadow = true;
    frame.receiveShadow = true;
    const crown = new THREE.Mesh(new THREE.BoxGeometry(3.3, 0.22, 0.75), brassMat);
    crown.position.y = 4.45;
    shelf.add(frame, crown);

    // Shelf planks
    for (let p = 0; p < 4; p++) {
      const plank = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.08, 0.72), brassMat);
      plank.position.set(0, 0.75 + p * 0.95, 0.04);
      shelf.add(plank);
    }
    group.add(shelf);
  }

  // Instanced colorful books across the shelves (performance-friendly)
  const bookTotal = 120;
  const bookGeo = new THREE.BoxGeometry(0.14, 0.42, 0.28);
  const bookMat = new THREE.MeshStandardMaterial({ roughness: 0.65, metalness: 0.05 });
  const books = new THREE.InstancedMesh(bookGeo, bookMat, bookTotal);
  const dummy = new THREE.Object3D();
  const palette = [0x0284c7, 0xd97706, 0x059669, 0xe11d48, 0x7c3aed, 0x0d9488];
  const color = new THREE.Color();
  let bi = 0;
  for (let s = 0; s < shelfCount; s++) {
    const angle = -Math.PI * 0.78 + (s / (shelfCount - 1)) * (Math.PI * 0.56);
    const radius = 8.95;
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 6; col++) {
        if (bi >= bookTotal) break;
        const offset = (col - 2.5) * 0.42;
        const tangentX = -Math.sin(angle) * offset;
        const tangentZ = Math.cos(angle) * offset;
        dummy.position.set(
          Math.cos(angle) * radius + tangentX,
          1.0 + row * 0.95,
          Math.sin(angle) * radius + tangentZ
        );
        dummy.rotation.set(0, -angle + Math.PI / 2, 0);
        dummy.scale.set(1, 0.8 + Math.random() * 0.35, 1);
        dummy.updateMatrix();
        books.setMatrixAt(bi, dummy.matrix);
        color.setHex(palette[(bi + row) % palette.length]);
        books.setColorAt(bi, color);
        bi++;
      }
    }
  }
  books.instanceMatrix.needsUpdate = true;
  if (books.instanceColor) books.instanceColor.needsUpdate = true;
  books.computeBoundingSphere();
  group.add(books);

  // 8 Clickable Topic Pedestals arranged in a crisp interactive arc
  const artifactEntries: {
    topicId: string;
    mesh: THREE.Group;
    ringMat: THREE.MeshStandardMaterial;
  }[] = [];

  const pedestalMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.55, metalness: 0.4 });

  LIBRARY_TOPICS.forEach((topic, idx) => {
    const t = idx / (LIBRARY_TOPICS.length - 1);
    const angle = -Math.PI * 0.82 + t * (Math.PI * 0.64);
    const radius = 5.4;
    const px = Math.cos(angle) * radius;
    const pz = Math.sin(angle) * radius;

    const pedGroup = new THREE.Group();
    pedGroup.position.set(px, 0, pz);

    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.44, 1.15, 12), pedestalMat);
    col.position.y = 0.575;
    col.castShadow = true;
    col.receiveShadow = true;

    const topCap = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.4, 0.1, 12), brassMat);
    topCap.position.y = 1.18;

    const ringMat = new THREE.MeshStandardMaterial({
      color: topic.accentColor,
      emissive: topic.accentColor,
      emissiveIntensity: 0.6,
      roughness: 0.3,
      metalness: 0.5,
    });
    const statusRing = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.035, 10, 24), ringMat);
    statusRing.rotation.x = Math.PI / 2;
    statusRing.position.y = 1.24;

    const artifact = buildArtifactMesh(topic.index, topic.accentColor);
    artifact.position.y = 1.55;

    // Invisible click collider covering pedestal + artifact
    const hitBox = new THREE.Mesh(
      new THREE.CylinderGeometry(0.65, 0.65, 2.2, 10),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    hitBox.position.y = 1.1;
    hitBox.userData.topicId = topic.id;
    hitBox.userData.hoverTarget = artifact;

    pedGroup.add(col, topCap, statusRing, artifact, hitBox);
    group.add(pedGroup);
    clickables.push(hitBox);
    artifactEntries.push({ topicId: topic.id, mesh: artifact, ringMat });
  });

  let currentDiscovered: string[] = [];
  let currentSelected: string | null = null;

  return {
    group,
    clickables,
    setProgressState(state) {
      if (state.discoveredTopics) currentDiscovered = state.discoveredTopics;
      if (state.selectedTopicId !== undefined) currentSelected = state.selectedTopicId;
      artifactEntries.forEach((entry) => {
        const isSelected = entry.topicId === currentSelected;
        const isDone = currentDiscovered.includes(entry.topicId);
        if (isSelected) {
          entry.ringMat.emissive.setHex(0xffffff);
          entry.ringMat.emissiveIntensity = 1.4;
        } else if (isDone) {
          entry.ringMat.emissive.setHex(0x10b981);
          entry.ringMat.emissiveIntensity = 1.0;
        } else {
          const t = LIBRARY_TOPICS.find((x) => x.id === entry.topicId);
          entry.ringMat.emissive.set(t ? t.accentColor : '#38bdf8');
          entry.ringMat.emissiveIntensity = 0.45;
        }
      });
    },
    update(elapsed: number) {
      artifactEntries.forEach((entry, idx) => {
        const isSelected = entry.topicId === currentSelected;
        entry.mesh.rotation.y = elapsed * (isSelected ? 1.8 : 0.75) + idx * 0.5;
        entry.mesh.position.y = 1.58 + Math.sin(elapsed * 2.2 + idx) * 0.08 + (isSelected ? 0.14 : 0);
      });
    },
  };
}

export function createStage3VerbHunter(
  maxAnisotropy: number,
  _isSoftwareGl: boolean,
  _glowTex: THREE.Texture
): StageContext {
  const group = new THREE.Group();
  const clickables: THREE.Object3D[] = [];

  const floorTex = createFloorCompassTexture(maxAnisotropy, '#1a1625', '#06b6d4', '#f59e0b');
  const ground = new THREE.Mesh(
    new THREE.CircleGeometry(32, 64),
    new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.85, metalness: 0.1 })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  group.add(ground);

  // Natural perimeter canyon rock spires (InstancedMesh)
  const rockCount = 34;
  const rockGeo = new THREE.DodecahedronGeometry(1.1, 0);
  const rockMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.9, metalness: 0.05 });
  const rocks = new THREE.InstancedMesh(rockGeo, rockMat, rockCount);
  const dummy = new THREE.Object3D();
  const c = new THREE.Color();
  for (let i = 0; i < rockCount; i++) {
    const a = (i / rockCount) * Math.PI * 2;
    const r = 10.5 + (i % 3) * 2.4;
    const h = 1.4 + ((i * 7) % 10) * 0.32;
    dummy.position.set(Math.cos(a) * r, h * 0.45, Math.sin(a) * r);
    dummy.rotation.set(i * 0.2, i * 0.6, 0);
    dummy.scale.set(1.1 + (i % 3) * 0.4, h, 1.1 + (i % 2) * 0.4);
    dummy.updateMatrix();
    rocks.setMatrixAt(i, dummy.matrix);
    c.setHSL(0.6, 0.18, 0.2 + (i % 4) * 0.04);
    rocks.setColorAt(i, c);
  }
  rocks.instanceMatrix.needsUpdate = true;
  if (rocks.instanceColor) rocks.instanceColor.needsUpdate = true;
  rocks.computeBoundingSphere();
  group.add(rocks);

  // 4 floating Verb Crystals on Rune Monoliths
  const monolithMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.65, metalness: 0.3 });
  const crystalColors = [0x38bdf8, 0xf59e0b, 0x10b981, 0xa855f7];
  const crystals: THREE.Mesh[] = [];

  for (let i = 0; i < 4; i++) {
    const angle = -Math.PI * 0.72 + (i / 3) * (Math.PI * 0.44);
    const radius = 5.2;
    const x = Math.cos(angle) * radius;
    const z = Math.sin(angle) * radius;

    const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.82, 0.45, 6), monolithMat);
    pad.position.set(x, 0.225, z);
    pad.castShadow = true;
    pad.receiveShadow = true;

    const crystal = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.5, 0),
      new THREE.MeshStandardMaterial({
        color: crystalColors[i],
        emissive: crystalColors[i],
        emissiveIntensity: 0.7,
        roughness: 0.15,
        metalness: 0.35,
      })
    );
    crystal.position.set(x, 1.55, z);
    crystal.castShadow = true;
    crystal.userData.crystalIndex = i;

    group.add(pad, crystal);
    crystals.push(crystal);
    clickables.push(crystal);
  }

  return {
    group,
    clickables,
    update(elapsed: number) {
      crystals.forEach((cr, i) => {
        cr.rotation.y = elapsed * 1.1 + i;
        cr.position.y = 1.55 + Math.sin(elapsed * 2.3 + i * 1.1) * 0.14;
      });
    },
  };
}

export function createStage4TimePuzzle(
  maxAnisotropy: number,
  _isSoftwareGl: boolean,
  _glowTex: THREE.Texture
): StageContext {
  const group = new THREE.Group();
  const clickables: THREE.Object3D[] = [];

  const floorTex = createFloorCompassTexture(maxAnisotropy, '#0f172a', '#fbbf24', '#38bdf8');
  const platform = new THREE.Mesh(
    new THREE.CylinderGeometry(9.5, 10.2, 0.5, 24),
    new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.55, metalness: 0.25 })
  );
  platform.position.y = -0.25;
  platform.receiveShadow = true;
  group.add(platform);

  // Giant rotating interlocking clockwork brass gears below/around platform
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.28, metalness: 0.85 });
  const steelMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.38, metalness: 0.8 });

  const gears: { mesh: THREE.Group; speed: number }[] = [];
  const gearConfigs = [
    { x: -5.2, y: -0.6, z: -3.5, r: 2.6, speed: 0.35, mat: brassMat },
    { x: 5.2, y: -0.6, z: -3.5, r: 2.6, speed: -0.35, mat: steelMat },
    { x: 0, y: -1.1, z: -6.2, r: 3.4, speed: 0.25, mat: brassMat },
  ];

  gearConfigs.forEach((cfg) => {
    const gear = new THREE.Group();
    gear.position.set(cfg.x, cfg.y, cfg.z);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(cfg.r, 0.22, 10, 28), cfg.mat);
    rim.rotation.x = Math.PI / 2;
    gear.add(rim);
    for (let t = 0; t < 12; t++) {
      const a = (t / 12) * Math.PI * 2;
      const tooth = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.28, 0.5), cfg.mat);
      tooth.position.set(Math.cos(a) * (cfg.r + 0.28), 0, Math.sin(a) * (cfg.r + 0.28));
      tooth.rotation.y = -a;
      gear.add(tooth);
    }
    group.add(gear);
    gears.push({ mesh: gear, speed: cfg.speed });
  });

  // 12 Puzzle Bridge Nodes lighting up as puzzles are solved
  const nodeMats: THREE.MeshStandardMaterial[] = [];
  for (let i = 0; i < 12; i++) {
    const a = -Math.PI * 0.82 + (i / 11) * (Math.PI * 0.64);
    const r = 5.6;
    const mat = new THREE.MeshStandardMaterial({
      color: 0x334155,
      emissive: 0x0f172a,
      emissiveIntensity: 0.2,
      roughness: 0.3,
      metalness: 0.6,
    });
    const node = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 0.25, 8), mat);
    node.position.set(Math.cos(a) * r, 0.125, Math.sin(a) * r);
    node.receiveShadow = true;
    group.add(node);
    nodeMats.push(mat);
  }

  // Hovering Chrono-Cube Monument
  const chronoCube = new THREE.Group();
  chronoCube.position.set(0, 2.2, -3.0);
  const outerBox = new THREE.Mesh(
    new THREE.BoxGeometry(1.3, 1.3, 1.3),
    new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.25, metalness: 0.85, wireframe: true })
  );
  const innerBox = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.65, 0),
    new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 0.85,
      roughness: 0.15,
      metalness: 0.4,
    })
  );
  chronoCube.add(outerBox, innerBox);
  group.add(chronoCube);

  return {
    group,
    clickables,
    setProgressState(state) {
      const solved = state.solvedCount ?? 0;
      nodeMats.forEach((mat, idx) => {
        if (idx < solved) {
          mat.color.setHex(0x10b981);
          mat.emissive.setHex(0x059669);
          mat.emissiveIntensity = 1.1;
        } else {
          mat.color.setHex(0x334155);
          mat.emissive.setHex(0x0f172a);
          mat.emissiveIntensity = 0.2;
        }
      });
    },
    update(elapsed: number) {
      gears.forEach((g) => {
        g.mesh.rotation.y = elapsed * g.speed;
      });
      outerBox.rotation.x = elapsed * 0.4;
      outerBox.rotation.y = elapsed * 0.55;
      innerBox.rotation.y = -elapsed * 0.9;
      chronoCube.position.y = 2.2 + Math.sin(elapsed * 1.9) * 0.14;
    },
  };
}

export function createStage5FinalSanctum(
  maxAnisotropy: number,
  _isSoftwareGl: boolean,
  _glowTex: THREE.Texture
): StageContext {
  const group = new THREE.Group();
  const clickables: THREE.Object3D[] = [];

  const floorTex = createFloorCompassTexture(maxAnisotropy, '#111827', '#fbbf24', '#a855f7');
  const floor = new THREE.Mesh(
    new THREE.CircleGeometry(26, 64),
    new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.5, metalness: 0.3 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  group.add(floor);

  const goldMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.22, metalness: 0.9 });
  const darkMarble = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.45, metalness: 0.35 });
  const coreMat = new THREE.MeshStandardMaterial({
    color: 0xfde047,
    emissive: 0xf59e0b,
    emissiveIntensity: 1.0,
    roughness: 0.15,
    metalness: 0.5,
  });

  // 6 Ceremonial Obelisks in semicircle
  for (let i = 0; i < 6; i++) {
    const a = -Math.PI * 0.85 + (i / 5) * (Math.PI * 0.7);
    const r = 6.2;
    const obelisk = new THREE.Group();
    obelisk.position.set(Math.cos(a) * r, 0, Math.sin(a) * r);
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.48, 3.8, 4), darkMarble);
    shaft.position.y = 1.9;
    shaft.castShadow = true;
    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.65, 4), goldMat);
    cap.position.y = 4.12;
    obelisk.add(shaft, cap);
    group.add(obelisk);
  }

  // Central Chrono Core
  const centerCore = new THREE.Group();
  centerCore.position.set(0, 2.2, -2.2);
  const ringA = new THREE.Mesh(new THREE.TorusGeometry(1.4, 0.07, 14, 48), goldMat);
  const ringB = new THREE.Mesh(new THREE.TorusGeometry(1.1, 0.06, 14, 48), goldMat);
  const gem = new THREE.Mesh(new THREE.IcosahedronGeometry(0.62, 0), coreMat);
  centerCore.add(ringA, ringB, gem);
  group.add(centerCore);

  return {
    group,
    clickables,
    update(elapsed: number) {
      ringA.rotation.y = elapsed * 0.7;
      ringA.rotation.x = Math.sin(elapsed * 0.5) * 0.3;
      ringB.rotation.x = elapsed * 0.9;
      ringB.rotation.z = elapsed * 0.4;
      gem.rotation.y = -elapsed * 1.1;
      centerCore.position.y = 2.2 + Math.sin(elapsed * 2) * 0.12;
    },
  };
}

export function createStarfieldDome(glowTex: THREE.Texture): THREE.Points {
  const count = 400;
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const r = 24 + Math.random() * 20;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.random() * Math.PI * 0.48;
    positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = 2 + r * Math.cos(phi);
    positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const mat = new THREE.PointsMaterial({
    color: 0xe0f2fe,
    size: 0.45,
    map: glowTex,
    transparent: true,
    opacity: 0.75,
    depthWrite: false,
  });
  return new THREE.Points(geo, mat);
}

export function createGlowSpriteTex(): THREE.Texture {
  return createSoftGlowTexture();
}
