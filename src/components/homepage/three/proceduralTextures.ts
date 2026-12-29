import * as THREE from 'three';

export interface ProceduralTextureSet {
  hullAlbedo: THREE.CanvasTexture;
  hullRoughness: THREE.CanvasTexture;
  hullEmissive: THREE.CanvasTexture;
  gridFloor: THREE.CanvasTexture;
  particleGlow: THREE.CanvasTexture;
  dispose: () => void;
}

export function createProceduralTextures(maxAnisotropy: number): ProceduralTextureSet {
  const aniso = Math.max(1, Math.min(maxAnisotropy, 8));

  // 1. Hull Albedo (Concentric radial sci-fi paneling in #17003a, #3c206a, #5c388f)
  const hullCanvas = document.createElement('canvas');
  hullCanvas.width = 1024;
  hullCanvas.height = 1024;
  const hCtx = hullCanvas.getContext('2d')!;
  hCtx.fillStyle = '#241047';
  hCtx.fillRect(0, 0, 1024, 1024);

  for (let y = 0; y < 1024; y += 64) {
    hCtx.fillStyle = y % 128 === 0 ? '#2e1657' : '#1d0b3b';
    hCtx.fillRect(0, y, 1024, 62);
    hCtx.fillStyle = '#12002b';
    hCtx.fillRect(0, y + 62, 1024, 2);
  }

  for (let x = 0; x < 1024; x += 128) {
    hCtx.fillStyle = '#12002b';
    hCtx.fillRect(x, 0, 2, 1024);
    hCtx.fillStyle = 'rgba(92, 56, 143, 0.35)';
    hCtx.fillRect(x + 4, 4, 120, 4);
  }

  // Subtle metallic micro-rivets and panel seams
  hCtx.fillStyle = 'rgba(203, 248, 56, 0.25)';
  for (let y = 32; y < 1024; y += 128) {
    for (let x = 20; x < 1024; x += 128) {
      hCtx.fillRect(x, y, 18, 3);
      hCtx.fillRect(x + 80, y + 64, 10, 3);
    }
  }

  const hullAlbedo = new THREE.CanvasTexture(hullCanvas);
  hullAlbedo.colorSpace = THREE.SRGBColorSpace;
  hullAlbedo.wrapS = THREE.RepeatWrapping;
  hullAlbedo.wrapT = THREE.RepeatWrapping;
  hullAlbedo.repeat.set(4, 2);
  hullAlbedo.anisotropy = aniso;

  // 2. Hull Roughness Map (linear)
  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = 512;
  roughCanvas.height = 512;
  const rCtx = roughCanvas.getContext('2d')!;
  rCtx.fillStyle = '#555555';
  rCtx.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 32) {
    rCtx.fillStyle = y % 64 === 0 ? '#383838' : '#727272';
    rCtx.fillRect(0, y, 512, 30);
    rCtx.fillStyle = '#a0a0a0';
    rCtx.fillRect(0, y + 30, 512, 2);
  }
  const hullRoughness = new THREE.CanvasTexture(roughCanvas);
  hullRoughness.wrapS = THREE.RepeatWrapping;
  hullRoughness.wrapT = THREE.RepeatWrapping;
  hullRoughness.repeat.set(4, 2);
  hullRoughness.anisotropy = aniso;

  // 3. Hull Emissive Circuit Seams (#cbf838 & #5c388f)
  const emCanvas = document.createElement('canvas');
  emCanvas.width = 512;
  emCanvas.height = 512;
  const eCtx = emCanvas.getContext('2d')!;
  eCtx.fillStyle = '#000000';
  eCtx.fillRect(0, 0, 512, 512);
  for (let y = 30; y < 512; y += 128) {
    eCtx.fillStyle = '#cbf838';
    eCtx.fillRect(24, y, 48, 2);
    eCtx.fillRect(260, y + 64, 72, 2);
    eCtx.fillStyle = '#5c388f';
    eCtx.fillRect(140, y + 32, 96, 2);
  }
  const hullEmissive = new THREE.CanvasTexture(emCanvas);
  hullEmissive.colorSpace = THREE.SRGBColorSpace;
  hullEmissive.wrapS = THREE.RepeatWrapping;
  hullEmissive.wrapT = THREE.RepeatWrapping;
  hullEmissive.repeat.set(4, 2);
  hullEmissive.anisotropy = aniso;

  // 4. Perspective Technora Grid Floor Texture
  const gridCanvas = document.createElement('canvas');
  gridCanvas.width = 512;
  gridCanvas.height = 512;
  const gCtx = gridCanvas.getContext('2d')!;
  gCtx.fillStyle = '#140033';
  gCtx.fillRect(0, 0, 512, 512);

  gCtx.strokeStyle = 'rgba(92, 56, 143, 0.55)';
  gCtx.lineWidth = 2;
  for (let i = 0; i <= 512; i += 64) {
    gCtx.beginPath();
    gCtx.moveTo(i, 0);
    gCtx.lineTo(i, 512);
    gCtx.stroke();

    gCtx.beginPath();
    gCtx.moveTo(0, i);
    gCtx.lineTo(512, i);
    gCtx.stroke();
  }

  gCtx.strokeStyle = 'rgba(203, 248, 56, 0.65)';
  gCtx.lineWidth = 3;
  gCtx.strokeRect(1.5, 1.5, 509, 509);

  // Pixel accent blocks at intersections (matching Technora poster motif)
  gCtx.fillStyle = '#cbf838';
  gCtx.fillRect(0, 0, 10, 10);
  gCtx.fillRect(252, 252, 8, 8);

  const gridFloor = new THREE.CanvasTexture(gridCanvas);
  gridFloor.colorSpace = THREE.SRGBColorSpace;
  gridFloor.wrapS = THREE.RepeatWrapping;
  gridFloor.wrapT = THREE.RepeatWrapping;
  gridFloor.repeat.set(14, 24);
  gridFloor.anisotropy = aniso;

  // 5. Soft Radial Particle Sprite
  const partCanvas = document.createElement('canvas');
  partCanvas.width = 128;
  partCanvas.height = 128;
  const pCtx = partCanvas.getContext('2d')!;
  const grad = pCtx.createRadialGradient(64, 64, 2, 64, 64, 62);
  grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
  grad.addColorStop(0.25, 'rgba(203, 248, 56, 0.9)');
  grad.addColorStop(0.6, 'rgba(92, 56, 143, 0.35)');
  grad.addColorStop(1, 'rgba(23, 0, 58, 0)');
  pCtx.fillStyle = grad;
  pCtx.fillRect(0, 0, 128, 128);
  const particleGlow = new THREE.CanvasTexture(partCanvas);
  particleGlow.colorSpace = THREE.SRGBColorSpace;

  return {
    hullAlbedo,
    hullRoughness,
    hullEmissive,
    gridFloor,
    particleGlow,
    dispose: () => {
      hullAlbedo.dispose();
      hullRoughness.dispose();
      hullEmissive.dispose();
      gridFloor.dispose();
      particleGlow.dispose();
    },
  };
}
