// src/app/cidade-do-ingles/engine/loadModel.js
import { SceneLoader } from '@babylonjs/core';
import '@babylonjs/loaders/glTF';

/**
 * Carrega um modelo .glb da pasta public/cidade-do-ingles/models/
 * Retorna null silenciosamente se o arquivo ainda não existir.
 */
export async function loadGlbModel(scene, folder, filename, {
  parent = null,
  scaling = 1,
  positionY = 0,
  rotationY = 0,
  shadowGenerator = null,
} = {}) {
  try {
    const result = await SceneLoader.ImportMeshAsync(
      '',
      `/cidade-do-ingles/models/${folder}/`,
      filename,
      scene
    );

    const rootMesh = result.meshes[0];
    if (!rootMesh) return null;

    if (parent) {
      rootMesh.parent = parent;
    }

    rootMesh.scaling.setAll(scaling);
    rootMesh.position.y = positionY;
    rootMesh.rotationQuaternion = null;
    rootMesh.rotation.y = rotationY;

    // Aplica sombras em todas as malhas filhas
    if (shadowGenerator) {
      result.meshes.forEach((m) => {
        if (m.getTotalVertices && m.getTotalVertices() > 0) {
          shadowGenerator.addShadowCaster(m);
          m.receiveShadows = true;
        }
      });
    }

    return {
      rootMesh,
      meshes: result.meshes,
      animationGroups: result.animationGroups || [],
    };
  } catch (err) {
    console.error(`Erro ao carregar modelo ${folder}/${filename}:`, err);
    return null;
  }
}