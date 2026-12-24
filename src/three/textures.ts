import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

let cachedIsSoftwareGl: boolean | null = null;
let cachedWebGLSupported: boolean | null = null;

export function isWebGLAvailable(): boolean {
  if (cachedWebGLSupported !== null) return cachedWebGLSupported;
  if (typeof document === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    cachedWebGLSupported = Boolean(gl);
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
    return cachedWebGLSupported;
  } catch {
    cachedWebGLSupported = false;
    return false;
  }
}

export function detectSoftwareWebGL(): boolean {
  if (cachedIsSoftwareGl !== null) return cachedIsSoftwareGl;
  if (typeof document === 'undefined') return true;
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2');
    if (!gl) {
      cachedIsSoftwareGl = true;
      return true;
    }
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    cachedIsSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    return cachedIsSoftwareGl;
  } catch {
    cachedIsSoftwareGl = true;
    return true;
  }
}

export interface StudioRendererBundle {
  renderer: THREE.WebGLRenderer;
  envTexture: THREE.Texture;
  isSoftwareGl: boolean;
  isMobile: boolean;
  maxAnisotropy: number;
  dispose: () => void;
}

export function createStudioRenderer(
  container: HTMLElement,
  scene: THREE.Scene,
  opts?: { alpha?: boolean }
): StudioRendererBundle {
  const isSoftwareGl = detectSoftwareWebGL();
  const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;

  const renderer = new THREE.WebGLRenderer({
    antialias: !isSoftwareGl,
    alpha: opts?.alpha ?? false,
    powerPreference: 'high-performance',
  });

  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  const maxDpr = isMobile ? 1.25 : 2;
  renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, maxDpr));
  renderer.shadowMap.enabled = !isSoftwareGl;
  renderer.shadowMap.type = isMobile ? THREE.PCFShadowMap : THREE.PCFSoftShadowMap;

  const w = Math.max(1, container.clientWidth);
  const h = Math.max(1, container.clientHeight);
  renderer.setSize(w, h, false);
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  renderer.domElement.style.display = 'block';
  container.appendChild(renderer.domElement);

  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  const roomEnv = new RoomEnvironment();
  const envRT = pmremGenerator.fromScene(roomEnv, 0.04);
  scene.environment = envRT.texture;
  roomEnv.dispose();
  pmremGenerator.dispose();

  const maxAnisotropy = isSoftwareGl
    ? 1
    : Math.min(isMobile ? 4 : 8, renderer.capabilities.getMaxAnisotropy());

  const onContextLost = (e: Event) => {
    e.preventDefault();
  };
  renderer.domElement.addEventListener('webglcontextlost', onContextLost, false);

  return {
    renderer,
    envTexture: envRT.texture,
    isSoftwareGl,
    isMobile,
    maxAnisotropy,
    dispose: () => {
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost, false);
      envRT.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    },
  };
}

/**
 * Software-WebGL safe post-draw waiter so CPU rasterizers never starve the UI thread.
 */
export function afterDraw(
  renderer: THREE.WebGLRenderer,
  cb: () => void,
  registerTimer: (id: number) => void
) {
  const gl = renderer.getContext() as WebGL2RenderingContext;
  if (typeof gl.fenceSync !== 'function') {
    registerTimer(window.setTimeout(cb, 80));
    return;
  }
  const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
  gl.flush();
  const poll = () => {
    const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
    if (state === gl.UNSIGNALED) {
      registerTimer(window.setTimeout(poll, 5));
    } else {
      if (sync) gl.deleteSync(sync);
      registerTimer(window.setTimeout(cb, 80));
    }
  };
  registerTimer(window.setTimeout(poll, 5));
}

// Deterministic pseudo-random helper for repeatable procedural textures
function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface ProceduralTextureSet {
  concreteMap: THREE.CanvasTexture;
  concreteRoughness: THREE.CanvasTexture;
  steelMap: THREE.CanvasTexture;
  steelRoughness: THREE.CanvasTexture;
  floorGraniteMap: THREE.CanvasTexture;
  contactShadowMap: THREE.CanvasTexture;
  floorDisplayCanvas: HTMLCanvasElement;
  floorDisplayCtx: CanvasRenderingContext2D | null;
  floorDisplayTexture: THREE.CanvasTexture;
  updateFloorDisplay: (floorLabel: string, dir?: 'up' | 'down' | 'idle') => void;
  dispose: () => void;
}

export function createProceduralTextures(maxAnisotropy: number): ProceduralTextureSet {
  const disposable: THREE.Texture[] = [];

  // 1. Cast architectural concrete albedo + roughness with subtle formwork seams & tie holes
  const cSize = 512;
  const cCanvas = document.createElement('canvas');
  cCanvas.width = cSize;
  cCanvas.height = cSize;
  const cCtx = cCanvas.getContext('2d');

  const crCanvas = document.createElement('canvas');
  crCanvas.width = cSize;
  crCanvas.height = cSize;
  const crCtx = crCanvas.getContext('2d');

  const randC = mulberry32(1042);
  if (cCtx && crCtx) {
    cCtx.fillStyle = '#5a5a60';
    cCtx.fillRect(0, 0, cSize, cSize);
    crCtx.fillStyle = '#d4d4d4';
    crCtx.fillRect(0, 0, cSize, cSize);

    // Subtle tonal patches
    for (let i = 0; i < 650; i++) {
      const x = randC() * cSize;
      const y = randC() * cSize;
      const r = 6 + randC() * 28;
      const v = Math.floor(78 + randC() * 28);
      cCtx.fillStyle = `rgba(${v}, ${v}, ${v + 4}, 0.14)`;
      cCtx.beginPath();
      cCtx.arc(x, y, r, 0, Math.PI * 2);
      cCtx.fill();

      const rv = Math.floor(185 + randC() * 55);
      crCtx.fillStyle = `rgba(${rv}, ${rv}, ${rv}, 0.2)`;
      crCtx.fillRect(x, y, r * 0.8, r * 0.8);
    }

    // Fine aggregate speckle
    for (let i = 0; i < 2400; i++) {
      const x = randC() * cSize;
      const y = randC() * cSize;
      const tone = randC() > 0.5 ? 115 : 58;
      cCtx.fillStyle = `rgba(${tone},${tone},${tone + 2},0.16)`;
      cCtx.fillRect(x, y, 2, 2);
    }

    // Formwork horizontal and vertical panel seams
    cCtx.strokeStyle = 'rgba(32, 32, 36, 0.55)';
    cCtx.lineWidth = 2;
    for (let y = 0; y <= cSize; y += 128) {
      cCtx.beginPath();
      cCtx.moveTo(0, y);
      cCtx.lineTo(cSize, y);
      cCtx.stroke();
    }
    for (let x = 0; x <= cSize; x += 256) {
      cCtx.beginPath();
      cCtx.moveTo(x, 0);
      cCtx.lineTo(x, cSize);
      cCtx.stroke();
    }

    // Formwork tie-rod holes
    const tieCoords = [
      [48, 64], [208, 64], [304, 64], [464, 64],
      [48, 192], [208, 192], [304, 192], [464, 192],
      [48, 320], [208, 320], [304, 320], [464, 320],
      [48, 448], [208, 448], [304, 448], [464, 448],
    ];
    tieCoords.forEach(([x, y]) => {
      cCtx.fillStyle = 'rgba(28, 28, 32, 0.7)';
      cCtx.beginPath();
      cCtx.arc(x, y, 4.5, 0, Math.PI * 2);
      cCtx.fill();
      cCtx.strokeStyle = 'rgba(135, 135, 142, 0.25)';
      cCtx.lineWidth = 1;
      cCtx.stroke();
    });
  }

  const concreteMap = new THREE.CanvasTexture(cCanvas);
  concreteMap.colorSpace = THREE.SRGBColorSpace;
  concreteMap.wrapS = concreteMap.wrapT = THREE.RepeatWrapping;
  concreteMap.repeat.set(1.5, 3);
  concreteMap.anisotropy = maxAnisotropy;
  disposable.push(concreteMap);

  const concreteRoughness = new THREE.CanvasTexture(crCanvas);
  concreteRoughness.wrapS = concreteRoughness.wrapT = THREE.RepeatWrapping;
  concreteRoughness.repeat.set(1.5, 3);
  concreteRoughness.anisotropy = maxAnisotropy;
  disposable.push(concreteRoughness);

  // 2. Brushed stainless steel albedo + roughness
  const sSize = 512;
  const sCanvas = document.createElement('canvas');
  sCanvas.width = sSize;
  sCanvas.height = sSize;
  const sCtx = sCanvas.getContext('2d');

  const srCanvas = document.createElement('canvas');
  srCanvas.width = sSize;
  srCanvas.height = sSize;
  const srCtx = srCanvas.getContext('2d');

  const randS = mulberry32(8821);
  if (sCtx && srCtx) {
    sCtx.fillStyle = '#c9cdd3';
    sCtx.fillRect(0, 0, sSize, sSize);
    srCtx.fillStyle = '#4f4f4f';
    srCtx.fillRect(0, 0, sSize, sSize);

    for (let y = 0; y < sSize; y++) {
      const alpha = 0.04 + randS() * 0.1;
      const shade = randS() > 0.45 ? 232 : 164;
      sCtx.fillStyle = `rgba(${shade}, ${shade + 2}, ${shade + 5}, ${alpha})`;
      sCtx.fillRect(0, y, sSize, 1);

      const rs = Math.floor(60 + randS() * 48);
      srCtx.fillStyle = `rgba(${rs}, ${rs}, ${rs}, 0.65)`;
      srCtx.fillRect(0, y, sSize, 1);
    }

    // Subtle hairline sheen band
    const grad = sCtx.createLinearGradient(0, 0, sSize, sSize);
    grad.addColorStop(0, 'rgba(255,255,255,0.06)');
    grad.addColorStop(0.5, 'rgba(255,255,255,0.0)');
    grad.addColorStop(1, 'rgba(40,42,48,0.08)');
    sCtx.fillStyle = grad;
    sCtx.fillRect(0, 0, sSize, sSize);
  }

  const steelMap = new THREE.CanvasTexture(sCanvas);
  steelMap.colorSpace = THREE.SRGBColorSpace;
  steelMap.wrapS = steelMap.wrapT = THREE.RepeatWrapping;
  steelMap.anisotropy = maxAnisotropy;
  disposable.push(steelMap);

  const steelRoughness = new THREE.CanvasTexture(srCanvas);
  steelRoughness.wrapS = steelRoughness.wrapT = THREE.RepeatWrapping;
  steelRoughness.anisotropy = maxAnisotropy;
  disposable.push(steelRoughness);

  // 3. Dark honed granite cab floor
  const fSize = 256;
  const fCanvas = document.createElement('canvas');
  fCanvas.width = fSize;
  fCanvas.height = fSize;
  const fCtx = fCanvas.getContext('2d');
  const randF = mulberry32(4291);
  if (fCtx) {
    fCtx.fillStyle = '#222226';
    fCtx.fillRect(0, 0, fSize, fSize);
    for (let i = 0; i < 1600; i++) {
      const v = Math.floor(28 + randF() * 46);
      fCtx.fillStyle = `rgba(${v},${v},${v + 3},0.35)`;
      fCtx.fillRect(randF() * fSize, randF() * fSize, 2 + randF() * 2, 2);
    }
    fCtx.strokeStyle = 'rgba(12,12,15,0.5)';
    fCtx.lineWidth = 2;
    fCtx.strokeRect(4, 4, fSize - 8, fSize - 8);
  }
  const floorGraniteMap = new THREE.CanvasTexture(fCanvas);
  floorGraniteMap.colorSpace = THREE.SRGBColorSpace;
  floorGraniteMap.anisotropy = maxAnisotropy;
  disposable.push(floorGraniteMap);

  // 4. Soft radial contact shadow plane
  const shSize = 256;
  const shCanvas = document.createElement('canvas');
  shCanvas.width = shSize;
  shCanvas.height = shSize;
  const shCtx = shCanvas.getContext('2d');
  if (shCtx) {
    const g = shCtx.createRadialGradient(shSize / 2, shSize / 2, 16, shSize / 2, shSize / 2, shSize / 2);
    g.addColorStop(0, 'rgba(0,0,0,0.62)');
    g.addColorStop(0.55, 'rgba(0,0,0,0.22)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    shCtx.fillStyle = g;
    shCtx.fillRect(0, 0, shSize, shSize);
  }
  const contactShadowMap = new THREE.CanvasTexture(shCanvas);
  disposable.push(contactShadowMap);

  // 5. Dynamic elevator floor-position display (amber LED matrix)
  const floorDisplayCanvas = document.createElement('canvas');
  floorDisplayCanvas.width = 256;
  floorDisplayCanvas.height = 128;
  const floorDisplayCtx = floorDisplayCanvas.getContext('2d');
  const floorDisplayTexture = new THREE.CanvasTexture(floorDisplayCanvas);
  floorDisplayTexture.colorSpace = THREE.SRGBColorSpace;
  floorDisplayTexture.anisotropy = maxAnisotropy;
  disposable.push(floorDisplayTexture);

  let lastLabel = '';
  let lastDir = '';
  const updateFloorDisplay = (floorLabel: string, dir: 'up' | 'down' | 'idle' = 'idle') => {
    if (!floorDisplayCtx) return;
    if (floorLabel === lastLabel && dir === lastDir) return;
    lastLabel = floorLabel;
    lastDir = dir;

    const ctx = floorDisplayCtx;
    ctx.fillStyle = '#0e0d11';
    ctx.fillRect(0, 0, 256, 128);

    // Subtle bezel line
    ctx.strokeStyle = 'rgba(243, 191, 76, 0.35)';
    ctx.lineWidth = 4;
    ctx.strokeRect(4, 4, 248, 120);

    // Direction arrow
    ctx.fillStyle = dir === 'idle' ? 'rgba(243,191,76,0.28)' : '#F3BF4C';
    ctx.beginPath();
    if (dir === 'down') {
      ctx.moveTo(42, 46);
      ctx.lineTo(74, 46);
      ctx.lineTo(58, 82);
    } else {
      ctx.moveTo(58, 44);
      ctx.lineTo(74, 80);
      ctx.lineTo(42, 80);
    }
    ctx.closePath();
    ctx.fill();

    // Floor digits
    ctx.fillStyle = '#F3BF4C';
    ctx.font = '700 68px Montserrat, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(floorLabel, 162, 66);

    floorDisplayTexture.needsUpdate = true;
  };
  updateFloorDisplay('01', 'up');

  return {
    concreteMap,
    concreteRoughness,
    steelMap,
    steelRoughness,
    floorGraniteMap,
    contactShadowMap,
    floorDisplayCanvas,
    floorDisplayCtx,
    floorDisplayTexture,
    updateFloorDisplay,
    dispose: () => {
      disposable.forEach((t) => t.dispose());
    },
  };
}

/**
 * Dispose all geometries and materials attached to a Three.js object subtree.
 */
export function disposeObjectTree(root: THREE.Object3D) {
  const geometries = new Set<THREE.BufferGeometry>();
  const materials = new Set<THREE.Material>();

  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.geometry) geometries.add(mesh.geometry);
    if (mesh.material) {
      if (Array.isArray(mesh.material)) {
        mesh.material.forEach((m) => materials.add(m));
      } else {
        materials.add(mesh.material);
      }
    }
  });

  geometries.forEach((g) => g.dispose());
  materials.forEach((m) => m.dispose());
}
