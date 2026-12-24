import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  afterDraw,
  createProceduralTextures,
  createStudioRenderer,
  isWebGLAvailable,
} from '../three/textures';
import { buildElevatorShaftAssembly } from '../three/elevatorModel';

export type ServiceSceneMode =
  | 'passenger-commercial'
  | 'shaft-steelwork'
  | 'modernization'
  | 'alignment-maintenance';

interface ServiceScene3DProps {
  mode: ServiceSceneMode;
}

const MODE_LABELS: Record<ServiceSceneMode, { title: string; note: string }> = {
  'passenger-commercial': {
    title: 'Multi-Floor Passenger Operation',
    note: 'Brushed stainless cabin, synchronized counterweight & landing door cycles.',
  },
  'shaft-steelwork': {
    title: 'Structural Cross-Section & Pit',
    note: 'Concrete hoistway walls, oil buffers, tie-ring beams & rail mounting brackets.',
  },
  modernization: {
    title: 'Before / After Core Modernization',
    note: 'Drag the reveal slider below to compare legacy vs. modernized finish & lighting.',
  },
  'alignment-maintenance': {
    title: 'Laser Plumb & Inspection Cutaway',
    note: 'Amber laser reference axes with highlighted sheave, rail, buffer & interlock pins.',
  },
};

export function ServiceScene3D({ mode }: ServiceScene3DProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [modernBlend, setModernBlend] = useState(0.85);
  const [webglOk, setWebglOk] = useState(true);

  const modeRef = useRef(mode);
  const blendRef = useRef(modernBlend);
  modeRef.current = mode;
  blendRef.current = modernBlend;

  useEffect(() => {
    if (!isWebGLAvailable()) {
      setWebglOk(false);
      return;
    }
    const container = mountRef.current;
    if (!container) return;

    let bundle: ReturnType<typeof createStudioRenderer> | null = null;
    try {
      const scene = new THREE.Scene();
      scene.background = new THREE.Color(0x19171e);
      scene.fog = new THREE.FogExp2(0x19171e, 0.03);

      bundle = createStudioRenderer(container, scene);
      const { renderer, isSoftwareGl, isMobile, maxAnisotropy } = bundle;
      const textures = createProceduralTextures(maxAnisotropy);

      const camera = new THREE.PerspectiveCamera(
        38,
        Math.max(1, container.clientWidth) / Math.max(1, container.clientHeight),
        0.1,
        100
      );

      scene.add(new THREE.HemisphereLight(0xb2c0d8, 0x262129, 0.78));
      const key = new THREE.DirectionalLight(0xffe6bf, 2.2);
      key.position.set(10, 16, 12);
      scene.add(key);
      const rim = new THREE.DirectionalLight(0x8fa4c6, 1.0);
      rim.position.set(-8, 10, -8);
      scene.add(rim);

      const grid = new THREE.GridHelper(24, 24, 0xf3bf4c, 0x35323d);
      grid.position.y = -1.55;
      (grid.material as THREE.Material).transparent = true;
      (grid.material as THREE.Material).opacity = 0.22;
      scene.add(grid);

      const shaft = buildElevatorShaftAssembly(
        {
          widthMm: 2100,
          depthMm: 2200,
          pitDepthMm: 1450,
          overheadMm: 3600,
          floors: 4,
          floorHeightMm: 3200,
        },
        textures,
        { simplified: isMobile, maxVisibleFloors: 4 }
      );
      shaft.root.position.y = -1.5;
      scene.add(shaft.root);

      if (!isSoftwareGl) renderer.compile(scene, camera);

      const handleResize = () => {
        if (!container) return;
        const w = Math.max(1, container.clientWidth);
        const h = Math.max(1, container.clientHeight);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h, false);
      };
      const ro = new ResizeObserver(handleResize);
      ro.observe(container);

      let inView = true;
      let pageVisible = !document.hidden;
      const io = new IntersectionObserver(
        (entries) => {
          inView = entries.some((e) => e.isIntersecting);
        },
        { threshold: 0.05 }
      );
      io.observe(container);
      const onVis = () => {
        pageVisible = !document.hidden;
      };
      document.addEventListener('visibilitychange', onVis);

      const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      let elapsed = 0;
      let lastNow = performance.now();
      let curCamX = 7.5;
      let curCamY = 4.6;
      let curCamZ = 12.2;
      let curLookY = 3.6;
      let frameId = 0;
      const timerIds: number[] = [];
      let disposed = false;
      const registerTimer = (id: number) => timerIds.push(id);

      const renderFrame = () => {
        const now = performance.now();
        const delta = Math.min(0.1, (now - lastNow) / 1000);
        lastNow = now;
        if (!prefersReduced) elapsed += delta;

        const m = modeRef.current;
        let tX = 7.2;
        let tY = 4.6;
        let tZ = 11.8;
        let tLY = 3.6;
        let cabP = 0.5 - 0.5 * Math.cos(elapsed * 0.55);
        let doorO = 0;
        let buildP = 1;
        let wireB = 0;
        let modB = 1;
        let insp = 0;

        if (m === 'passenger-commercial') {
          doorO = cabP > 0.9 ? (cabP - 0.9) / 0.1 : cabP < 0.1 ? (0.1 - cabP) / 0.1 : 0;
          tX = Math.sin(elapsed * 0.25) * 3.8 + 3.2;
          tY = 4.8;
          tZ = 11.4;
          tLY = 3.6;
        } else if (m === 'shaft-steelwork') {
          buildP = 0.58 + 0.16 * Math.sin(elapsed * 0.45);
          wireB = 0.26;
          cabP = 0.06;
          tX = 8.4;
          tY = 3.2;
          tZ = 11.6;
          tLY = 2.8;
        } else if (m === 'modernization') {
          cabP = 0.45;
          doorO = 0.85;
          modB = blendRef.current;
          tX = 1.4;
          tY = 4.3;
          tZ = 6.9;
          tLY = 4.1;
        } else {
          // alignment-maintenance
          cabP = 0.34;
          insp = 1.0;
          wireB = 0.18;
          tX = -6.8;
          tY = 5.4;
          tZ = 11.4;
          tLY = 3.8;
        }

        curCamX = THREE.MathUtils.damp(curCamX, tX, 3.2, delta);
        curCamY = THREE.MathUtils.damp(curCamY, tY, 3.2, delta);
        curCamZ = THREE.MathUtils.damp(curCamZ, tZ, 3.2, delta);
        curLookY = THREE.MathUtils.damp(curLookY, tLY, 3.2, delta);

        shaft.update({
          cabProgress: cabP,
          doorOpen: THREE.MathUtils.clamp(doorO, 0, 1),
          buildProgress: buildP,
          wireframeBlend: wireB,
          cutaway: true,
          modernizationBlend: modB,
          inspectionHighlight: insp,
          showBuildingSlabs: m !== 'shaft-steelwork',
          showPitFoundation: true,
        });

        camera.position.set(curCamX, curCamY, curCamZ);
        camera.lookAt(0, curLookY, 0);
        renderer.render(scene, camera);
      };

      renderFrame();

      const tick = () => {
        if (disposed) return;
        if (inView && pageVisible) renderFrame();
        if (isSoftwareGl) afterDraw(renderer, tick, registerTimer);
        else frameId = window.requestAnimationFrame(tick);
      };

      if (isSoftwareGl) afterDraw(renderer, tick, registerTimer);
      else frameId = window.requestAnimationFrame(tick);

      return () => {
        disposed = true;
        window.cancelAnimationFrame(frameId);
        timerIds.forEach((id) => window.clearTimeout(id));
        ro.disconnect();
        io.disconnect();
        document.removeEventListener('visibilitychange', onVis);
        shaft.dispose();
        textures.dispose();
        bundle?.dispose();
      };
    } catch {
      bundle?.dispose();
      setWebglOk(false);
      return;
    }
  }, []);

  if (!webglOk) return null;

  return (
    <div className="relative w-full h-full bg-[#19171E] flex flex-col">
      <div className="relative flex-1 min-h-[240px]">
        <div ref={mountRef} className="w-full h-full" />
        <div className="absolute top-3 left-3 bg-[#141217]/90 border border-white/15 px-3 py-1.5 rounded-[3px] max-w-[calc(100%-1.5rem)]">
          <p className="text-[11px] font-bold text-[#F3BF4C] leading-tight">
            {MODE_LABELS[mode].title}
          </p>
          <p className="text-[10px] text-white/70 mt-0.5 leading-snug">
            {MODE_LABELS[mode].note}
          </p>
        </div>
      </div>

      {mode === 'modernization' && (
        <div className="px-4 py-2.5 bg-[#1D1A22] border-t border-white/10 flex items-center gap-3 text-[11px] text-white">
          <span className="font-semibold text-white/60 shrink-0">Legacy</span>
          <input
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={modernBlend}
            onChange={(e) => setModernBlend(Number(e.target.value))}
            aria-label="Modernization before and after reveal slider"
            className="flex-1 elevonic-range cursor-pointer"
          />
          <span className="font-semibold text-[#F3BF4C] shrink-0">Modernized</span>
        </div>
      )}
    </div>
  );
}
