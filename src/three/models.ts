import * as THREE from 'three';
import { LIBRARY_TOPICS } from '../data/curriculum';
import {
  createBuildingFacadeTexture,
  createCityPlazaTexture,
  createClockDialTexture,
  createSoftGlowTexture,
  createVortexTexture,
} from './textures';

export interface CharacterController {
  group: THREE.Group;
  update: (elapsed: number, delta: number, isMoving?: boolean) => void;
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
  root.add(createContactShadow(0.68, glowTex, 0.48));

  // Materials — realistic fabric, skin, hair, sneaker rubber, and brass/chrono accents
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xeec098, roughness: 0.58, metalness: 0.02 });
  const cheekMat = new THREE.MeshStandardMaterial({ color: 0xf08c7d, roughness: 0.72, metalness: 0.0 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x1b1824, roughness: 0.82, metalness: 0.05 });
  const shirtMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.76, metalness: 0.02 });
  const smpBlueMat = new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.8, metalness: 0.05 });
  const tieMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.65, metalness: 0.05 });
  const vestMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.62, metalness: 0.14 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.28, metalness: 0.82 });
  const shoeUpperMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.68, metalness: 0.08 });
  const shoeSoleMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.85, metalness: 0.02 });
  const eyeWhiteMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.25, metalness: 0.0 });
  const irisMat = new THREE.MeshStandardMaterial({ color: 0x2b1b12, roughness: 0.2, metalness: 0.1 });
  const lipMat = new THREE.MeshStandardMaterial({ color: 0xc24d52, roughness: 0.55, metalness: 0.02 });
  const visorMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0284c7,
    emissiveIntensity: 0.7,
    roughness: 0.15,
    metalness: 0.65,
  });

  // 1. Articulated Legs & Sneakers (grounded cleanly at y = 0)
  const buildLeg = (side: number) => {
    const leg = new THREE.Group();
    leg.position.set(side * 0.125, 0.72, 0);

    const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.22, 8, 12), smpBlueMat);
    thigh.position.y = -0.17;
    thigh.castShadow = true;

    const calf = new THREE.Mesh(new THREE.CapsuleGeometry(0.064, 0.22, 8, 12), smpBlueMat);
    calf.position.y = -0.45;
    calf.castShadow = true;

    const ankleSock = new THREE.Mesh(new THREE.CylinderGeometry(0.054, 0.052, 0.07, 12), shirtMat);
    ankleSock.position.y = -0.61;

    // Sneaker (sole + upper + toe cap)
    const shoeGroup = new THREE.Group();
    shoeGroup.position.set(0, -0.675, 0.04);
    const sole = new THREE.Mesh(new THREE.BoxGeometry(0.145, 0.045, 0.25), shoeSoleMat);
    sole.position.y = -0.022;
    sole.castShadow = true;
    const upper = new THREE.Mesh(new THREE.BoxGeometry(0.135, 0.08, 0.23), shoeUpperMat);
    upper.position.set(0, 0.032, -0.005);
    upper.castShadow = true;
    const toeCap = new THREE.Mesh(new THREE.SphereGeometry(0.068, 12, 10), shoeSoleMat);
    toeCap.scale.set(0.95, 0.55, 0.9);
    toeCap.position.set(0, 0.015, 0.09);
    shoeGroup.add(sole, upper, toeCap);

    leg.add(thigh, calf, ankleSock, shoeGroup);
    return leg;
  };

  const leftLeg = buildLeg(-1);
  const rightLeg = buildLeg(1);
  bodyPivot.add(leftLeg, rightLeg);

  // 2. Pelvis / Trousers Waist + Belt
  const pelvis = new THREE.Mesh(new THREE.CylinderGeometry(0.195, 0.205, 0.16, 16), smpBlueMat);
  pelvis.position.y = 0.76;
  pelvis.castShadow = true;
  bodyPivot.add(pelvis);

  const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.055, 16), vestMat);
  belt.position.y = 0.835;
  const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.058, 0.04), trimMat);
  buckle.position.set(0, 0.835, 0.195);
  bodyPivot.add(belt, buckle);

  // 3. Torso — Crisp SMP White Shirt + Blue Tie + Open Explorer Vest
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.215, 0.185, 0.44, 18), shirtMat);
  torso.position.y = 1.06;
  torso.scale.set(1.06, 1, 0.82);
  torso.castShadow = true;
  bodyPivot.add(torso);

  // Shirt collar flaps
  const collarL = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.06, 0.04), shirtMat);
  collarL.position.set(-0.06, 1.26, 0.135);
  collarL.rotation.set(0.2, 0.25, -0.35);
  const collarR = collarL.clone();
  collarR.position.x = 0.06;
  collarR.rotation.set(0.2, -0.25, 0.35);
  bodyPivot.add(collarL, collarR);

  // SMP Blue Tie (knot + blade)
  const tieKnot = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.055, 0.045), tieMat);
  tieKnot.position.set(0, 1.24, 0.165);
  const tieBlade = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.26, 0.025), tieMat);
  tieBlade.position.set(0, 1.09, 0.172);
  tieBlade.rotation.x = -0.05;
  const tieTip = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.07, 4), tieMat);
  tieTip.rotation.z = Math.PI;
  tieTip.rotation.y = Math.PI / 4;
  tieTip.position.set(0, 0.94, 0.168);
  bodyPivot.add(tieKnot, tieBlade, tieTip);

  // OSIS Chest Pocket Badge (left chest)
  const pocket = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.095, 0.02), shirtMat);
  pocket.position.set(0.11, 1.13, 0.168);
  const osisEmblem = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.048, 0.024), tieMat);
  osisEmblem.position.set(0.11, 1.14, 0.172);
  bodyPivot.add(pocket, osisEmblem);

  // 4. School + Chrono Backpack
  const pack = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.38, 0.15), vestMat);
  pack.position.set(0, 1.08, -0.21);
  pack.castShadow = true;
  const packTopFlap = new THREE.Mesh(new THREE.BoxGeometry(0.33, 0.09, 0.165), smpBlueMat);
  packTopFlap.position.set(0, 1.23, -0.21);
  const packCore = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.04, 16), visorMat);
  packCore.rotation.x = Math.PI / 2;
  packCore.position.set(0, 1.07, -0.29);
  const packRing = new THREE.Mesh(new THREE.TorusGeometry(0.062, 0.014, 8, 20), trimMat);
  packRing.position.set(0, 1.07, -0.295);
  bodyPivot.add(pack, packTopFlap, packCore, packRing);

  // 5. Articulated Arms, Short Sleeves, Hands & Wrist Chronometer
  const buildArm = (side: number, hasChrono: boolean) => {
    const arm = new THREE.Group();
    arm.position.set(side * 0.255, 1.22, 0);

    const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.072, 0.18, 14), shirtMat);
    sleeve.position.y = -0.07;
    sleeve.castShadow = true;

    const forearm = new THREE.Mesh(new THREE.CapsuleGeometry(0.048, 0.22, 8, 12), skinMat);
    forearm.position.y = -0.27;
    forearm.castShadow = true;

    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.055, 14, 14), skinMat);
    hand.scale.set(0.95, 1.1, 0.85);
    hand.position.y = -0.43;

    const thumb = new THREE.Mesh(new THREE.CapsuleGeometry(0.017, 0.035, 6, 8), skinMat);
    thumb.position.set(-side * 0.042, -0.42, 0.03);
    thumb.rotation.z = side * 0.5;

    arm.add(sleeve, forearm, hand, thumb);

    if (hasChrono) {
      const band = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.056, 0.048, 14), vestMat);
      band.position.y = -0.35;
      const dial = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.02, 14), visorMat);
      dial.rotation.z = Math.PI / 2;
      dial.position.set(-0.05, -0.35, 0.01);
      arm.add(band, dial);
    }

    return arm;
  };

  const leftArm = buildArm(-1, true);
  const rightArm = buildArm(1, false);
  bodyPivot.add(leftArm, rightArm);

  // 6. Neck & Expressive Happy Student Head
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.082, 0.12, 14), skinMat);
  neck.position.y = 1.32;
  bodyPivot.add(neck);

  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.52, 0);

  // Sculpted slightly oval face/head
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.215, 24, 24), skinMat);
  head.scale.set(0.96, 1.06, 0.98);
  head.castShadow = true;
  headGroup.add(head);

  // Ears
  [-1, 1].forEach((side) => {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.042, 12, 12), skinMat);
    ear.scale.set(0.55, 1.0, 0.75);
    ear.position.set(side * 0.205, -0.01, -0.01);
    headGroup.add(ear);
  });

  // Gentle nose
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.026, 10, 10), skinMat);
  nose.scale.set(0.85, 0.95, 1.2);
  nose.position.set(0, -0.015, 0.21);
  headGroup.add(nose);

  // Warm rosy cheeks (happy expression)
  [-1, 1].forEach((side) => {
    const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.038, 12, 12), cheekMat);
    cheek.scale.set(1.2, 0.7, 0.35);
    cheek.position.set(side * 0.115, -0.055, 0.175);
    cheek.rotation.y = side * 0.4;
    headGroup.add(cheek);
  });

  // Bright happy eyes with iris, pupil, catchlight & eyebrows
  const eyePivots: THREE.Group[] = [];
  [-1, 1].forEach((side) => {
    const eyePivot = new THREE.Group();
    eyePivot.position.set(side * 0.078, 0.032, 0.184);

    const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.036, 14, 14), eyeWhiteMat);
    sclera.scale.set(1.0, 1.15, 0.55);

    const iris = new THREE.Mesh(new THREE.SphereGeometry(0.023, 14, 14), irisMat);
    iris.scale.set(1.0, 1.1, 0.55);
    iris.position.set(0, 0, 0.014);

    const glint = new THREE.Mesh(new THREE.SphereGeometry(0.008, 8, 8), eyeWhiteMat);
    glint.position.set(0.008, 0.01, 0.025);

    eyePivot.add(sclera, iris, glint);
    headGroup.add(eyePivot);
    eyePivots.push(eyePivot);

    // Cheerful arched eyebrow
    const brow = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.015, 0.018), hairMat);
    brow.position.set(side * 0.078, 0.088, 0.188);
    brow.rotation.z = side * -0.14;
    headGroup.add(brow);
  });

  // Big Happy Smile (smiling mouth arch + joyful upper teeth highlight)
  const smileCurve = new THREE.Mesh(
    new THREE.TorusGeometry(0.062, 0.013, 10, 20, Math.PI * 0.82),
    lipMat
  );
  smileCurve.rotation.z = Math.PI + Math.PI * 0.09;
  smileCurve.rotation.x = 0.25;
  smileCurve.position.set(0, -0.065, 0.195);

  const smileTeeth = new THREE.Mesh(
    new THREE.TorusGeometry(0.048, 0.012, 8, 16, Math.PI * 0.72),
    eyeWhiteMat
  );
  smileTeeth.rotation.z = Math.PI + Math.PI * 0.14;
  smileTeeth.rotation.x = 0.22;
  smileTeeth.position.set(0, -0.064, 0.192);
  headGroup.add(smileCurve, smileTeeth);

  // Layered Teenager Hair (crown + swept bangs + sideburns)
  const hairCrown = new THREE.Mesh(
    new THREE.SphereGeometry(0.226, 22, 18, 0, Math.PI * 2, 0, Math.PI * 0.62),
    hairMat
  );
  hairCrown.scale.set(0.98, 1.05, 1.02);
  hairCrown.rotation.x = -0.28;
  hairCrown.position.y = 0.02;
  headGroup.add(hairCrown);

  // Swept front bangs
  const bangMain = new THREE.Mesh(new THREE.SphereGeometry(0.14, 14, 12), hairMat);
  bangMain.scale.set(1.25, 0.48, 0.65);
  bangMain.position.set(0.02, 0.155, 0.145);
  bangMain.rotation.z = -0.18;
  bangMain.rotation.x = 0.32;
  headGroup.add(bangMain);

  const bangSide = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 10), hairMat);
  bangSide.scale.set(0.95, 0.5, 0.7);
  bangSide.position.set(-0.09, 0.13, 0.14);
  bangSide.rotation.z = 0.28;
  headGroup.add(bangSide);

  // Explorer Goggles resting UP on the forehead (keeps happy eyes & face 100% visible!)
  const goggleStrap = new THREE.Mesh(new THREE.TorusGeometry(0.222, 0.02, 8, 28), vestMat);
  goggleStrap.rotation.x = Math.PI / 2 - 0.3;
  goggleStrap.position.set(0, 0.125, -0.01);

  const goggleBridge = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.055, 0.06), trimMat);
  goggleBridge.position.set(0, 0.175, 0.165);
  goggleBridge.rotation.x = -0.35;

  [-1, 1].forEach((side) => {
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.045, 16), trimMat);
    rim.rotation.x = Math.PI / 2 - 0.35;
    rim.position.set(side * 0.068, 0.175, 0.175);
    const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.05, 16), visorMat);
    lens.rotation.x = Math.PI / 2 - 0.35;
    lens.position.set(side * 0.068, 0.175, 0.178);
    headGroup.add(rim, lens);
  });

  headGroup.add(goggleStrap, goggleBridge);
  bodyPivot.add(headGroup);

  let jumpTimer = 0;
  let blinkCycle = 0;
  let walkPhase = 0;

  return {
    group: root,
    celebrate() {
      jumpTimer = 0.85;
    },
    update(elapsed: number, delta: number, isMoving = false) {
      // Natural eye blinking every ~3.4 seconds
      blinkCycle = (blinkCycle + delta) % 3.4;
      const isBlinking = blinkCycle > 3.24;
      const eyeScaleY = isBlinking ? 0.12 : 1.0;
      eyePivots.forEach((ep) => {
        ep.scale.y = THREE.MathUtils.damp(ep.scale.y, eyeScaleY, 28, delta);
      });

      if (isMoving) {
        walkPhase += delta * 10.5;
      }

      if (jumpTimer > 0) {
        jumpTimer = Math.max(0, jumpTimer - delta);
        const phase = 1 - jumpTimer / 0.85;
        const arc = Math.sin(phase * Math.PI) * 0.58;
        bodyPivot.position.y = arc;
        rightArm.rotation.z = Math.sin(phase * Math.PI) * 2.4;
        leftArm.rotation.z = -Math.sin(phase * Math.PI) * 1.8;
        leftLeg.rotation.x = Math.sin(phase * Math.PI) * 0.25;
        rightLeg.rotation.x = -Math.sin(phase * Math.PI) * 0.25;
      } else if (isMoving) {
        // Energetic natural walking stride
        const stride = Math.sin(walkPhase);
        const bob = Math.abs(Math.sin(walkPhase)) * 0.055;
        bodyPivot.position.y = THREE.MathUtils.damp(bodyPivot.position.y, bob, 16, delta);
        bodyPivot.rotation.z = THREE.MathUtils.damp(bodyPivot.rotation.z, stride * 0.035, 14, delta);

        leftLeg.rotation.x = stride * 0.65;
        rightLeg.rotation.x = -stride * 0.65;

        leftArm.rotation.x = -stride * 0.52;
        rightArm.rotation.x = stride * 0.52;
        leftArm.rotation.z = THREE.MathUtils.damp(leftArm.rotation.z, 0.14, 10, delta);
        rightArm.rotation.z = THREE.MathUtils.damp(rightArm.rotation.z, -0.14, 10, delta);

        headGroup.rotation.y = THREE.MathUtils.damp(headGroup.rotation.y, 0, 8, delta);
        headGroup.rotation.z = THREE.MathUtils.damp(headGroup.rotation.z, -stride * 0.03, 10, delta);
      } else {
        // Cheerful rhythmic breathing & friendly head tilt when idle
        const bounce = Math.abs(Math.sin(elapsed * 2.6)) * 0.022;
        bodyPivot.position.y = THREE.MathUtils.damp(bodyPivot.position.y, bounce, 10, delta);
        bodyPivot.rotation.z = THREE.MathUtils.damp(bodyPivot.rotation.z, 0, 10, delta);

        leftArm.rotation.x = THREE.MathUtils.damp(
          leftArm.rotation.x,
          Math.sin(elapsed * 2.2) * 0.11,
          10,
          delta
        );
        rightArm.rotation.x = THREE.MathUtils.damp(
          rightArm.rotation.x,
          -Math.sin(elapsed * 2.2) * 0.11,
          10,
          delta
        );
        rightArm.rotation.z = THREE.MathUtils.damp(rightArm.rotation.z, -0.14, 8, delta);
        leftArm.rotation.z = THREE.MathUtils.damp(leftArm.rotation.z, 0.14, 8, delta);
        leftLeg.rotation.x = THREE.MathUtils.damp(leftLeg.rotation.x, 0, 10, delta);
        rightLeg.rotation.x = THREE.MathUtils.damp(rightLeg.rotation.x, 0, 10, delta);

        headGroup.rotation.y = Math.sin(elapsed * 0.95) * 0.14;
        headGroup.rotation.z = Math.sin(elapsed * 1.4) * 0.045;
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

function createSunnyCityPerimeter(maxAnisotropy: number, innerRadius = 11.2): THREE.Group {
  const city = new THREE.Group();

  // Outer lush green park terrain extending beyond the city avenue into horizon fog
  const outerGround = new THREE.Mesh(
    new THREE.RingGeometry(24, 95, 48),
    new THREE.MeshStandardMaterial({ color: 0x4ade80, roughness: 0.92, metalness: 0.0 })
  );
  outerGround.rotation.x = -Math.PI / 2;
  outerGround.position.y = -0.02;
  outerGround.receiveShadow = true;
  city.add(outerGround);

  const facadeTexLight = createBuildingFacadeTexture(maxAnisotropy, '#f1f5f9', '#38bdf8');
  const facadeTexWarm = createBuildingFacadeTexture(maxAnisotropy, '#fef3c7', '#0ea5e9');
  const facadeTexCool = createBuildingFacadeTexture(maxAnisotropy, '#e2e8f0', '#2563eb');

  const buildingMats = [
    new THREE.MeshStandardMaterial({ map: facadeTexLight, roughness: 0.35, metalness: 0.25 }),
    new THREE.MeshStandardMaterial({ map: facadeTexWarm, roughness: 0.38, metalness: 0.2 }),
    new THREE.MeshStandardMaterial({ map: facadeTexCool, roughness: 0.32, metalness: 0.3 }),
  ];
  const roofMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.7, metalness: 0.15 });
  const podiumMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.65, metalness: 0.15 });

  // Skyscrapers & urban buildings forming a bright city skyline around the avenue
  const buildingCount = 24;
  for (let i = 0; i < buildingCount; i++) {
    const angle = (i / buildingCount) * Math.PI * 2 + 0.12;
    const dist = 16.5 + (i % 3) * 3.6;
    const w = 2.4 + (i % 3) * 0.7;
    const d = 2.4 + ((i + 1) % 3) * 0.65;
    const h = 6.5 + ((i * 5) % 9) * 1.45;

    const bldg = new THREE.Group();
    bldg.position.set(Math.cos(angle) * dist, 0, Math.sin(angle) * dist);
    bldg.lookAt(0, 0, 0);

    const podium = new THREE.Mesh(new THREE.BoxGeometry(w + 0.35, 1.3, d + 0.35), podiumMat);
    podium.position.y = 0.65;
    podium.castShadow = true;
    podium.receiveShadow = true;

    const tower = new THREE.Mesh(
      new THREE.BoxGeometry(w, h, d),
      buildingMats[i % buildingMats.length]
    );
    tower.position.y = 1.3 + h / 2;
    tower.castShadow = true;
    tower.receiveShadow = true;

    const crown = new THREE.Mesh(new THREE.BoxGeometry(w * 0.72, 0.55, d * 0.72), roofMat);
    crown.position.y = 1.3 + h + 0.275;

    bldg.add(podium, tower, crown);
    city.add(bldg);
  }

  // Leafy green city trees lining the plaza sidewalk (InstancedMesh)
  const treeCount = 18;
  const trunkGeo = new THREE.CylinderGeometry(0.11, 0.15, 1.35, 10);
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.9, metalness: 0.0 });
  const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, treeCount);

  const foliageGeo = new THREE.DodecahedronGeometry(0.85, 1);
  const foliageMat = new THREE.MeshStandardMaterial({ roughness: 0.8, metalness: 0.02 });
  const foliage = new THREE.InstancedMesh(foliageGeo, foliageMat, treeCount);

  const dummy = new THREE.Object3D();
  const leafColor = new THREE.Color();
  const leafPalette = [0x22c55e, 0x16a34a, 0x4ade80, 0x15803d];

  for (let i = 0; i < treeCount; i++) {
    const a = (i / treeCount) * Math.PI * 2;
    const r = innerRadius;
    const tx = Math.cos(a) * r;
    const tz = Math.sin(a) * r;
    const scaleVar = 0.85 + (i % 3) * 0.16;

    dummy.position.set(tx, 0.675 * scaleVar, tz);
    dummy.rotation.set(0, a, 0);
    dummy.scale.setScalar(scaleVar);
    dummy.updateMatrix();
    trunks.setMatrixAt(i, dummy.matrix);

    dummy.position.set(tx, 1.65 * scaleVar, tz);
    dummy.scale.set(scaleVar * 1.15, scaleVar * 1.05, scaleVar * 1.15);
    dummy.updateMatrix();
    foliage.setMatrixAt(i, dummy.matrix);
    leafColor.setHex(leafPalette[i % leafPalette.length]);
    foliage.setColorAt(i, leafColor);
  }
  trunks.castShadow = true;
  foliage.castShadow = true;
  trunks.instanceMatrix.needsUpdate = true;
  foliage.instanceMatrix.needsUpdate = true;
  if (foliage.instanceColor) foliage.instanceColor.needsUpdate = true;
  trunks.computeBoundingSphere();
  foliage.computeBoundingSphere();
  city.add(trunks, foliage);

  // Sunny City Streetlamps & Park Benches along the plaza rim
  const poleMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.4, metalness: 0.7 });
  const lampHeadMat = new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    emissive: 0xfde047,
    emissiveIntensity: 0.45,
    roughness: 0.2,
  });
  const woodBenchMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.75, metalness: 0.05 });

  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.3;
    const lampR = innerRadius - 1.3;
    const lamp = new THREE.Group();
    lamp.position.set(Math.cos(a) * lampR, 0, Math.sin(a) * lampR);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.075, 2.7, 10), poleMat);
    pole.position.y = 1.35;
    pole.castShadow = true;
    const globe = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 12), lampHeadMat);
    globe.position.y = 2.75;
    lamp.add(pole, globe);
    city.add(lamp);

    if (i % 2 === 0) {
      const bench = new THREE.Group();
      const br = innerRadius - 1.7;
      bench.position.set(Math.cos(a + 0.16) * br, 0, Math.sin(a + 0.16) * br);
      bench.lookAt(0, 0, 0);
      const seat = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.08, 0.42), woodBenchMat);
      seat.position.y = 0.42;
      seat.castShadow = true;
      const back = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.36, 0.06), woodBenchMat);
      back.position.set(0, 0.62, -0.18);
      const legL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.42, 0.38), poleMat);
      legL.position.set(-0.46, 0.21, 0);
      const legR = legL.clone();
      legR.position.x = 0.46;
      bench.add(seat, back, legL, legR);
      city.add(bench);
    }
  }

  return city;
}

export function createStage1TimeMachine(
  maxAnisotropy: number,
  isSoftwareGl: boolean,
  glowTex: THREE.Texture
): StageContext {
  const group = new THREE.Group();
  const clickables: THREE.Object3D[] = [];

  const floorTex = createCityPlazaTexture(maxAnisotropy, '#e2e8f0', '#0284c7', '#f59e0b');
  const clockTex = createClockDialTexture(maxAnisotropy);
  const vortexTex = createVortexTexture(maxAnisotropy, '#38bdf8');

  // Expansive sunny city plaza & avenue floor
  const floor = new THREE.Mesh(
    new THREE.CircleGeometry(28, 64),
    new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.78, metalness: 0.08 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  group.add(floor);
  group.add(createSunnyCityPerimeter(maxAnisotropy, 11.2));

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

  // Subtle sunlit golden motes drifting in the plaza breeze
  const moteCount = 60;
  const moteGeo = new THREE.OctahedronGeometry(0.06, 0);
  const moteMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
  const motes = new THREE.InstancedMesh(moteGeo, moteMat, moteCount);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < moteCount; i++) {
    const r = 4 + Math.random() * 9;
    const a = Math.random() * Math.PI * 2;
    dummy.position.set(Math.cos(a) * r, 0.8 + Math.random() * 4.5, Math.sin(a) * r);
    dummy.scale.setScalar(0.5 + Math.random() * 0.7);
    dummy.updateMatrix();
    motes.setMatrixAt(i, dummy.matrix);
  }
  motes.instanceMatrix.needsUpdate = true;
  motes.computeBoundingSphere();
  group.add(motes);
  group.add(createContactShadow(3.6, glowTex, 0.3));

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

  const floorTex = createCityPlazaTexture(maxAnisotropy, '#f1f5f9', '#d97706', '#0284c7');
  const floor = new THREE.Mesh(
    new THREE.CircleGeometry(28, 64),
    new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.72, metalness: 0.08 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  group.add(floor);
  group.add(createSunnyCityPerimeter(maxAnisotropy, 11.6));

  const woodMat = new THREE.MeshStandardMaterial({ color: 0x7c4a27, roughness: 0.72, metalness: 0.06 });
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

  const floorTex = createCityPlazaTexture(maxAnisotropy, '#e2e8f0', '#0ea5e9', '#10b981');
  const ground = new THREE.Mesh(
    new THREE.CircleGeometry(28, 64),
    new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.8, metalness: 0.08 })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  group.add(ground);
  group.add(createSunnyCityPerimeter(maxAnisotropy, 11.2));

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

  const floorTex = createCityPlazaTexture(maxAnisotropy, '#f8fafc', '#f59e0b', '#0284c7');
  const ground = new THREE.Mesh(
    new THREE.CircleGeometry(28, 64),
    new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.78, metalness: 0.08 })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.02;
  ground.receiveShadow = true;
  group.add(ground);
  group.add(createSunnyCityPerimeter(maxAnisotropy, 11.4));

  const platform = new THREE.Mesh(
    new THREE.CylinderGeometry(8.5, 9.1, 0.32, 24),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.58, metalness: 0.12 })
  );
  platform.position.y = -0.16;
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

  const floorTex = createCityPlazaTexture(maxAnisotropy, '#f8fafc', '#d97706', '#0284c7');
  const floor = new THREE.Mesh(
    new THREE.CircleGeometry(28, 64),
    new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.65, metalness: 0.12 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  group.add(floor);
  group.add(createSunnyCityPerimeter(maxAnisotropy, 11.2));

  const goldMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.22, metalness: 0.9 });
  const darkMarble = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.45, metalness: 0.25 });
  const coreMat = new THREE.MeshStandardMaterial({
    color: 0xfde047,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.9,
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

export function createSunnySkyDome(glowTex: THREE.Texture): THREE.Group {
  const skyGroup = new THREE.Group();

  // Bright Sun Disc + Warm Halo in the upper sky
  const sunDisc = new THREE.Mesh(
    new THREE.SphereGeometry(2.1, 20, 20),
    new THREE.MeshBasicMaterial({ color: 0xfef08a })
  );
  sunDisc.position.set(20, 22, -26);
  skyGroup.add(sunDisc);

  const sunHalo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: glowTex,
      color: 0xfde68a,
      transparent: true,
      opacity: 0.7,
      depthWrite: false,
    })
  );
  sunHalo.position.copy(sunDisc.position);
  sunHalo.scale.set(13, 13, 1);
  skyGroup.add(sunHalo);

  // Soft fluffy white daytime clouds drifting in the blue sky
  const cloudMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xe0f2fe,
    emissiveIntensity: 0.35,
    roughness: 0.95,
    metalness: 0.0,
  });

  const cloudPositions = [
    [-16, 13, -22, 1.2],
    [-4, 15, -27, 1.4],
    [12, 14, -20, 1.1],
    [22, 12, -8, 1.3],
    [-22, 14, -6, 1.15],
    [4, 16, 22, 1.25],
    [-14, 13, 19, 1.0],
  ];

  cloudPositions.forEach(([x, y, z, s], idx) => {
    const cloud = new THREE.Group();
    cloud.position.set(x, y, z);
    cloud.scale.setScalar(s);
    const puffs = [
      [0, 0, 0, 1.3],
      [-1.1, -0.2, 0.2, 0.95],
      [1.15, -0.15, -0.1, 1.0],
      [0.35, 0.45, 0.15, 0.9],
    ];
    puffs.forEach(([px, py, pz, pr]) => {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(pr, 12, 10), cloudMat);
      puff.position.set(px, py, pz);
      puff.scale.set(1.25, 0.78, 0.95);
      cloud.add(puff);
    });
    cloud.rotation.y = idx * 0.5;
    skyGroup.add(cloud);
  });

  return skyGroup;
}

export function createGlowSpriteTex(): THREE.Texture {
  return createSoftGlowTexture();
}
