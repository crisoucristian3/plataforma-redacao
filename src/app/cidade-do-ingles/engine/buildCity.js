// src/app/cidade-do-ingles/engine/buildCity.js
import {
  MeshBuilder,
  StandardMaterial,
  Color3,
  DynamicTexture,
  Vector3,
  TransformNode,
  Scene,
} from '@babylonjs/core';
import { loadGlbModel } from './loadModel';

function createMatCache(scene) {
  const cache = {};
  return (hex, emissiveScale = 0) => {
    const key = `${hex}_${emissiveScale}`;
    if (!cache[key]) {
      const m = new StandardMaterial(`mat_${key}`, scene);
      const c = Color3.FromHexString(hex);
      m.diffuseColor = c;
      m.specularColor = new Color3(0.08, 0.08, 0.08);
      if (emissiveScale > 0) {
        m.emissiveColor = c.scale(emissiveScale);
      }
      cache[key] = m;
    }
    return cache[key];
  };
}

// Textura procedural de grama com pontinhos suaves
function createGrassMaterial(scene) {
  const tex = new DynamicTexture('grassTex', { width: 256, height: 256 }, scene, true);
  const ctx = tex.getContext();
  ctx.fillStyle = '#74c655';
  ctx.fillRect(0, 0, 256, 256);

  const shades = ['#68b849', '#82d163', '#5fa843'];
  for (let i = 0; i < 420; i++) {
    ctx.fillStyle = shades[i % shades.length];
    const x = (i * 53) % 256;
    const y = (i * 97) % 256;
    ctx.fillRect(x, y, 4, 4);
  }
  tex.update();
  tex.uScale = 18;
  tex.vScale = 18;

  const mat = new StandardMaterial('grassTexturedMat', scene);
  mat.diffuseTexture = tex;
  mat.specularColor = new Color3(0.04, 0.04, 0.04);
  return mat;
}
// Textura procedural de asfalto granulado
function createAsphaltMaterial(scene) {
  const tex = new DynamicTexture('asphaltTex', { width: 256, height: 256 }, scene, true);
  const ctx = tex.getContext();
  ctx.fillStyle = '#475569';
  ctx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 900; i++) {
    const x = (i * 97) % 256;
    const y = (i * 53) % 256;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.06)' : 'rgba(15,23,42,0.14)';
    ctx.fillRect(x, y, 2, 2);
  }

  tex.update();
  tex.uScale = 8;
  tex.vScale = 8;

  const mat = new StandardMaterial('asphaltTexturedMat', scene);
  mat.diffuseTexture = tex;
  mat.specularColor = new Color3(0.05, 0.05, 0.05);
  return mat;
}
// Textura procedural de pedrinhas para a praça
function createPlazaMaterial(scene) {
  const tex = new DynamicTexture('plazaTex', { width: 256, height: 256 }, scene, true);
  const ctx = tex.getContext();
  ctx.fillStyle = '#f3ead6';
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = '#dfd1b3';
  ctx.lineWidth = 3;
  for (let y = 0; y < 256; y += 32) {
    for (let x = 0; x < 256; x += 32) {
      const offset = (y / 32) % 2 === 0 ? 0 : 16;
      ctx.strokeRect((x + offset) % 256, y, 32, 32);
    }
  }
  tex.update();
  tex.uScale = 5;
  tex.vScale = 5;

  const mat = new StandardMaterial('plazaTexturedMat', scene);
  mat.diffuseTexture = tex;
  mat.specularColor = new Color3(0.06, 0.06, 0.06);
  return mat;
}

function drawRoundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function createSign(scene, text, bgHex, textHex, position, rotationY = 0, width = 5.6, height = 1.5) {
  const root = new TransformNode(`signRoot_${text}`, scene);
  root.position = position;
  root.rotation.y = rotationY;

  // Base 3D da placa (dá volume em vez de parecer um papel fino)
  const board = MeshBuilder.CreateBox(`signBoard_${text}`, { width: width + 0.25, height: height + 0.25, depth: 0.24 }, scene);
  board.parent = root;
  const boardMat = new StandardMaterial(`mat_board_${text}`, scene);
  boardMat.diffuseColor = Color3.FromHexString('#1e293b');
  boardMat.specularColor = Color3.Black();
  board.material = boardMat;

  // Frente da placa com textura detalhada
  const plane = MeshBuilder.CreatePlane(`sign_${text}`, { width, height }, scene);
  plane.parent = root;
  plane.position.z = 0.14;
  plane.rotation.y = Math.PI;

  const texture = new DynamicTexture(`tex_${text}`, { width: 640, height: 180 }, scene, true);
  texture.hasAlpha = true;
  const ctx = texture.getContext();
  ctx.clearRect(0, 0, 640, 180);

  // Fundo arredondado com degradê suave
  const grad = ctx.createLinearGradient(0, 0, 0, 180);
  grad.addColorStop(0, bgHex);
  grad.addColorStop(1, '#0f172a');

  drawRoundRect(ctx, 10, 10, 620, 160, 28);
  ctx.fillStyle = bgHex;
  ctx.fill();

  // Brilho suave na metade superior (efeito cartoon)
  ctx.save();
  drawRoundRect(ctx, 16, 16, 608, 72, 22);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
  ctx.fill();
  ctx.restore();

  // Borda interna branca estilizada
  drawRoundRect(ctx, 14, 14, 612, 152, 24);
  ctx.lineWidth = 8;
  ctx.strokeStyle = '#ffffff';
  ctx.stroke();

  // Texto com sombra suave
  ctx.font = 'bold 58px "Segoe UI", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = 'rgba(0, 0, 0, 0.45)';
  ctx.shadowBlur = 8;
  ctx.shadowOffsetY = 4;
  ctx.fillStyle = textHex;
  ctx.fillText(text, 320, 94);
  texture.update();

  const signMat = new StandardMaterial(`mat_sign_${text}`, scene);
  signMat.diffuseTexture = texture;
  signMat.useAlphaFromDiffuseTexture = true;
  signMat.emissiveColor = new Color3(0.35, 0.35, 0.35);
  signMat.backFaceCulling = false;
  plane.material = signMat;

  return root;
}

function createFramedWindow(scene, getMat, x, y, z, w = 2.1, h = 1.7) {
  const frame = MeshBuilder.CreateBox(`winF_${x}_${y}_${z}`, { width: w + 0.28, height: h + 0.28, depth: 0.2 }, scene);
  frame.position.set(x, y, z);
  frame.material = getMat('#ffffff');

  const glass = MeshBuilder.CreateBox(`winG_${x}_${y}_${z}`, { width: w, height: h, depth: 0.24 }, scene);
  glass.position.set(x, y, z);
  glass.material = getMat('#bae6fd', 0.2);
}

function createStripedAwning(scene, getMat, cx, y, z, width, depth, colorA, colorB) {
  const stripes = 6;
  const stripeW = width / stripes;
  for (let i = 0; i < stripes; i++) {
    const piece = MeshBuilder.CreateBox(`awn_${cx}_${i}`, { width: stripeW, height: 0.35, depth }, scene);
    piece.position.set(cx - width / 2 + stripeW * (i + 0.5), y, z);
    piece.rotation.x = 0.22;
    piece.material = getMat(i % 2 === 0 ? colorA : colorB);
  }
}

function createBench(scene, getMat, x, z, rotationY = 0) {
  const root = new TransformNode(`bench_${x}_${z}`, scene);
  root.position.set(x, 0, z);
  root.rotation.y = rotationY;

  const seat = MeshBuilder.CreateBox('seat', { width: 2.2, height: 0.16, depth: 0.65 }, scene);
  seat.position.y = 0.55;
  seat.material = getMat('#b45309');
  seat.parent = root;

  const back = MeshBuilder.CreateBox('back', { width: 2.2, height: 0.55, depth: 0.14 }, scene);
  back.position.set(0, 0.9, -0.26);
  back.material = getMat('#92400e');
  back.parent = root;

  [-0.85, 0.85].forEach((lx) => {
    const leg = MeshBuilder.CreateBox(`leg_${lx}`, { width: 0.18, height: 0.55, depth: 0.58 }, scene);
    leg.position.set(lx, 0.27, 0);
    leg.material = getMat('#334155');
    leg.parent = root;
  });
}

function createLampPost(scene, getMat, x, z) {
  const pole = MeshBuilder.CreateCylinder(`pole_${x}_${z}`, { diameterTop: 0.16, diameterBottom: 0.24, height: 4.2 }, scene);
  pole.position.set(x, 2.1, z);
  pole.material = getMat('#334155');

  const bulb = MeshBuilder.CreateSphere(`bulb_${x}_${z}`, { diameter: 0.65, segments: 10 }, scene);
  bulb.position.set(x, 4.35, z);
  bulb.material = getMat('#fef08a', 0.85);
}

function createFlowerPatch(scene, getMat, x, z) {
  const bush = MeshBuilder.CreateSphere(`bush_${x}_${z}`, { diameter: 1.5, segments: 8 }, scene);
  bush.scaling.set(1.2, 0.55, 1.2);
  bush.position.set(x, 0.3, z);
  bush.material = getMat('#22c55e');

  const colors = ['#f43f5e', '#facc15', '#ec4899', '#38bdf8'];
  for (let i = 0; i < 4; i++) {
    const f = MeshBuilder.CreateSphere(`fl_${x}_${z}_${i}`, { diameter: 0.28, segments: 6 }, scene);
    const angle = (i / 4) * Math.PI * 2;
    f.position.set(x + Math.cos(angle) * 0.45, 0.62, z + Math.sin(angle) * 0.45);
    f.material = getMat(colors[i], 0.2);
  }
}

// Carrinho cartoon estacionado
function createCartoonCar(scene, getMat, x, z, rotationY, bodyColor, shadowGenerator, colliders) {
  const root = new TransformNode(`car_${x}_${z}`, scene);
  root.position.set(x, 0, z);
  root.rotation.y = rotationY;

  const base = MeshBuilder.CreateBox('carBase', { width: 2.0, height: 0.75, depth: 3.8 }, scene);
  base.position.y = 0.65;
  base.material = getMat(bodyColor);
  base.parent = root;

  const cabin = MeshBuilder.CreateBox('carCabin', { width: 1.7, height: 0.72, depth: 2.0 }, scene);
  cabin.position.set(0, 1.32, -0.15);
  cabin.material = getMat('#bae6fd', 0.15);
  cabin.parent = root;

  const roof = MeshBuilder.CreateBox('carRoof', { width: 1.76, height: 0.16, depth: 2.06 }, scene);
  roof.position.set(0, 1.72, -0.15);
  roof.material = getMat(bodyColor);
  roof.parent = root;

  // Rodas
  const wheelCoords = [[-1.0, 1.1], [1.0, 1.1], [-1.0, -1.1], [1.0, -1.1]];
  wheelCoords.forEach(([wx, wz], i) => {
    const wheel = MeshBuilder.CreateCylinder(`wh_${x}_${i}`, { diameter: 0.72, height: 0.3 }, scene);
    wheel.rotation.z = Math.PI / 2;
    wheel.position.set(wx, 0.36, wz);
    wheel.material = getMat('#1e293b');
    wheel.parent = root;
  });

  // Faróis
  [-0.62, 0.62].forEach((hx, i) => {
    const hl = MeshBuilder.CreateBox(`hl_${x}_${i}`, { width: 0.34, height: 0.22, depth: 0.1 }, scene);
    hl.position.set(hx, 0.7, 1.92);
    hl.material = getMat('#fef08a', 0.7);
    hl.parent = root;
  });

  if (shadowGenerator) {
    shadowGenerator.addShadowCaster(base);
    shadowGenerator.addShadowCaster(cabin);
  }

  // Colisor aproximado
  const isHorizontal = Math.abs(Math.sin(rotationY)) > 0.7;
  colliders.push({
    minX: x - (isHorizontal ? 2.1 : 1.2),
    maxX: x + (isHorizontal ? 2.1 : 1.2),
    minZ: z - (isHorizontal ? 1.2 : 2.1),
    maxZ: z + (isHorizontal ? 1.2 : 2.1),
  });
}

// Cercado branco decorativo
function createFenceRow(scene, getMat, x1, z1, x2, z2, count = 6) {
  for (let i = 0; i <= count; i++) {
    const t = i / count;
    const px = x1 + (x2 - x1) * t;
    const pz = z1 + (z2 - z1) * t;
    const post = MeshBuilder.CreateBox(`fp_${x1}_${z1}_${i}`, { width: 0.16, height: 0.85, depth: 0.16 }, scene);
    post.position.set(px, 0.42, pz);
    post.material = getMat('#ffffff');
  }
  const len = Math.hypot(x2 - x1, z2 - z1);
  const midX = (x1 + x2) / 2;
  const midZ = (z1 + z2) / 2;
  const angle = Math.atan2(x2 - x1, z2 - z1);

  [0.32, 0.64].forEach((ry, idx) => {
    const rail = MeshBuilder.CreateBox(`fr_${x1}_${z1}_${idx}`, { width: 0.1, height: 0.12, depth: len }, scene);
    rail.position.set(midX, ry, midZ);
    rail.rotation.y = angle;
    rail.material = getMat('#f8fafc');
  });
}

function createTree(scene, getMat, x, z, shadowGenerator, colliders, index = 0) {
  const root = new TransformNode(`treeRoot_${x}_${z}`, scene);
  root.position.set(x, 0, z);

  // Fallback procedural (escondido automaticamente quando o .glb carregar)
  const fallback = new TransformNode(`treeFallback_${x}_${z}`, scene);
  fallback.parent = root;

  const trunk = MeshBuilder.CreateCylinder(`trunk_${x}_${z}`, { diameterTop: 0.42, diameterBottom: 0.68, height: 2.3 }, scene);
  trunk.position.y = 1.15;
  trunk.material = getMat('#8b5a2b');
  trunk.parent = fallback;

  const f1 = MeshBuilder.CreateSphere(`fol1_${x}_${z}`, { diameter: 2.9, segments: 10 }, scene);
  f1.position.y = 2.95;
  f1.material = getMat('#4ade80');
  f1.parent = fallback;

  const f2 = MeshBuilder.CreateSphere(`fol2_${x}_${z}`, { diameter: 2.1, segments: 10 }, scene);
  f2.position.set(0.55, 3.65, -0.3);
  f2.material = getMat('#22c55e');
  f2.parent = fallback;

  if (shadowGenerator) {
    shadowGenerator.addShadowCaster(trunk);
    shadowGenerator.addShadowCaster(f1);
  }

  // Alterna entre 3 tipos de árvores do Kenney Nature Kit
  const treeModels = ['tree_oak.glb', 'tree_default.glb', 'tree_detailed.glb'];
  const chosenModel = treeModels[index % treeModels.length];

  loadGlbModel(scene, 'props', chosenModel, {
    parent: root,
    scaling: 4.8,
    rotationY: (index * 1.3) % (Math.PI * 2),
    shadowGenerator,
  }).then((loaded) => {
    if (loaded) fallback.setEnabled(false);
  });

  colliders.push({ minX: x - 0.55, maxX: x + 0.55, minZ: z - 0.55, maxZ: z + 0.55 });
}
function addBoxCollider(colliders, cx, cz, width, depth) {
  colliders.push({
    minX: cx - width / 2,
    maxX: cx + width / 2,
    minZ: cz - depth / 2,
    maxZ: cz + depth / 2,
  });
}
function tintBuilding(loaded, hexColor) {
  if (!loaded || !loaded.meshes) return;
  const tint = Color3.FromHexString(hexColor);
  loaded.meshes.forEach((mesh) => {
    if (!mesh.material) return;
    const mat = mesh.material.clone(`${mesh.material.name}_${hexColor}`);
    if (mat.albedoColor) {
      mat.albedoColor = tint;
    } else if (mat.diffuseColor) {
      mat.diffuseColor = tint;
    }
    mesh.material = mat;
  });
}
function createBarn(scene, getMat, x, z, shadowGenerator, colliders) {
  const root = new TransformNode(`barn_${x}_${z}`, scene);
  root.position.set(x, 0, z);

  // Corpo vermelho do celeiro
  const body = MeshBuilder.CreateBox('barnBody', { width: 8.5, height: 5.2, depth: 6.5 }, scene);
  body.position.y = 2.6;
  body.material = getMat('#dc2626');
  body.parent = root;

  // Telhado inclinado
  const roof = MeshBuilder.CreateCylinder('barnRoof', { diameterTop: 0, diameterBottom: 11.4, height: 3.4, tessellation: 4 }, scene);
  roof.position.y = 6.9;
  roof.rotation.y = Math.PI / 4;
  roof.scaling.set(1.05, 1, 0.82);
  roof.material = getMat('#7f1d1d');
  roof.parent = root;

  // Porta branca do celeiro (virada para a frente)
  const door = MeshBuilder.CreateBox('barnDoor', { width: 2.8, height: 3.2, depth: 0.25 }, scene);
  door.position.set(0, 1.6, -3.25);
  door.material = getMat('#f8fafc');
  door.parent = root;

  // Detalhe em X na porta
  const cross1 = MeshBuilder.CreateBox('barnCross1', { width: 2.6, height: 0.28, depth: 0.32 }, scene);
  cross1.position.set(0, 1.6, -3.28);
  cross1.rotation.z = Math.PI / 4;
  cross1.material = getMat('#b91c1c');
  cross1.parent = root;

  const cross2 = cross1.clone('barnCross2');
  cross2.rotation.z = -Math.PI / 4;
  cross2.parent = root;

  if (shadowGenerator) shadowGenerator.addShadowCaster(body);
  addBoxCollider(colliders, x, z, 8.8, 6.8);
}

function createCow(scene, getMat, x, z, rotY = 0, shadowGenerator) {
  const root = new TransformNode(`cow_${x}_${z}`, scene);
  root.position.set(x, 0, z);
  root.rotation.y = rotY;

  const body = MeshBuilder.CreateBox('cowBody', { width: 1.2, height: 0.9, depth: 1.9 }, scene);
  body.position.y = 1.05;
  body.material = getMat('#f8fafc');
  body.parent = root;

  // Manchas pretas
  const spot1 = MeshBuilder.CreateBox('cowSpot1', { width: 1.24, height: 0.45, depth: 0.65 }, scene);
  spot1.position.set(0, 1.15, 0.2);
  spot1.material = getMat('#1e293b');
  spot1.parent = root;

  const head = MeshBuilder.CreateBox('cowHead', { width: 0.75, height: 0.7, depth: 0.75 }, scene);
  head.position.set(0, 1.4, -1.15);
  head.material = getMat('#f8fafc');
  head.parent = root;

  const snout = MeshBuilder.CreateBox('cowSnout', { width: 0.65, height: 0.35, depth: 0.3 }, scene);
  snout.position.set(0, 1.25, -1.55);
  snout.material = getMat('#f9a8d4');
  snout.parent = root;

  // Pernas
  [[-0.4, -0.65], [0.4, -0.65], [-0.4, 0.65], [0.4, 0.65]].forEach(([lx, lz], i) => {
    const leg = MeshBuilder.CreateBox(`cowLeg_${i}`, { width: 0.26, height: 0.7, depth: 0.26 }, scene);
    leg.position.set(lx, 0.35, lz);
    leg.material = getMat('#1e293b');
    leg.parent = root;
  });

  if (shadowGenerator) shadowGenerator.addShadowCaster(body);
}

function createPig(scene, getMat, x, z, rotY = 0, shadowGenerator) {
  const root = new TransformNode(`pig_${x}_${z}`, scene);
  root.position.set(x, 0, z);
  root.rotation.y = rotY;

  const body = MeshBuilder.CreateBox('pigBody', { width: 0.95, height: 0.75, depth: 1.35 }, scene);
  body.position.y = 0.75;
  body.material = getMat('#f472b6');
  body.parent = root;

  const head = MeshBuilder.CreateBox('pigHead', { width: 0.72, height: 0.65, depth: 0.65 }, scene);
  head.position.set(0, 0.92, -0.82);
  head.material = getMat('#f472b6');
  head.parent = root;

  const snout = MeshBuilder.CreateBox('pigSnout', { width: 0.42, height: 0.28, depth: 0.22 }, scene);
  snout.position.set(0, 0.85, -1.18);
  snout.material = getMat('#db2777');
  snout.parent = root;

  [[-0.3, -0.45], [0.3, -0.45], [-0.3, 0.45], [0.3, 0.45]].forEach(([lx, lz], i) => {
    const leg = MeshBuilder.CreateBox(`pigLeg_${i}`, { width: 0.2, height: 0.45, depth: 0.2 }, scene);
    leg.position.set(lx, 0.225, lz);
    leg.material = getMat('#ec4899');
    leg.parent = root;
  });

  if (shadowGenerator) shadowGenerator.addShadowCaster(body);
}

function createSheep(scene, getMat, x, z, rotY = 0, shadowGenerator) {
  const root = new TransformNode(`sheep_${x}_${z}`, scene);
  root.position.set(x, 0, z);
  root.rotation.y = rotY;

  const wool = MeshBuilder.CreateBox('sheepWool', { width: 1.15, height: 0.95, depth: 1.45 }, scene);
  wool.position.y = 0.9;
  wool.material = getMat('#f1f5f9');
  wool.parent = root;

  const head = MeshBuilder.CreateBox('sheepHead', { width: 0.55, height: 0.55, depth: 0.6 }, scene);
  head.position.set(0, 1.05, -0.85);
  head.material = getMat('#334155');
  head.parent = root;

  [[-0.32, -0.45], [0.32, -0.45], [-0.32, 0.45], [0.32, 0.45]].forEach(([lx, lz], i) => {
    const leg = MeshBuilder.CreateBox(`sheepLeg_${i}`, { width: 0.2, height: 0.55, depth: 0.2 }, scene);
    leg.position.set(lx, 0.275, lz);
    leg.material = getMat('#334155');
    leg.parent = root;
  });

  if (shadowGenerator) shadowGenerator.addShadowCaster(wool);
}

function createChicken(scene, getMat, x, z, rotY = 0, shadowGenerator) {
  const root = new TransformNode(`chicken_${x}_${z}`, scene);
  root.position.set(x, 0, z);
  root.rotation.y = rotY;

  const body = MeshBuilder.CreateBox('chickBody', { width: 0.48, height: 0.45, depth: 0.62 }, scene);
  body.position.y = 0.45;
  body.material = getMat('#ffffff');
  body.parent = root;

  const head = MeshBuilder.CreateBox('chickHead', { width: 0.34, height: 0.36, depth: 0.34 }, scene);
  head.position.set(0, 0.78, -0.26);
  head.material = getMat('#ffffff');
  head.parent = root;

  const beak = MeshBuilder.CreateBox('chickBeak', { width: 0.16, height: 0.12, depth: 0.2 }, scene);
  beak.position.set(0, 0.74, -0.48);
  beak.material = getMat('#f59e0b');
  beak.parent = root;

  const comb = MeshBuilder.CreateBox('chickComb', { width: 0.12, height: 0.16, depth: 0.22 }, scene);
  comb.position.set(0, 1.0, -0.26);
  comb.material = getMat('#ef4444');
  comb.parent = root;

  if (shadowGenerator) shadowGenerator.addShadowCaster(body);
}
export function buildCity(scene, shadowGenerator) {
  const getMat = createMatCache(scene);
  const colliders = [];

  // Névoa suave no horizonte para dar profundidade cartoon
  scene.fogMode = Scene.FOGMODE_LINEAR;
  scene.fogColor = new Color3(0.55, 0.84, 0.99);
  scene.fogStart = 55;
  scene.fogEnd = 125;

  const zones = [
    { id: 'plaza', name: 'Central Plaza', labelPt: 'Praça Central', x: 0, z: 0, radius: 11, color: '#38bdf8' },
    { id: 'school', name: 'School', labelPt: 'Escola', x: 0, z: -26, radius: 13, color: '#ef4444' },
    { id: 'supermarket', name: 'Supermarket', labelPt: 'Supermercado', x: 26, z: -8, radius: 12, color: '#f97316' },
    { id: 'park', name: 'Park', labelPt: 'Parque', x: -24, z: 18, radius: 14, color: '#22c55e' },
    { id: 'restaurant', name: 'Restaurant', labelPt: 'Restaurante', x: -25, z: -12, radius: 12, color: '#eab308' },
    { id: 'neighborhood', name: 'Neighborhood', labelPt: 'Bairro Residencial', x: 24, z: 20, radius: 14, color: '#8b5cf6' },
  ];

  // 1. GRAMADO COM TEXTURA
  const ground = MeshBuilder.CreateGround('ground', { width: 260, height: 260 }, scene);
  ground.material = createGrassMaterial(scene);
  ground.receiveShadows = true;

  // 2. RUAS, CALÇADAS E FAIXAS DE PEDESTRES
  const sidewalkH = MeshBuilder.CreateBox('swH', { width: 96, height: 0.07, depth: 10.6 }, scene);
  sidewalkH.position.set(0, 0.035, 0);
  sidewalkH.material = getMat('#e7dec8');
  sidewalkH.receiveShadows = true;

  const sidewalkV = MeshBuilder.CreateBox('swV', { width: 10.6, height: 0.07, depth: 96 }, scene);
  sidewalkV.position.set(0, 0.035, 0);
  sidewalkV.material = getMat('#e7dec8');
  sidewalkV.receiveShadows = true;
  
  const roadH = MeshBuilder.CreateBox('roadH', { width: 96, height: 0.09, depth: 7.6 }, scene);
  roadH.position.set(0, 0.045, 0);
  roadH.material = getMat('#4b5563');
  roadH.receiveShadows = true;

  const roadV = MeshBuilder.CreateBox('roadV', { width: 7.6, height: 0.09, depth: 96 }, scene);
  roadV.position.set(0, 0.045, 0);
  roadV.material = getMat('#4b5563');
  roadV.receiveShadows = true;

  for (let i = -40; i <= 40; i += 6) {
    if (Math.abs(i) < 12) continue;
    const sh = MeshBuilder.CreateBox(`sh_${i}`, { width: 2.6, height: 0.1, depth: 0.34 }, scene);
    sh.position.set(i, 0.05, 0);
    sh.material = getMat('#f8fafc');

    const sv = MeshBuilder.CreateBox(`sv_${i}`, { width: 0.34, height: 0.1, depth: 2.6 }, scene);
    sv.position.set(0, 0.05, i);
    sv.material = getMat('#f8fafc');
  }

  [-10.2, 10.2].forEach((pos) => {
    for (let s = -2.4; s <= 2.4; s += 1.2) {
      const cw1 = MeshBuilder.CreateBox(`cw1_${pos}_${s}`, { width: 1.8, height: 0.1, depth: 0.55 }, scene);
      cw1.position.set(pos, 0.052, s);
      cw1.material = getMat('#ffffff');

      const cw2 = MeshBuilder.CreateBox(`cw2_${pos}_${s}`, { width: 0.55, height: 0.1, depth: 1.8 }, scene);
      cw2.position.set(s, 0.052, pos);
      cw2.material = getMat('#ffffff');
    }
  });
// ANEL VIÁRIO — Conecta as pontas das ruas (96x96) nos 4 cantos
  const outer = 48;        // Ponta exata das ruas de largura 96 (-48 até +48)
  const roadW = 7.6;       // Mesma largura do asfalto central
  const curbW = 10.6;      // Mesma largura da calçada central
  const totalLen = outer * 2 + curbW;
  const asphaltLen = outer * 2 + roadW;

  const asphaltMat = roadH.material; // Usa exatamente a mesma cor do asfalto central
  const curbMat = getMat('#e7dec8');
  const dashMat = getMat('#ffffff');

  const ringSegments = [
    { name: 'north', x: 0, z: -outer, horiz: true },
    { name: 'south', x: 0, z: outer, horiz: true },
    { name: 'west', x: -outer, z: 0, horiz: false },
    { name: 'east', x: outer, z: 0, horiz: false },
  ];

  ringSegments.forEach(({ name, x, z, horiz }) => {
    // Pequeno desnível entre ruas horizontais e verticais para evitar Z-fighting nos 4 cantos
    const curbY = horiz ? 0.031 : 0.033;
    const roadY = horiz ? 0.047 : 0.049;

    // Calçada
    const curb = MeshBuilder.CreateBox(
      `ringCurb_${name}`,
      {
        width: horiz ? totalLen : curbW,
        height: 0.07,
        depth: horiz ? curbW : totalLen,
      },
      scene
    );
    curb.position.set(x, curbY, z);
    curb.material = curbMat;
    curb.receiveShadows = true;

    // Asfalto
    const asphalt = MeshBuilder.CreateBox(
      `ringRoad_${name}`,
      {
        width: horiz ? asphaltLen : roadW,
        height: 0.09,
        depth: horiz ? roadW : asphaltLen,
      },
      scene
    );
    asphalt.position.set(x, roadY, z);
    asphalt.material = asphaltMat;
    asphalt.receiveShadows = true;

    // Faixas tracejadas brancas (pulando os cruzamentos do meio)
    for (let d = -outer + 5; d <= outer - 5; d += 4.5) {
      if (Math.abs(d) < 5) continue;
      const dash = MeshBuilder.CreateBox(
        `ringDash_${name}_${d}`,
        {
          width: horiz ? 2.1 : 0.24,
          height: 0.02,
          depth: horiz ? 0.24 : 2.1,
        },
        scene
      );
      dash.position.set(horiz ? d : x, 0.105, horiz ? z : d);
      dash.material = dashMat;
    }
  });
  // 3. PRAÇA CENTRAL (piso pavimentado, meio-fio, fonte em 2 níveis e canteiros .glb)
  // Base de pedra elevada (top em y = 0.16, acima das faixas de pedestres para evitar Z-fighting)
  const plazaBase = MeshBuilder.CreateCylinder(
    'plazaBase',
    { diameter: 17.6, height: 0.16, tessellation: 36 },
    scene
  );
  plazaBase.position.set(0, 0.08, 0);
  plazaBase.material = getMat('#cbd5e1'); // Borda/meio-fio cinza claro
  plazaBase.receiveShadows = true;

  // Textura procedural de calçamento radial para o piso da praça
  const plazaTex = new DynamicTexture('plazaTileTex', { width: 512, height: 512 }, scene, false);
  const pCtx = plazaTex.getContext();
  pCtx.fillStyle = '#e7dec8';
  pCtx.fillRect(0, 0, 512, 512);

  // Anéis concêntricos de pedra
  const cx = 256;
  const cy = 256;
  pCtx.strokeStyle = 'rgba(120, 113, 108, 0.28)';
  pCtx.lineWidth = 3;
  [70, 125, 180, 232].forEach((r) => {
    pCtx.beginPath();
    pCtx.arc(cx, cy, r, 0, Math.PI * 2);
    pCtx.stroke();
  });

  // Divisões radiais (calçamento)
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    pCtx.beginPath();
    pCtx.moveTo(cx + Math.cos(a) * 70, cy + Math.sin(a) * 70);
    pCtx.lineTo(cx + Math.cos(a) * 245, cy + Math.sin(a) * 245);
    pCtx.stroke();
  }
  // Anel decorativo interno mais quente
  pCtx.strokeStyle = '#d6c7a9';
  pCtx.lineWidth = 14;
  pCtx.beginPath();
  pCtx.arc(cx, cy, 152, 0, Math.PI * 2);
  pCtx.stroke();
  plazaTex.update();

  const plazaTopMat = new StandardMaterial('plazaTopMat', scene);
  plazaTopMat.diffuseTexture = plazaTex;
  plazaTopMat.specularColor = new Color3(0.06, 0.06, 0.06);

  const plazaTop = MeshBuilder.CreateDisc('plazaTop', { radius: 8.45, tessellation: 36 }, scene);
  plazaTop.rotation.x = Math.PI / 2;
  plazaTop.position.set(0, 0.165, 0);
  plazaTop.material = plazaTopMat;
  plazaTop.receiveShadows = true;

  // --- FONTE CENTRAL EM 2 NÍVEIS ---
  const stoneLight = getMat('#e2e8f0');
  const stoneDark = getMat('#94a3b8');
  const waterMat = new StandardMaterial('plazaWaterMat', scene);
  waterMat.diffuseColor = Color3.FromHexString('#38bdf8');
  waterMat.emissiveColor = Color3.FromHexString('#0284c7').scale(0.35);
  waterMat.specularColor = new Color3(0.6, 0.8, 1);

  // Degrau da fonte
  const fountainStep = MeshBuilder.CreateCylinder('fountainStep', { diameter: 6.2, height: 0.22, tessellation: 24 }, scene);
  fountainStep.position.set(0, 0.27, 0);
  fountainStep.material = stoneDark;
  fountainStep.receiveShadows = true;

  // Borda externa da bacia
  const fountainRim = MeshBuilder.CreateTorus('fountainRim', { diameter: 5.1, thickness: 0.52, tessellation: 28 }, scene);
  fountainRim.position.set(0, 0.72, 0);
  fountainRim.material = stoneLight;

  // Parede da bacia
  const fountainWall = MeshBuilder.CreateCylinder('fountainWall', { diameter: 5.3, height: 0.65, tessellation: 28 }, scene);
  fountainWall.position.set(0, 0.52, 0);
  fountainWall.material = stoneLight;

  // Água principal
  const fountainWater = MeshBuilder.CreateCylinder('fountainWater', { diameter: 4.65, height: 0.12, tessellation: 28 }, scene);
  fountainWater.position.set(0, 0.82, 0);
  fountainWater.material = waterMat;

  // Coluna central + 2 pratos
  const fountainPillar = MeshBuilder.CreateCylinder('fountainPillar', { diameterTop: 0.65, diameterBottom: 1.05, height: 2.1, tessellation: 16 }, scene);
  fountainPillar.position.set(0, 1.65, 0);
  fountainPillar.material = stoneDark;

  const bowlMid = MeshBuilder.CreateCylinder('fountainBowlMid', { diameterTop: 2.5, diameterBottom: 1.2, height: 0.35, tessellation: 20 }, scene);
  bowlMid.position.set(0, 2.05, 0);
  bowlMid.material = stoneLight;

  const waterMid = MeshBuilder.CreateCylinder('fountainWaterMid', { diameter: 2.15, height: 0.08, tessellation: 20 }, scene);
  waterMid.position.set(0, 2.23, 0);
  waterMid.material = waterMat;

  const bowlTop = MeshBuilder.CreateCylinder('fountainBowlTop', { diameterTop: 1.3, diameterBottom: 0.6, height: 0.25, tessellation: 16 }, scene);
  bowlTop.position.set(0, 2.72, 0);
  bowlTop.material = stoneLight;

  // Jato de água animado (mantém o nome waterJet usado na animação lá embaixo)
  const waterJet = MeshBuilder.CreateSphere('waterJet', { diameter: 0.75, segments: 12 }, scene);
  waterJet.position.set(0, 3.05, 0);
  waterJet.material = waterMat;

  addBoxCollider(colliders, 0, 0, 5.4, 5.4);

  // --- 4 BANCOS DE PRAÇA SIMÉTRICOS (nas diagonais, virados para a fonte) ---
  const woodMat = getMat('#b45309');
  const ironMat = getMat('#1e293b');
  const benchAngles = [Math.PI / 4, (3 * Math.PI) / 4, (5 * Math.PI) / 4, (7 * Math.PI) / 4];

  benchAngles.forEach((angle, i) => {
    const dist = 6.2;
    const benchRoot = new TransformNode(`plazaBench_${i}`, scene);
    benchRoot.position.set(Math.cos(angle) * dist, 0.16, Math.sin(angle) * dist);
    benchRoot.rotation.y = -angle - Math.PI / 2;

    const seat = MeshBuilder.CreateBox(`bSeat_${i}`, { width: 2.2, height: 0.14, depth: 0.75 }, scene);
    seat.position.set(0, 0.45, 0);
    seat.material = woodMat;
    seat.parent = benchRoot;

    const back = MeshBuilder.CreateBox(`bBack_${i}`, { width: 2.2, height: 0.55, depth: 0.12 }, scene);
    back.position.set(0, 0.82, -0.32);
    back.rotation.x = -0.15;
    back.material = woodMat;
    back.parent = benchRoot;

    [-0.85, 0.85].forEach((lx, j) => {
      const leg = MeshBuilder.CreateBox(`bLeg_${i}_${j}`, { width: 0.14, height: 0.48, depth: 0.7 }, scene);
      leg.position.set(lx, 0.24, 0);
      leg.material = ironMat;
      leg.parent = benchRoot;
    });
  });

  // --- 4 CANTEIROS DE PEDRA COM FLORES E ARBUSTOS 3D (.glb da pasta nature) ---
  const planterAngles = [0.42, Math.PI - 0.42, Math.PI + 0.42, -0.42];
  const flowerFiles = ['flower_redA.glb', 'flower_yellowA.glb', 'flower_purpleA.glb', 'flower_redA.glb'];

  planterAngles.forEach((angle, i) => {
    const px = Math.cos(angle) * 7.25;
    const pz = Math.sin(angle) * 7.25;

    // Vaso/canteiro de pedra
    const pot = MeshBuilder.CreateCylinder(`planterPot_${i}`, { diameter: 1.7, height: 0.42, tessellation: 12 }, scene);
    pot.position.set(px, 0.37, pz);
    pot.material = stoneDark;

    const soil = MeshBuilder.CreateCylinder(`planterSoil_${i}`, { diameter: 1.45, height: 0.08, tessellation: 12 }, scene);
    soil.position.set(px, 0.56, pz);
    soil.material = getMat('#4d7c0f');

    // Arbusto e flores 3D do Kenney Nature Kit
    const pRoot = new TransformNode(`planterGlb_${i}`, scene);
    pRoot.position.set(px, 0.55, pz);
    loadGlbModel(scene, 'nature', 'plant_bush.glb', {
      parent: pRoot,
      scaling: 1.35,
      rotationY: i * 1.2,
      shadowGenerator,
    });
    loadGlbModel(scene, 'nature', flowerFiles[i % flowerFiles.length], {
      parent: pRoot,
      scaling: 1.6,
      rotationY: i * 0.8,
      shadowGenerator,
    });
  });
 // 4. SCHOOL (Norte: x=0, z=-28) — Prédio Vermelho
  const schoolRoot = new TransformNode('schoolRoot', scene);
  schoolRoot.position.set(0, 0, -28);
  const schoolFallback = MeshBuilder.CreateBox('schoolBody', { width: 14.5, height: 6.4, depth: 8.2 }, scene);
  schoolFallback.position.y = 3.2;
  schoolFallback.material = getMat('#f87171');
  schoolFallback.parent = schoolRoot;

  loadGlbModel(scene, 'commercial', 'building-a.glb', {
    parent: schoolRoot,
    scaling: 10.5,
    rotationY: Math.PI,
    shadowGenerator,
  }).then((loaded) => {
    if (loaded) {
      schoolFallback.setEnabled(false);
      tintBuilding(loaded, '#f87171'); // Vermelho vibrante
    }
  });

  createSign(scene, '🏫 SCHOOL', '#2563eb', '#ffffff', new Vector3(0, 6.2, -22.8), 0, 5.8, 1.45);
  addBoxCollider(colliders, 0, -28, 14.8, 8.6);

  // 5. SUPERMARKET (Leste-Norte: x=26, z=-12) — Placa puxada para frente
  const marketRoot = new TransformNode('marketRoot', scene);
  marketRoot.position.set(26, 0, -12);
  const marketFallback = MeshBuilder.CreateBox('marketBody', { width: 12.4, height: 5.4, depth: 8.2 }, scene);
  marketFallback.position.y = 2.7;
  marketFallback.material = getMat('#fef08a');
  marketFallback.parent = marketRoot;

  loadGlbModel(scene, 'commercial', 'building-b.glb', {
    parent: marketRoot,
    scaling: 9.5,
    rotationY: Math.PI,
    shadowGenerator,
  }).then((loaded) => {
    if (loaded) marketFallback.setEnabled(false);
  });

  createSign(scene, '🛒 SUPERMARKET', '#ea580c', '#ffffff', new Vector3(26, 6.8, -7.3), 0, 6.8, 1.45);
  addBoxCollider(colliders, 26, -12, 12.8, 8.6);

  // 6. RESTAURANT / CAFÉ (Oeste-Norte: x=-25, z=-13) — Prédio Amarelo + Placa encostada
  const restRoot = new TransformNode('restRoot', scene);
  restRoot.position.set(-25, 0, -13);
  const restFallback = MeshBuilder.CreateBox('restBody', { width: 11.4, height: 5.1, depth: 7.6 }, scene);
  restFallback.position.y = 2.55;
  restFallback.material = getMat('#fde68a');
  restFallback.parent = restRoot;

  loadGlbModel(scene, 'commercial', 'building-c.glb', {
    parent: restRoot,
    scaling: 9.5,
    rotationY: Math.PI,
    shadowGenerator,
  }).then((loaded) => {
    if (loaded) {
      restFallback.setEnabled(false);
      tintBuilding(loaded, '#fde047'); // Amarelo vivo
    }
  });

  createSign(scene, '🍽️ RESTAURANT', '#dc2626', '#ffffff', new Vector3(-25, 4.6, -9.1), 0, 6.6, 1.45);
  addBoxCollider(colliders, -25, -13, 11.8, 8.0);
  // 7. FARM (Sudoeste: x=-24, z=20) — Fazenda com Celeiro e Animais
  

  // Chiqueiro de lama para os porcos
  const mudPatch = MeshBuilder.CreateDisc('mudPatch', { radius: 3.4, tessellation: 18 }, scene);
  mudPatch.rotation.x = Math.PI / 2;
  mudPatch.position.set(-29, 0.14, 15);
  mudPatch.material = getMat('#92400e');

  // Celeiro 3D (.glb) — maior (altura 10.5) e recuado para o fundo da fazenda
  const barnRoot = new TransformNode('barnRoot', scene);
  barnRoot.position.set(-29, 0, 26);
  loadGlbModel(scene, 'farm', 'barn.glb', {
    parent: barnRoot,
    scaling: 1,
    rotationY: 0,
    shadowGenerator,
  }).then((loaded) => {
    if (!loaded || !loaded.meshes || !loaded.meshes.length) return;
    const rootMesh = loaded.meshes[0];
    rootMesh.computeWorldMatrix(true);
    const bounds = rootMesh.getHierarchyBoundingVectors(true);
    const height = bounds.max.y - bounds.min.y;
    if (height > 0.001) {
      const factor = 10.5 / height;
      rootMesh.scaling.scaleInPlace(factor);
      rootMesh.computeWorldMatrix(true);
      const newBounds = rootMesh.getHierarchyBoundingVectors(true);
      rootMesh.position.y -= newBounds.min.y;
    }
  });
  addBoxCollider(colliders, -29, 26, 11.5, 9.0);

  // Função auxiliar para colocar cada animal .glb (sem a animação de cair/morrer)
  const spawnAnimal = (file, x, z, scale, rotY) => {
    const root = new TransformNode(`animal_${file}_${x}_${z}`, scene);
    root.position.set(x, 0, z);
    loadGlbModel(scene, 'farm', file, {
      parent: root,
      scaling: scale,
      rotationY: rotY,
      shadowGenerator,
    }).then((loaded) => {
      // Procura animações tanto no retorno quanto direto na cena
      const groups = (loaded && loaded.animationGroups && loaded.animationGroups.length)
        ? loaded.animationGroups
        : scene.animationGroups;

      groups.forEach((ag) => {
        if (/death|die/i.test(ag.name)) {
          ag.stop();
          ag.reset();
        }
      });

      // Inicia a animação de ficar em pé (Idle) se existir
      const idle = groups.find((ag) => /idle/i.test(ag.name) && !ag.isPlaying);
      if (idle) idle.start(true);
    });
  };
 
 // Animais da Fazenda (.glb) — proporções ajustadas ao tamanho do jogador
 // Animais da Fazenda (.glb) — vacas bem longe do silo/celeiro
  spawnAnimal('cow.glb', -18, 15.5, 0.42, 0.6);
  spawnAnimal('cow.glb', -20.5, 14.0, 0.42, -0.4);
  spawnAnimal('horse.glb', -15.5, 19.0, 0.46, -0.8);
  spawnAnimal('pig.glb', -29, 14, 0.28, 0.9);
  spawnAnimal('pig.glb', -27, 16, 0.28, -0.7);
  spawnAnimal('sheep.glb', -16, 22.5, 0.34, 2.2);
  spawnAnimal('sheep.glb', -19.5, 23.0, 0.34, 1.4);
  spawnAnimal('chicken.glb', -22.5, 12.8, 0.006, 0.3);
  spawnAnimal('chicken.glb', -21.2, 13.5, 0.006, -1.1);

  // Cercado completo em volta dos animais (com abertura/portão na frente)
  createFenceRow(scene, getMat, -35, 31, -13, 31, 10); // Fundo
  createFenceRow(scene, getMat, -35, 10, -35, 31, 9);  // Esquerda
  createFenceRow(scene, getMat, -13, 10, -13, 31, 9);  // Direita
  createFenceRow(scene, getMat, -35, 10, -23, 10, 5);  // Frente esquerda
  createFenceRow(scene, getMat, -18, 10, -13, 10, 3);  // Frente direita (portão entre -23 e -18)
  // 8. NEIGHBORHOOD / HOUSES (Sudeste — bem espaçadas e viradas para as ruas)
  const housesData = [
    { x: 16, z: 14, rotY: 0, wall: '#ddd6fe', roof: '#7c3aed', tint: '#c4b5fd' },            // Casa 1: Lilás (virada para a rua horizontal)
    { x: 32, z: 14, rotY: 0, wall: '#bae6fd', roof: '#0284c7', tint: '#7dd3fc' },            // Casa 2: Azul Celeste (virada para a rua horizontal)
    { x: 16, z: 30, rotY: -Math.PI / 2, wall: '#bbf7d0', roof: '#16a34a', tint: '#86efac' }, // Casa 3: Verde Menta (virada para a rua vertical)
  ];

  const houseModels = ['building-type-a.glb', 'building-type-b.glb', 'building-type-c.glb'];
  const houseScales = [8.8, 9.2, 8.6];

  housesData.forEach((h, idx) => {
    const houseRoot = new TransformNode(`houseRoot_${idx}`, scene);
    houseRoot.position.set(h.x, 0, h.z);

    // Fallback procedural
    const fallback = new TransformNode(`houseFallback_${idx}`, scene);
    fallback.parent = houseRoot;

    const body = MeshBuilder.CreateBox(`house_${idx}`, { width: 6.4, height: 4.3, depth: 6 }, scene);
    body.position.y = 2.15;
    body.material = getMat(h.wall);
    body.parent = fallback;

    const roof = MeshBuilder.CreateCylinder(`roof_${idx}`, { diameterTop: 0, diameterBottom: 9.0, height: 2.9, tessellation: 4 }, scene);
    roof.position.y = 5.7;
    roof.rotation.y = Math.PI / 4;
    roof.material = getMat(h.roof);
    roof.parent = fallback;

    if (shadowGenerator) shadowGenerator.addShadowCaster(body);

    // Carrega a casa 3D com rotação virada para a rua e cor exclusiva
    loadGlbModel(scene, 'buildings', houseModels[idx % houseModels.length], {
      parent: houseRoot,
      scaling: houseScales[idx % houseScales.length],
      rotationY: h.rotY,
      shadowGenerator,
    }).then((loaded) => {
      if (loaded) {
        fallback.setEnabled(false);
        tintBuilding(loaded, h.tint);
      }
    });

    createFlowerPatch(scene, getMat, h.x - 2.3, h.z - 4.0);
    addBoxCollider(colliders, h.x, h.z, 9.0, 8.6);
  });

  createFenceRow(scene, getMat, 22, 8, 36, 8, 8);
  

 // Lista de carros 3D da pasta public/cidade-do-ingles/models/cars/
const CAR_GLB_MODELS = [
  'taxi.glb',
  'sedan-sports.glb',
  'police.glb',
  'suv.glb',
  'hatchback-sports.glb',
  'delivery.glb',
  'sedan.glb',
];
let carModelIndex = 0;

function createCartoonCar(scene, getMat, x, z, rotationY, bodyColor, shadowGenerator, colliders) {
  const root = new TransformNode(`car_${x}_${z}`, scene);
  root.position.set(x, 0.09, z);
  root.rotation.y = rotationY;

  const fileName = CAR_GLB_MODELS[carModelIndex++ % CAR_GLB_MODELS.length];

  loadGlbModel(scene, 'cars', fileName, {
    parent: root,
    scaling: 2.15, // Proporcional aos personagens e à faixa da rua
    rotationY: 0,
    shadowGenerator,
  });

  if (colliders) {
    const isHorizontal = Math.abs(Math.sin(rotationY)) > 0.5;
    addBoxCollider(colliders, x, z, isHorizontal ? 4.6 : 2.5, isHorizontal ? 2.5 : 4.6);
  }

  return root;
}
// Carros 3D distribuídos naturalmente pelas avenidas e pelo anel viário
  createCartoonCar(scene, getMat, -28, 2.2, Math.PI / 2, '#facc15', shadowGenerator, colliders);   // Táxi (avenida oeste)
  createCartoonCar(scene, getMat, 27, -2.2, -Math.PI / 2, '#ef4444', shadowGenerator, colliders);  // Esportivo (avenida leste)
  createCartoonCar(scene, getMat, -2.2, 26, Math.PI, '#3b82f6', shadowGenerator, colliders);       // Polícia (avenida sul)
  createCartoonCar(scene, getMat, 2.2, -32, 0, '#10b981', shadowGenerator, colliders);             // SUV (avenida norte, longe da escola)
  createCartoonCar(scene, getMat, -14, -48, Math.PI / 2, '#f97316', shadowGenerator, colliders);   // Hatchback (anel viário norte)
  createCartoonCar(scene, getMat, 48, 16, 0, '#64748b', shadowGenerator, colliders);               // Delivery (anel viário leste)

  // 10. ÁRVORES DECORATIVAS
  const treePositions = [
    [-12, -24], [12, -24], [-14, -12], [14, -12],
    [-33, 12], [-33, 24], [-16, 26], [-24, 11],
    [13, 24], [35, 22], [35, -4], [-35, -4],
    [-11, 11],
  ];
  treePositions.forEach(([tx, tz], idx) => createTree(scene, getMat, tx, tz, shadowGenerator, colliders, idx));

  // 11. NUVENS CARTOON FLUTUANTES
  const clouds = [];
  const cloudCoords = [
    [-25, 22, -20], [18, 24, -15], [-10, 23, 20], [28, 21, 18], [0, 25, -35],
  ];
  cloudCoords.forEach(([cx, cy, cz], i) => {
    const cloudRoot = new TransformNode(`cloud_${i}`, scene);
    cloudRoot.position.set(cx, cy, cz);

    [
      { x: 0, y: 0, z: 0, d: 4.2 },
      { x: 2.3, y: -0.3, z: 0.4, d: 3.1 },
      { x: -2.2, y: -0.4, z: -0.3, d: 3.0 },
    ].forEach((p, j) => {
      const puff = MeshBuilder.CreateSphere(`cp_${i}_${j}`, { diameter: p.d, segments: 8 }, scene);
      puff.position.set(p.x, p.y, p.z);
      puff.material = getMat('#ffffff', 0.45);
      puff.parent = cloudRoot;
    });
    clouds.push(cloudRoot);
  });

  let envTime = 0;
  scene.registerBeforeRender(() => {
    envTime += 0.04;
    waterJet.scaling.y = 0.85 + Math.sin(envTime * 2.2) * 0.25;
    waterJet.position.y = 3.05 + Math.sin(envTime * 2.2) * 0.1;

    for (let i = 0; i < clouds.length; i++) {
      clouds[i].position.x += 0.015;
      if (clouds[i].position.x > 48) clouds[i].position.x = -48;
    }
  });
// Função auxiliar (agora aceita altura separada com scaleY)
  const spawnNatureGlb = (file, x, z, scale = 1, rotY = 0, scaleY = scale) => {
    const root = new TransformNode(`nature_${file}_${x}_${z}`, scene);
    root.position.set(x, 0, z);
    loadGlbModel(scene, 'nature', file, {
      parent: root,
      scaling: 1,
      rotationY: rotY,
      shadowGenerator,
    }).then(() => {
      root.scaling.set(scale, scaleY, scale);
    });
  };

  // 1. BOSQUES DENSOS COM ÁRVORES VOLUMOSAS DO NATURE KIT
  const lushTrees = [
    'tree_pineRoundA.glb',
    'tree_pineRoundB.glb',
    'tree_pineRoundC.glb',
    'tree_fat.glb',
    'tree_oak.glb',
    'tree_detailed.glb',
  ];

  // Centros dos bosques ao redor dos 4 lados (sempre fora da rua, > 62)
  const groves = [
    // Norte
    [-50, -68], [-22, -70], [8, -68], [38, -70], [60, -64],
    // Leste
    [68, -36], [70, -4], [68, 28], [64, 56],
    // Sul
    [42, 68], [12, 70], [-20, 68], [-48, 70],
    // Oeste
    [-68, 44], [-70, 12], [-68, -20], [-66, -48],
  ];

  let gIdx = 0;
  groves.forEach(([gx, gz]) => {
    // Cada bosque tem 3 árvores de tamanhos diferentes bem próximas
    const offsets = [
      [0, 0, 5.2],
      [4.5, 3.2, 4.3],
      [-4.2, 2.8, 4.7],
    ];
    offsets.forEach(([ox, oz, sc]) => {
      const model = lushTrees[gIdx % lushTrees.length];
      spawnNatureGlb(model, gx + ox, gz + oz, sc, gIdx * 1.3);
      gIdx++;
    });

    // Arbusto grande na base do bosque para dar acabamento
    spawnNatureGlb('plant_bushLarge.glb', gx + 1.8, gz - 2.5, 3.2, gIdx * 0.7);
  });

  // 2. RELEVO CONTÍNUO LOW-POLY AO REDOR DO MUNDO (sem bolas e sem cones artificiais)
  const terrain = MeshBuilder.CreateGround(
    'outerTerrain',
    { width: 260, height: 260, subdivisions: 48, updatable: true },
    scene
  );

  const positions = terrain.getVerticesData('position');
  for (let i = 0; i < positions.length; i += 3) {
    const vx = positions[i];
    const vz = positions[i + 2];
    const distFromCenter = Math.max(Math.abs(vx), Math.abs(vz));

    if (distFromCenter <= 72) {
      // Abaixo do gramado da cidade para nunca interferir nas ruas nem nas árvores
      positions[i + 1] = -0.35;
    } else {
      const t = Math.min(1, (distFromCenter - 72) / 38);
      const smooth = t * t * (3 - 2 * t);

      // Relevo orgânico combinando ondas em ângulos diferentes (cria vales e picos)
      const noise =
        Math.sin(vx * 0.055) * Math.cos(vz * 0.055) * 0.5 +
        Math.sin(vx * 0.11 + 1.7) * Math.sin(vz * 0.09 - 0.8) * 0.35 +
        Math.cos((vx - vz) * 0.045) * 0.25;

      const normalized = Math.max(0, (noise + 1.0) / 2.0);
      positions[i + 1] = -0.35 + smooth * (3.5 + normalized * 28);
    }
  }

  terrain.updateVerticesData('position', positions);
  terrain.convertToFlatShadedMesh(); // Facetas low-poly nítidas

  // Pinta cada triângulo conforme a altura (grama -> floresta -> rocha -> neve)
  const flatPos = terrain.getVerticesData('position');
  const colors = [];
  for (let i = 0; i < flatPos.length; i += 9) {
    const avgY = (flatPos[i + 1] + flatPos[i + 4] + flatPos[i + 7]) / 3;
    let c;
    if (avgY < 4.5) {
      c = [0.38, 0.66, 0.24, 1]; // Grama natural na base
    } else if (avgY < 10.5) {
      c = [0.29, 0.52, 0.19, 1]; // Encosta verde-escura
    } else if (avgY < 19.5) {
      c = [0.43, 0.49, 0.56, 1]; // Rocha cinza-azulada
    } else {
      c = [0.93, 0.96, 0.98, 1]; // Neve nos picos mais altos
    }
    colors.push(...c, ...c, ...c);
  }
  terrain.setVerticesData('color', colors);

  const terrainMat = new StandardMaterial('outerTerrainMat', scene);
  terrainMat.diffuseColor = new Color3(1, 1, 1);
  terrainMat.specularColor = new Color3(0.04, 0.04, 0.04); // Fosco, sem brilho plástico
  terrain.material = terrainMat;

  // 2. PINHEIROS 3D (.glb) ENTRE A RUA EXTERNA E AS MONTANHAS
  const pineModels = ['tree_pineDefaultA.glb', 'tree_pineDefaultB.glb', 'tree_pineTallA.glb', 'tree_pineTallB.glb'];
  const pinesGlb = [
    [-45, -62, 3.2], [-38, -68, 3.8], [-10, -64, 3.0], [12, -66, 3.6], [40, -63, 3.4], [52, -70, 4.0],
    [63, -45, 3.5], [68, -22, 3.0], [64, 8, 3.8], [70, 32, 3.2], [62, 50, 3.6],
    [48, 64, 3.4], [22, 68, 3.8], [-6, 63, 3.1], [-34, 67, 3.6], [-52, 62, 3.3],
    [-64, 42, 3.8], [-68, 18, 3.2], [-63, -10, 3.5], [-69, -38, 3.0], [-60, -54, 3.7],
  ];

  pinesGlb.forEach(([tx, tz, sc], i) => {
    const model = pineModels[i % pineModels.length];
    spawnNatureGlb(model, tx, tz, sc, i * 0.8);
  });
  return { colliders, zones };
}