// src/app/cidade-do-ingles/engine/createNpcs.js
import {
  MeshBuilder,
  StandardMaterial,
  Color3,
  TransformNode,
  DynamicTexture,
  Mesh,
} from '@babylonjs/core';
import { NPCS_DATA } from '../data/npcsData';
import { loadGlbModel } from './loadModel';
function createColorMat(scene, name, hex, emissive = 0) {
  const mat = new StandardMaterial(name, scene);
  const c = Color3.FromHexString(hex);
  mat.diffuseColor = c;
  mat.specularColor = new Color3(0.12, 0.12, 0.12);
  if (emissive > 0) mat.emissiveColor = c.scale(emissive);
  return mat;
}

function createNameTag(scene, text, parent) {
  const plane = MeshBuilder.CreatePlane(`tag_${text}`, { width: 2.7, height: 0.65 }, scene);
  plane.position.y = 3.05;
  plane.billboardMode = Mesh.BILLBOARDMODE_ALL;
  plane.parent = parent;

  const tex = new DynamicTexture(`tagTex_${text}`, { width: 340, height: 80 }, scene, true);
  const ctx = tex.getContext();

  ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
  ctx.fillRect(0, 0, 340, 80);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 6;
  ctx.strokeRect(3, 3, 334, 74);

  ctx.font = 'bold 34px Arial, sans-serif';
  ctx.fillStyle = '#fde047';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 170, 42);
  tex.update();

  const mat = new StandardMaterial(`tagMat_${text}`, scene);
  mat.diffuseTexture = tex;
  mat.emissiveColor = new Color3(0.75, 0.75, 0.75);
  mat.backFaceCulling = false;
  plane.material = mat;
}

function addGlasses(scene, parent, id) {
  const frameMat = createColorMat(scene, `glMat_${id}`, '#1e293b');
  [-0.15, 0.15].forEach((gx, i) => {
    const ring = MeshBuilder.CreateTorus(`gl_${id}_${i}`, { diameter: 0.2, thickness: 0.035, tessellation: 14 }, scene);
    ring.rotation.x = Math.PI / 2;
    ring.position.set(gx, 2.0, 0.37);
    ring.material = frameMat;
    ring.parent = parent;
  });
}

function addCap(scene, parent, id, colorHex) {
  const capMat = createColorMat(scene, `capMat_${id}`, colorHex);
  const dome = MeshBuilder.CreateSphere(`capD_${id}`, { diameter: 0.84, segments: 12 }, scene);
  dome.scaling.set(1, 0.55, 1);
  dome.position.set(0, 2.26, 0);
  dome.material = capMat;
  dome.parent = parent;

  const brim = MeshBuilder.CreateBox(`capB_${id}`, { width: 0.62, height: 0.08, depth: 0.42 }, scene);
  brim.position.set(0, 2.22, 0.35);
  brim.material = capMat;
  brim.parent = parent;
}

export function createNpcs(scene, shadowGenerator, colliders) {
  const npcInstances = [];

  NPCS_DATA.forEach((npc, index) => {
    const root = new TransformNode(`npc_${npc.id}`, scene);
    root.position.set(npc.position.x, 0, npc.position.z);
    root.rotation.y = npc.rotationY || 0;

    const skinMat = createColorMat(scene, `skin_${npc.id}`, npc.colors.skin);
    const blushMat = createColorMat(scene, `blush_${npc.id}`, '#fb7185');
    const hairMat = createColorMat(scene, `hair_${npc.id}`, npc.colors.hair);
    const shirtMat = createColorMat(scene, `shirt_${npc.id}`, npc.colors.shirt);
    const pantsMat = createColorMat(scene, `pants_${npc.id}`, npc.colors.pants);
    const eyeMat = createColorMat(scene, `eye_${npc.id}`, '#0f172a');
    const whiteMat = createColorMat(scene, `wh_${npc.id}`, '#ffffff', 0.3);

    const bodyPivot = new TransformNode(`npcBody_${npc.id}`, scene);
    bodyPivot.parent = root;

    // Tronco
    const torso = MeshBuilder.CreateBox(`npcTorso_${npc.id}`, { width: 0.72, height: 0.88, depth: 0.44 }, scene);
    torso.position.y = 1.16;
    torso.material = shirtMat;
    torso.parent = bodyPivot;

    // Cabeça + cabelo
    const head = MeshBuilder.CreateSphere(`npcHead_${npc.id}`, { diameter: 0.76, segments: 14 }, scene);
    head.position.y = 1.98;
    head.material = skinMat;
    head.parent = bodyPivot;

    const hair = MeshBuilder.CreateSphere(`npcHair_${npc.id}`, { diameter: 0.8, segments: 12 }, scene);
    hair.position.set(0, 2.08, -0.05);
    hair.scaling.set(1.03, 0.84, 1.04);
    hair.material = hairMat;
    hair.parent = bodyPivot;

    // Olhos com brilho + bochechas
    [-0.14, 0.14].forEach((ex, i) => {
      const eye = MeshBuilder.CreateSphere(`npcE_${npc.id}_${i}`, { diameter: 0.1 }, scene);
      eye.position.set(ex, 2.0, 0.34);
      eye.material = eyeMat;
      eye.parent = bodyPivot;

      const glint = MeshBuilder.CreateSphere(`npcG_${npc.id}_${i}`, { diameter: 0.035 }, scene);
      glint.position.set(ex + 0.025, 2.02, 0.38);
      glint.material = whiteMat;
      glint.parent = bodyPivot;

      const cheek = MeshBuilder.CreateSphere(`npcC_${npc.id}_${i}`, { diameter: 0.11 }, scene);
      cheek.position.set(ex * 1.45, 1.88, 0.32);
      cheek.scaling.set(1.2, 0.6, 0.5);
      cheek.material = blushMat;
      cheek.parent = bodyPivot;
    });

    // Braços + mãos
    [-0.48, 0.48].forEach((ax, i) => {
      const arm = MeshBuilder.CreateBox(`npcA_${npc.id}_${i}`, { width: 0.22, height: 0.6, depth: 0.22 }, scene);
      arm.position.set(ax, 1.22, 0);
      arm.material = shirtMat;
      arm.parent = bodyPivot;

      const hand = MeshBuilder.CreateSphere(`npcH_${npc.id}_${i}`, { diameter: 0.2, segments: 8 }, scene);
      hand.position.set(ax, 0.86, 0);
      hand.material = skinMat;
      hand.parent = bodyPivot;
    });

    // Pernas + sapatos
    [-0.18, 0.18].forEach((lx, i) => {
      const leg = MeshBuilder.CreateBox(`npcL_${npc.id}_${i}`, { width: 0.26, height: 0.64, depth: 0.26 }, scene);
      leg.position.set(lx, 0.4, 0);
      leg.material = pantsMat;
      leg.parent = bodyPivot;

      const shoe = MeshBuilder.CreateBox(`npcS_${npc.id}_${i}`, { width: 0.28, height: 0.14, depth: 0.36 }, scene);
      shoe.position.set(lx, 0.07, 0.04);
      shoe.material = eyeMat;
      shoe.parent = bodyPivot;
    });

    // Acessórios exclusivos por personagem
    if (npc.id === 'teacher-mia') {
      addGlasses(scene, bodyPivot, npc.id);
    } else if (npc.id === 'grandma-rose') {
      addGlasses(scene, bodyPivot, npc.id);
      const bun = MeshBuilder.CreateSphere(`bun_${npc.id}`, { diameter: 0.36 }, scene);
      bun.position.set(0, 2.38, -0.22);
      bun.material = hairMat;
      bun.parent = bodyPivot;
    } else if (npc.id === 'chef-anna') {
      const hatBase = MeshBuilder.CreateCylinder(`chefB_${npc.id}`, { diameter: 0.62, height: 0.35 }, scene);
      hatBase.position.set(0, 2.42, 0);
      hatBase.material = whiteMat;
      hatBase.parent = bodyPivot;
      const hatTop = MeshBuilder.CreateSphere(`chefT_${npc.id}`, { diameter: 0.78 }, scene);
      hatTop.position.set(0, 2.66, 0);
      hatTop.material = whiteMat;
      hatTop.parent = bodyPivot;
    } else if (npc.id === 'leo-market') {
      addCap(scene, bodyPivot, npc.id, '#ea580c');
    } else if (npc.id === 'guide-sam') {
      addCap(scene, bodyPivot, npc.id, '#0284c7');
    } else if (npc.id === 'ranger-tom') {
      const hatMat = createColorMat(scene, `rHat_${npc.id}`, '#78350f');
      const brim = MeshBuilder.CreateCylinder(`rBrim_${npc.id}`, { diameter: 1.15, height: 0.08 }, scene);
      brim.position.set(0, 2.3, 0);
      brim.material = hatMat;
      brim.parent = bodyPivot;
      const crown = MeshBuilder.CreateCylinder(`rCrown_${npc.id}`, { diameterTop: 0.5, diameterBottom: 0.65, height: 0.38 }, scene);
      crown.position.set(0, 2.5, 0);
      crown.material = hatMat;
      crown.parent = bodyPivot;
    }

    createNameTag(scene, npc.name, root);
// Mapa de qual modelo .glb cada NPC vai usar
    const npcModelMap = {
      'guide-sam': 'character-male-b.glb',
      'teacher-mia': 'character-female-a.glb',
      'leo-market': 'character-male-c.glb',
      'chef-anna': 'character-female-b.glb',
      'ranger-tom': 'character-male-d.glb',
      'grandma-rose': 'character-female-c.glb',
    };

    const glbFile = npcModelMap[npc.id];
    if (glbFile) {
      loadGlbModel(scene, 'characters', glbFile, {
        parent: root,
        scaling: 3.2,
        rotationY: 0,
        shadowGenerator,
      }).then((loaded) => {
        if (!loaded) return;
        bodyPivot.setEnabled(false); // Esconde o boneco de caixas
        const idle = loaded.animationGroups.find((a) => /idle/i.test(a.name)) || loaded.animationGroups[0];
        loaded.animationGroups.forEach((a) => a.stop());
        if (idle) idle.start(true);
      });
    }
    if (shadowGenerator) {
      shadowGenerator.addShadowCaster(torso);
      shadowGenerator.addShadowCaster(head);
    }

    colliders.push({
      minX: npc.position.x - 0.65,
      maxX: npc.position.x + 0.65,
      minZ: npc.position.z - 0.65,
      maxZ: npc.position.z + 0.65,
    });

    npcInstances.push({ data: npc, root, bodyPivot, phase: index * 1.1 });
  });

  let time = 0;
  const update = (dt) => {
    time += dt * 2.2;
    for (let i = 0; i < npcInstances.length; i++) {
      const item = npcInstances[i];
      item.bodyPivot.position.y = Math.sin(time + item.phase) * 0.03;
    }
  };

  return { npcInstances, update };
}