// src/app/cidade-do-ingles/engine/createScene.js
import {
  Engine,
  Scene,
  HemisphericLight,
  DirectionalLight,
  ShadowGenerator,
  Vector3,
  Color3,
  Color4,
  GlowLayer,
  Scalar,

} from '@babylonjs/core';
import { buildCity } from './buildCity';
import { createPlayer } from './createPlayer';
import { setupCamera } from './setupCamera';
import { createNpcs } from './createNpcs';
import { createCollectibles } from './createCollectibles';

export function initCidadeGame(canvas, { onPlayerUpdate }) {
  const engine = new Engine(canvas, true, {
    preserveDrawingBuffer: false,
    stencil: true,
    antialias: true,
  });

  const scene = new Scene(engine);
  scene.clearColor = new Color4(0.45, 0.78, 0.98, 1);

  // Luz ambiente quente (simula céu ensolarado + rebote verde da grama)
  const hemiLight = new HemisphericLight('hemiLight', new Vector3(0.2, 1, 0.1), scene);
  hemiLight.intensity = 0.72;
  hemiLight.diffuse = Color3.FromHexString('#fff7e6');
  hemiLight.groundColor = Color3.FromHexString('#86a873');

  // Sol dourado mais quente
  const sunLight = new DirectionalLight('sunLight', new Vector3(-0.55, -1, -0.45), scene);
  sunLight.position = new Vector3(40, 65, 35);
  sunLight.intensity = 1.15;
  sunLight.diffuse = Color3.FromHexString('#ffe8b6');
  sunLight.specular = Color3.FromHexString('#fff4d6');

  // Brilho suave para postes, jato da fonte e anéis das maçãs
  const glow = new GlowLayer('cityGlow', scene, { blurKernelSize: 32 });
  glow.intensity = 0.35;

  const shadowGenerator = new ShadowGenerator(1024, sunLight);
  shadowGenerator.useBlurExponentialShadowMap = true;
  shadowGenerator.blurKernel = 16;

  // Cidade, NPCs, Objetos Coletáveis e Jogador
  const { colliders, zones } = buildCity(scene, shadowGenerator);
  const npcs = createNpcs(scene, shadowGenerator, colliders);
  const collectibles = createCollectibles(scene);
  const player = createPlayer(scene, shadowGenerator);
  const {
  camera,
  updateCamera,
  zoomIn,
  zoomOut,
  focusDialogueCamera,
  resetDialogueCamera,
} = setupCamera(scene, canvas, player.root);

  const detectZone = (x, z) => {
    for (let i = 0; i < zones.length; i++) {
      const zItem = zones[i];
      const dx = x - zItem.x;
      const dz = z - zItem.z;
      if (Math.sqrt(dx * dx + dz * dz) <= zItem.radius) {
        return zItem;
      }
    }
    return { id: 'streets', name: 'English City', labelPt: 'Ruas da Cidade', color: '#64748b' };
  };

  // Encontra o NPC ou item coletável mais próximo dentro do raio de interação
  const findNearbyTarget = (px, pz) => {
    let closest = null;
    let minDist = Infinity;

    // 1. Verifica itens coletáveis (raio 2.8)
    for (let i = 0; i < collectibles.items.length; i++) {
      const it = collectibles.items[i];
      if (it.collected) continue;
      const dist = Math.hypot(px - it.x, pz - it.z);
      if (dist < 2.8 && dist < minDist) {
        minDist = dist;
        closest = { kind: 'item', data: it };
      }
    }

    // 2. Verifica NPCs (raio 3.8)
    for (let i = 0; i < npcs.npcInstances.length; i++) {
      const npc = npcs.npcInstances[i].data;
      const dist = Math.hypot(px - npc.position.x, pz - npc.position.z);
      if (dist < 3.8 && dist < minDist) {
        minDist = dist;
        closest = { kind: 'npc', data: npc };
      }
    }

    return closest;
  };

  let hudTimer = 0;

  scene.registerBeforeRender(() => {
    const dt = Math.min(engine.getDeltaTime() / 1000, 0.05);
    const pos = player.update(dt, camera, colliders);
    npcs.update(dt);
    collectibles.update(dt);
    updateCamera();

    hudTimer += dt;
    if (hudTimer >= 0.065 && onPlayerUpdate) {
      hudTimer = 0;
      onPlayerUpdate({
        x: pos.x,
        z: pos.z,
        zone: detectZone(pos.x, pos.z),
        nearbyTarget: findNearbyTarget(pos.x, pos.z),
      });
    }
  });

  engine.runRenderLoop(() => {
    scene.render();
  });

  const handleResize = () => engine.resize();
  window.addEventListener('resize', handleResize);

  const dispose = () => {
    window.removeEventListener('resize', handleResize);
    player.dispose();
    scene.dispose();
    engine.dispose();
  };

  return {
    dispose,
    zoomIn,
    zoomOut,
    zones,
    collectItem: collectibles.collectById,
    focusDialogueCamera: (npcData) => {
      if (!npcData) return;

      // Fallback seguro: posição do próprio jogador (nunca mais puxa para 0,0,0)
      let targetPos = player.root.position.clone();

      const npcList = Array.isArray(npcs) ? npcs : (npcs?.list || []);
      const foundNpc = npcList.find(
        (n) => n.id === npcData.id || n.data?.id === npcData.id || n.name === npcData.name
      );

      if (foundNpc?.root?.position) {
        targetPos = foundNpc.root.position.clone();
      } else if (Array.isArray(npcData.position)) {
        targetPos = new Vector3(Number(npcData.position[0]), 0, Number(npcData.position[2]));
      } else if (npcData.position && typeof npcData.position.x === 'number') {
        targetPos = new Vector3(npcData.position.x, 0, npcData.position.z);
      } else if (typeof npcData.x === 'number' && typeof npcData.z === 'number') {
        targetPos = new Vector3(npcData.x, 0, npcData.z);
      }

      focusDialogueCamera(player.root.position, targetPos);
    },
    resetDialogueCamera,
  };
}