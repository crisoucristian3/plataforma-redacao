// src/app/cidade-do-ingles/engine/createCollectibles.js
import {
  MeshBuilder,
  StandardMaterial,
  Color3,
  TransformNode,
} from '@babylonjs/core';

const INITIAL_ITEMS = [
  { id: 'apple-1', type: 'apple', nameEn: 'Red Apple', namePt: 'Maçã Vermelha', emoji: '🍎', x: 20.5, z: -6.2, color: '#ef4444' },
  { id: 'apple-2', type: 'apple', nameEn: 'Red Apple', namePt: 'Maçã Vermelha', emoji: '🍎', x: 28.5, z: -5.8, color: '#ef4444' },
  { id: 'apple-3', type: 'apple', nameEn: 'Red Apple', namePt: 'Maçã Vermelha', emoji: '🍎', x: 31.2, z: -9.5, color: '#ef4444' },
  { id: 'book-1', type: 'book', nameEn: 'Blue Book', namePt: 'Livro Azul', emoji: '📘', x: -5.5, z: -21.5, color: '#3b82f6' },
  { id: 'flower-1', type: 'flower', nameEn: 'Yellow Flower', namePt: 'Flor Amarela', emoji: '🌼', x: -22.5, z: 14.5, color: '#facc15' },
];

export function createCollectibles(scene) {
  const items = [];

  INITIAL_ITEMS.forEach((cfg, idx) => {
    const root = new TransformNode(`item_${cfg.id}`, scene);
    root.position.set(cfg.x, 0.9, cfg.z);

    const mat = new StandardMaterial(`mat_${cfg.id}`, scene);
    mat.diffuseColor = Color3.FromHexString(cfg.color);
    mat.emissiveColor = Color3.FromHexString(cfg.color).scale(0.35);

    let mesh;
    if (cfg.type === 'apple') {
      mesh = MeshBuilder.CreateSphere(`mesh_${cfg.id}`, { diameter: 0.72, segments: 12 }, scene);
      const leaf = MeshBuilder.CreateBox(`leaf_${cfg.id}`, { width: 0.22, height: 0.14, depth: 0.1 }, scene);
      leaf.position.set(0.1, 0.42, 0);
      const leafMat = new StandardMaterial(`leafMat_${cfg.id}`, scene);
      leafMat.diffuseColor = Color3.FromHexString('#22c55e');
      leaf.material = leafMat;
      leaf.parent = root;
    } else if (cfg.type === 'book') {
      mesh = MeshBuilder.CreateBox(`mesh_${cfg.id}`, { width: 0.75, height: 0.9, depth: 0.22 }, scene);
    } else {
      mesh = MeshBuilder.CreateCylinder(`mesh_${cfg.id}`, { diameter: 0.75, height: 0.22, tessellation: 6 }, scene);
    }

    mesh.material = mat;
    mesh.parent = root;

    // Anel luminoso no chão para chamar atenção da criança
    const ring = MeshBuilder.CreateTorus(`ring_${cfg.id}`, { diameter: 1.25, thickness: 0.08, tessellation: 20 }, scene);
    ring.position.set(cfg.x, 0.14, cfg.z);
    const ringMat = new StandardMaterial(`ringMat_${cfg.id}`, scene);
    ringMat.diffuseColor = Color3.FromHexString('#fde047');
    ringMat.emissiveColor = Color3.FromHexString('#fde047').scale(0.6);
    ring.material = ringMat;

    items.push({
      ...cfg,
      root,
      ring,
      collected: false,
      phase: idx * 0.9,
    });
  });

  let time = 0;
  const update = (dt) => {
    time += dt * 3;
    for (let i = 0; i < items.length; i++) {
      const it = items[i];
      if (it.collected) continue;
      it.root.rotation.y += dt * 1.8;
      it.root.position.y = 0.95 + Math.sin(time + it.phase) * 0.18;
    }
  };

  const collectById = (id) => {
    const found = items.find((it) => it.id === id && !it.collected);
    if (!found) return null;
    found.collected = true;
    found.root.setEnabled(false);
    found.ring.setEnabled(false);
    return {
      id: found.id,
      type: found.type,
      nameEn: found.nameEn,
      namePt: found.namePt,
      emoji: found.emoji,
    };
  };

  return { items, update, collectById };
}