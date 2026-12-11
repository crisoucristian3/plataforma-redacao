// src/app/cidade-do-ingles/engine/createPlayer.js
import {
  MeshBuilder,
  StandardMaterial,
  Color3,
  TransformNode,
  Vector3,
} from '@babylonjs/core';
import { loadGlbModel } from './loadModel';
function createColorMat(scene, name, hex, emissive = 0) {
  const mat = new StandardMaterial(name, scene);
  const c = Color3.FromHexString(hex);
  mat.diffuseColor = c;
  mat.specularColor = new Color3(0.15, 0.15, 0.15);
  if (emissive > 0) mat.emissiveColor = c.scale(emissive);
  return mat;
}

export function createPlayer(scene, shadowGenerator) {
  const root = new TransformNode('playerRoot', scene);
  root.position = new Vector3(0, 0, 7.5);

  const skinMat = createColorMat(scene, 'pSkinMat', '#f6c39b');
  const blushMat = createColorMat(scene, 'pBlushMat', '#fb7185');
  const hairMat = createColorMat(scene, 'pHairMat', '#5c3317');
  const shirtMat = createColorMat(scene, 'pShirtMat', '#2563eb');
  const collarMat = createColorMat(scene, 'pCollarMat', '#ffffff');
  const pantsMat = createColorMat(scene, 'pPantsMat', '#1e3a5f');
  const shoeMat = createColorMat(scene, 'pShoeMat', '#ef4444');
  const soleMat = createColorMat(scene, 'pSoleMat', '#f8fafc');
  const bagMat = createColorMat(scene, 'pBagMat', '#1d4ed8');
  const starMat = createColorMat(scene, 'pStarMat', '#facc15', 0.25);
  const eyeMat = createColorMat(scene, 'pEyeMat', '#0f172a');
  const whiteMat = createColorMat(scene, 'pWhiteMat', '#ffffff', 0.4);

  const bodyPivot = new TransformNode('playerBodyPivot', scene);
  bodyPivot.parent = root;

  // Tronco + gola branca
  const torso = MeshBuilder.CreateBox('torso', { width: 0.72, height: 0.84, depth: 0.44 }, scene);
  torso.position.y = 1.15;
  torso.material = shirtMat;
  torso.parent = bodyPivot;

  const collar = MeshBuilder.CreateCylinder('collar', { diameter: 0.38, height: 0.12 }, scene);
  collar.position.y = 1.58;
  collar.material = collarMat;
  collar.parent = bodyPivot;

  // Cabeça + orelhas
  const head = MeshBuilder.CreateSphere('head', { diameter: 0.78, segments: 16 }, scene);
  head.position.y = 1.98;
  head.material = skinMat;
  head.parent = bodyPivot;

  [-0.38, 0.38].forEach((ex, i) => {
    const ear = MeshBuilder.CreateSphere(`ear_${i}`, { diameter: 0.16, segments: 8 }, scene);
    ear.position.set(ex, 1.96, 0);
    ear.material = skinMat;
    ear.parent = bodyPivot;
  });

  // Cabelo + franja cartoon
  const hairTop = MeshBuilder.CreateSphere('hairTop', { diameter: 0.82, segments: 14 }, scene);
  hairTop.position.set(0, 2.09, -0.05);
  hairTop.scaling.set(1.03, 0.84, 1.05);
  hairTop.material = hairMat;
  hairTop.parent = bodyPivot;

  const hairFront = MeshBuilder.CreateSphere('hairFront', { diameter: 0.42, segments: 10 }, scene);
  hairFront.position.set(0.12, 2.26, 0.26);
  hairFront.scaling.set(1.2, 0.65, 0.8);
  hairFront.material = hairMat;
  hairFront.parent = bodyPivot;

  // Olhos com brilho + bochechas rosadas
  [-0.15, 0.15].forEach((ex, i) => {
    const eye = MeshBuilder.CreateSphere(`pEye_${i}`, { diameter: 0.11 }, scene);
    eye.position.set(ex, 2.0, 0.34);
    eye.material = eyeMat;
    eye.parent = bodyPivot;

    const glint = MeshBuilder.CreateSphere(`pGlint_${i}`, { diameter: 0.04 }, scene);
    glint.position.set(ex + 0.03, 2.02, 0.39);
    glint.material = whiteMat;
    glint.parent = bodyPivot;

    const cheek = MeshBuilder.CreateSphere(`pCheek_${i}`, { diameter: 0.12 }, scene);
    cheek.position.set(ex * 1.45, 1.88, 0.33);
    cheek.scaling.set(1.2, 0.6, 0.5);
    cheek.material = blushMat;
    cheek.parent = bodyPivot;
  });

  // Mochila com estrela dourada
  const backpack = MeshBuilder.CreateBox('backpack', { width: 0.58, height: 0.64, depth: 0.3 }, scene);
  backpack.position.set(0, 1.18, -0.34);
  backpack.material = bagMat;
  backpack.parent = bodyPivot;

  const bagBadge = MeshBuilder.CreateCylinder('bagBadge', { diameter: 0.24, height: 0.06, tessellation: 5 }, scene);
  bagBadge.rotation.x = Math.PI / 2;
  bagBadge.position.set(0, 1.18, -0.49);
  bagBadge.material = starMat;
  bagBadge.parent = bodyPivot;

  // Braços + mãos
  const createArm = (side) => {
    const pivot = new TransformNode(`pArmPivot_${side}`, scene);
    pivot.position.set(side * 0.48, 1.48, 0);
    pivot.parent = bodyPivot;

    const sleeve = MeshBuilder.CreateBox(`pSleeve_${side}`, { width: 0.24, height: 0.34, depth: 0.24 }, scene);
    sleeve.position.y = -0.14;
    sleeve.material = shirtMat;
    sleeve.parent = pivot;

    const forearm = MeshBuilder.CreateBox(`pFore_${side}`, { width: 0.19, height: 0.32, depth: 0.19 }, scene);
    forearm.position.y = -0.44;
    forearm.material = skinMat;
    forearm.parent = pivot;

    const hand = MeshBuilder.CreateSphere(`pHand_${side}`, { diameter: 0.21, segments: 8 }, scene);
    hand.position.y = -0.62;
    hand.material = skinMat;
    hand.parent = pivot;

    return { pivot, sleeve };
  };

  const leftArm = createArm(-1);
  const rightArm = createArm(1);

  // Pernas + tênis com sola branca
  const createLeg = (side) => {
    const pivot = new TransformNode(`pLegPivot_${side}`, scene);
    pivot.position.set(side * 0.18, 0.72, 0);
    pivot.parent = bodyPivot;

    const leg = MeshBuilder.CreateBox(`pLeg_${side}`, { width: 0.26, height: 0.56, depth: 0.26 }, scene);
    leg.position.y = -0.28;
    leg.material = pantsMat;
    leg.parent = pivot;

    const shoe = MeshBuilder.CreateBox(`pShoe_${side}`, { width: 0.28, height: 0.14, depth: 0.38 }, scene);
    shoe.position.set(0, -0.59, 0.05);
    shoe.material = shoeMat;
    shoe.parent = pivot;

    const sole = MeshBuilder.CreateBox(`pSole_${side}`, { width: 0.3, height: 0.06, depth: 0.4 }, scene);
    sole.position.set(0, -0.68, 0.05);
    sole.material = soleMat;
    sole.parent = pivot;

    return { pivot, leg };
  };

  const leftLeg = createLeg(-1);
  const rightLeg = createLeg(1);

  if (shadowGenerator) {
    [torso, head, backpack, leftArm.sleeve, rightArm.sleeve, leftLeg.leg, rightLeg.leg].forEach((m) => {
      shadowGenerator.addShadowCaster(m);
    });
  }
// Carregamento automático de modelo .glb real (se existir em public/cidade-do-ingles/models/characters/player.glb)
  let glbAnimIdle = null;
  let glbAnimWalk = null;
  let usingGlb = false;

  loadGlbModel(scene, 'characters', 'character-male-a.glb', {
    parent: root,
    scaling: 3.2,
    rotationY: 0,
    shadowGenerator,
  }).then((loaded) => {
    if (!loaded) return;
    usingGlb = true;
    bodyPivot.setEnabled(false);

    const anims = loaded.animationGroups;
    glbAnimIdle = anims.find((a) => /idle|static/i.test(a.name)) || anims[0] || null;
    glbAnimWalk = anims.find((a) => /walk|sprint|run/i.test(a.name)) || anims[1] || null;

    anims.forEach((a) => a.stop());
    if (glbAnimIdle) glbAnimIdle.start(true);
  });
  // Controles de teclado
  const keys = {};
  const handleKeyDown = (e) => { keys[e.code] = true; };
  const handleKeyUp = (e) => { keys[e.code] = false; };

  window.addEventListener('keydown', handleKeyDown);
  window.addEventListener('keyup', handleKeyUp);

  let walkCycle = 0;
  let idleCycle = 0;
  const speed = 9.5;
  const playerRadius = 0.65;
  const mapLimit = 44;

  const collidesWithAny = (nextX, nextZ, colliders) => {
    if (Math.abs(nextX) > mapLimit || Math.abs(nextZ) > mapLimit) return true;
    for (let i = 0; i < colliders.length; i++) {
      const c = colliders[i];
      if (
        nextX + playerRadius > c.minX &&
        nextX - playerRadius < c.maxX &&
        nextZ + playerRadius > c.minZ &&
        nextZ - playerRadius < c.maxZ
      ) {
        return true;
      }
    }
    return false;
  };

  const update = (deltaSeconds, camera, colliders) => {
    let inputX = 0;
    let inputZ = 0;

    if (keys['KeyW'] || keys['ArrowUp']) inputZ += 1;
    if (keys['KeyS'] || keys['ArrowDown']) inputZ -= 1;
    if (keys['KeyA'] || keys['ArrowLeft']) inputX -= 1;
    if (keys['KeyD'] || keys['ArrowRight']) inputX += 1;

    const isMoving = inputX !== 0 || inputZ !== 0;

    if (isMoving) {
      const forward = camera.getForwardRay().direction;
      forward.y = 0;
      forward.normalize();

      const right = Vector3.Cross(Vector3.Up(), forward).normalize();
      const moveDir = forward.scale(inputZ).add(right.scale(inputX));
      if (moveDir.lengthSquared() > 0.0001) moveDir.normalize();

      const step = speed * deltaSeconds;
      const nextX = root.position.x + moveDir.x * step;
      const nextZ = root.position.z + moveDir.z * step;

      if (!collidesWithAny(nextX, root.position.z, colliders)) root.position.x = nextX;
      if (!collidesWithAny(root.position.x, nextZ, colliders)) root.position.z = nextZ;

      const targetAngle = Math.atan2(moveDir.x, moveDir.z);
      let diff = targetAngle - root.rotation.y;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      root.rotation.y += diff * Math.min(1, deltaSeconds * 12);

      walkCycle += deltaSeconds * 11;
      if (usingGlb) {
        if (glbAnimWalk && !glbAnimWalk.isPlaying) {
          glbAnimIdle?.stop();
          glbAnimWalk.start(true);
        }
      } else {
        walkCycle += deltaSeconds * 11;
        const swing = Math.sin(walkCycle) * 0.65;
        leftLeg.pivot.rotation.x = swing;
        rightLeg.pivot.rotation.x = -swing;
        leftArm.pivot.rotation.x = -swing * 0.8;
        rightArm.pivot.rotation.x = swing * 0.8;
        bodyPivot.position.y = Math.abs(Math.sin(walkCycle * 2)) * 0.08;
      }
    } else {
      if (usingGlb) {
        if (glbAnimIdle && !glbAnimIdle.isPlaying) {
          glbAnimWalk?.stop();
          glbAnimIdle.start(true);
        }
      } else {
        idleCycle += deltaSeconds * 2.5;
        leftLeg.pivot.rotation.x *= 0.82;
        rightLeg.pivot.rotation.x *= 0.82;
        leftArm.pivot.rotation.x *= 0.82;
        rightArm.pivot.rotation.x *= 0.82;
        bodyPivot.position.y = Math.sin(idleCycle) * 0.025;
      }
    }

    return { x: root.position.x, z: root.position.z, isMoving };
  };

  const dispose = () => {
    window.removeEventListener('keydown', handleKeyDown);
    window.removeEventListener('keyup', handleKeyUp);
  };

  return { root, update, dispose };
}