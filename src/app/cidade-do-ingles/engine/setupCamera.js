// src/app/cidade-do-ingles/engine/setupCamera.js
import { ArcRotateCamera, Scalar, Vector3 } from '@babylonjs/core';

export function setupCamera(scene, canvas, targetMesh) {
  const DEFAULT_ALPHA = -Math.PI / 2.6;
  const DEFAULT_BETA = Math.PI / 3.1;
  const DEFAULT_RADIUS = 24;

  // Ângulo isométrico clássico (diagonal frontal elevada)
  const camera = new ArcRotateCamera(
    'isometricCamera',
    DEFAULT_ALPHA,
    DEFAULT_BETA,
    DEFAULT_RADIUS,
    new Vector3(0, 1.2, 0),
    scene
  );

  camera.attachControl(canvas, true);

  // Limitações para manter a estética isométrica limpa
  camera.lowerRadiusLimit = 12;
  camera.upperRadiusLimit = 38;
  camera.lowerBetaLimit = Math.PI / 4.2;
  camera.upperBetaLimit = Math.PI / 2.3;

  // Desativa pan com botão direito para evitar perder o personagem
  camera.panningSensibility = 0;

  // Estado da câmara cinematográfica de diálogo
  const dialogueCam = {
    active: false,
    alpha: DEFAULT_ALPHA,
    beta: DEFAULT_BETA,
    radius: DEFAULT_RADIUS,
    target: new Vector3(0, 1.2, 0),
    savedAlpha: DEFAULT_ALPHA,
    savedBeta: DEFAULT_BETA,
    savedRadius: DEFAULT_RADIUS,
  };

  const focusDialogueCamera = (playerPos, npcPos) => {
    if (!dialogueCam.active) {
      dialogueCam.savedAlpha = camera.alpha;
      dialogueCam.savedBeta = camera.beta;
      dialogueCam.savedRadius = camera.radius;
    }

    // Libera os limites para a câmera poder chegar bem perto e descer o ângulo
    camera.lowerRadiusLimit = 4;
    camera.upperBetaLimit = 1.38;

    // Gira levemente de lado, desce a altura e aproxima bastante
    dialogueCam.alpha = camera.alpha + 0.35;
dialogueCam.beta = 1.22;
dialogueCam.radius = 7.8; // Um pouco mais aberto para caber os dois inteiros
dialogueCam.target = Vector3.Lerp(playerPos, npcPos, 0.55);
dialogueCam.target.y = 0.5; // Empurra os personagens para cima do card
dialogueCam.active = true;
  };

  const resetDialogueCamera = () => {
    dialogueCam.active = false;
    camera.lowerRadiusLimit = 12;
    camera.upperBetaLimit = Math.PI / 2.3;
  };

  const updateCamera = () => {
   if (dialogueCam.active) {
  camera.alpha = Scalar.Lerp(camera.alpha, dialogueCam.alpha, 0.35);
  camera.beta = Scalar.Lerp(camera.beta, dialogueCam.beta, 0.35);
  camera.radius = Scalar.Lerp(camera.radius, dialogueCam.radius, 0.35);
  camera.target = Vector3.Lerp(camera.target, dialogueCam.target, 0.35);
  return;
}
    if (targetMesh) {
      const desiredTarget = new Vector3(
        targetMesh.position.x,
        1.2,
        targetMesh.position.z
      );
      camera.target = Vector3.Lerp(camera.target, desiredTarget, 0.12);
    }

    // Regressa suavemente à distância normal após sair do diálogo
    if (camera.radius < 12) {
      camera.radius = Scalar.Lerp(camera.radius, dialogueCam.savedRadius, 0.08);
      camera.beta = Scalar.Lerp(camera.beta, dialogueCam.savedBeta, 0.08);
    }
  };

  const zoomIn = () => {
    if (dialogueCam.active) return;
    camera.radius = Math.max(camera.lowerRadiusLimit, camera.radius - 3);
  };

  const zoomOut = () => {
    if (dialogueCam.active) return;
    camera.radius = Math.min(camera.upperRadiusLimit, camera.radius + 3);
  };

  return {
    camera,
    updateCamera,
    zoomIn,
    zoomOut,
    focusDialogueCamera,
    resetDialogueCamera,
  };
}