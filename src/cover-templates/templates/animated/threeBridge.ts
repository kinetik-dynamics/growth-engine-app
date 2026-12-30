import * as THREE from 'three';

/**
 * Shared, resource-managed Three.js offscreen WebGLRenderer pool.
 * Ensures 3D animated templates (#154 The Missing Piece, #164 Typographic Dominoes,
 * #167 Filling the Percentage) render deterministically at any timestamp `t`,
 * blit cleanly onto our unified 2D export/preview canvas, and NEVER exhaust
 * WebGL contexts across the 175-template library.
 */
let sharedRenderer: THREE.WebGLRenderer | null = null;
let lastW = 0;
let lastH = 0;

function getSharedWebGLRenderer(width: number, height: number): THREE.WebGLRenderer | null {
  if (typeof document === 'undefined') return null;
  try {
    if (!sharedRenderer) {
      const glCanvas = document.createElement('canvas');
      sharedRenderer = new THREE.WebGLRenderer({
        canvas: glCanvas,
        alpha: true,
        antialias: true,
        preserveDrawingBuffer: true,
        powerPreference: 'high-performance',
      });
      sharedRenderer.shadowMap.enabled = true;
      sharedRenderer.shadowMap.type = THREE.PCFSoftShadowMap;
      sharedRenderer.toneMapping = THREE.ACESFilmicToneMapping;
      sharedRenderer.toneMappingExposure = 1.12;
    }
    if (lastW !== width || lastH !== height) {
      sharedRenderer.setSize(width, height, false);
      sharedRenderer.setPixelRatio(1);
      lastW = width;
      lastH = height;
    }
    return sharedRenderer;
  } catch {
    return null;
  }
}

export function disposeSharedWebGLRenderer(): void {
  if (sharedRenderer) {
    sharedRenderer.dispose();
    sharedRenderer = null;
    lastW = 0;
    lastH = 0;
  }
}

/**
 * Renders a deterministic Three.js scene function into the target 2D canvas
 * at exact pixel resolution. Automatically falls back gracefully (returns false)
 * if WebGL is unavailable in an environment.
 */
export function renderThreeToCanvas2D(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  drawScene: (renderer: THREE.WebGLRenderer, width: number, height: number) => void
): boolean {
  const renderer = getSharedWebGLRenderer(width, height);
  if (!renderer) return false;
  try {
    drawScene(renderer, width, height);
    ctx.drawImage(renderer.domElement, 0, 0, width, height);
    return true;
  } catch {
    return false;
  }
}

/** Helper to cleanly dispose all geometries & materials of a transient Three.js scene */
export function disposeThreeScene(scene: THREE.Scene): void {
  scene.traverse(obj => {
    const mesh = obj as THREE.Mesh;
    if (mesh.geometry) {
      mesh.geometry.dispose();
    }
    if (mesh.material) {
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      for (const m of mats) {
        m.dispose();
      }
    }
  });
}
