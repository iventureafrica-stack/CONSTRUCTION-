import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  afterDraw,
  createProceduralTextures,
  createStudioRenderer,
  isWebGLAvailable,
  ProceduralTextureSet,
} from '../three/textures';
import {
  buildElevatorShaftAssembly,
  ElevatorShaftAssembly,
  ShaftDimensions,
} from '../three/elevatorModel';

interface ShaftTwin3DProps {
  dimensions: ShaftDimensions;
  configurationLabel: string;
}

interface ProjectedLabel {
  id: string;
  text: string;
  x: number;
  y: number;
  visible: boolean;
}

export function ShaftTwin3D({ dimensions, configurationLabel }: ShaftTwin3DProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [webglOk, setWebglOk] = useState(true);
  const [labels, setLabels] = useState<ProjectedLabel[]>([]);

  const dimensionsRef = useRef(dimensions);
  dimensionsRef.current = dimensions;

  const rebuildFnRef = useRef<((dims: ShaftDimensions) => void) | null>(null);

  // Initialize Three.js Digital Twin once — fully automatic orbit & lift motion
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
      scene.background = new THREE.Color(0x111528);
      scene.fog = new THREE.FogExp2(0x111528, 0.022);

      bundle = createStudioRenderer(container, scene);
      const { renderer, isSoftwareGl, isMobile, maxAnisotropy } = bundle;
      const textures: ProceduralTextureSet = createProceduralTextures(maxAnisotropy);

      // Keep vertical page scrolling completely unobstructed on touch devices
      renderer.domElement.style.touchAction = 'pan-y';

      const camera = new THREE.PerspectiveCamera(
        38,
        Math.max(1, container.clientWidth) / Math.max(1, container.clientHeight),
        0.1,
        140
      );

      // Studio lighting rig
      const hemi = new THREE.HemisphereLight(0xb8c6df, 0x1d223f, 0.8);
      scene.add(hemi);

      const key = new THREE.DirectionalLight(0xffe7c2, 2.2);
      key.position.set(12, 20, 14);
      key.castShadow = !isSoftwareGl;
      if (!isSoftwareGl) {
        const sSize = isMobile ? 512 : 1024;
        key.shadow.mapSize.set(sSize, sSize);
        key.shadow.camera.near = 2;
        key.shadow.camera.far = 55;
        key.shadow.camera.left = -12;
        key.shadow.camera.right = 12;
        key.shadow.camera.top = 24;
        key.shadow.camera.bottom = -8;
        key.shadow.bias = -0.0005;
      }
      scene.add(key);

      const rim = new THREE.DirectionalLight(0x8fa4c6, 1.05);
      rim.position.set(-10, 12, -10);
      scene.add(rim);

      const grid = new THREE.GridHelper(32, 32, 0xe4b329, 0x283052);
      grid.position.y = -0.02;
      (grid.material as THREE.Material).transparent = true;
      (grid.material as THREE.Material).opacity = 0.24;
      scene.add(grid);

      let shaft: ElevatorShaftAssembly | null = null;
      const _proj = new THREE.Vector3();
      const _mid = new THREE.Vector3();
      let orbitRadius = 14;
      let centerY = 5;

      const updateFramingTargets = (s: ElevatorShaftAssembly) => {
        centerY = s.totalHeight * 0.42 - s.pitDepth * 0.25;
        orbitRadius = Math.max(
          11,
          s.totalHeight * 0.92 + Math.max(s.width, s.depth) * 1.45
        );
      };

      const buildOrRebuild = (dims: ShaftDimensions) => {
        if (shaft) {
          scene.remove(shaft.root);
          shaft.dispose();
        }
        shaft = buildElevatorShaftAssembly(dims, textures, {
          simplified: isMobile,
          maxVisibleFloors: isMobile ? 7 : 9,
        });
        shaft.root.position.y = shaft.pitDepth;
        scene.add(shaft.root);
        grid.position.y = -0.02;
        updateFramingTargets(shaft);
      };

      buildOrRebuild(dimensionsRef.current);
      if (!isSoftwareGl) renderer.compile(scene, camera);

      rebuildFnRef.current = (dims) => buildOrRebuild(dims);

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
      let liftTime = 0;
      let orbitTime = 0;
      let curRadius = orbitRadius;
      let curCenterY = centerY;
      let lastNow = performance.now();
      let lastLabelSync = 0;
      let frameId = 0;
      const timerIds: number[] = [];
      let disposed = false;
      const registerTimer = (id: number) => timerIds.push(id);

      const projectPoint = (worldPt: THREE.Vector3, w: number, h: number) => {
        _proj.copy(worldPt).project(camera);
        return {
          x: (_proj.x * 0.5 + 0.5) * w,
          y: (-_proj.y * 0.5 + 0.5) * h,
          visible:
            _proj.z > -1 &&
            _proj.z < 1 &&
            _proj.x >= -1.05 &&
            _proj.x <= 1.05 &&
            _proj.y >= -1.05 &&
            _proj.y <= 1.05,
        };
      };

      const renderFrame = () => {
        const now = performance.now();
        const delta = Math.min(0.1, (now - lastNow) / 1000);
        lastNow = now;
        if (!shaft) return;

        if (!prefersReduced) {
          liftTime += delta * 0.42;
          orbitTime += delta * 0.22;
        }

        // Smooth dwell-cycle cab travel between bottom and top
        const wave = 0.5 - 0.5 * Math.cos(liftTime);
        const doorOpen =
          wave > 0.92 ? (wave - 0.92) / 0.08 : wave < 0.08 ? (0.08 - wave) / 0.08 : 0;

        shaft.update({
          cabProgress: wave,
          doorOpen: THREE.MathUtils.clamp(doorOpen, 0, 1),
          buildProgress: 1,
          wireframeBlend: 0,
          cutaway: true,
          modernizationBlend: 1,
          inspectionHighlight: 0,
          showBuildingSlabs: true,
          showPitFoundation: true,
        });

        // Smooth automatic camera arc keeping the cutaway front open toward the viewer
        curRadius = THREE.MathUtils.damp(curRadius, orbitRadius, 4, delta);
        curCenterY = THREE.MathUtils.damp(curCenterY, centerY, 4, delta);
        const angle = 0.58 + Math.sin(orbitTime) * 0.48;
        const elev = 0.22 + Math.sin(orbitTime * 0.65) * 0.05;
        camera.position.set(
          Math.sin(angle) * curRadius,
          curCenterY + curRadius * elev,
          Math.cos(angle) * curRadius
        );
        camera.lookAt(0, curCenterY, 0);

        renderer.render(scene, camera);

        // Throttle DOM dimension label updates to ~15fps to keep React lightweight
        if (now - lastLabelSync > 65) {
          lastLabelSync = now;
          const cw = container.clientWidth;
          const ch = container.clientHeight;
          const anchors = shaft.getDimensionAnchors();
          const yOff = shaft.root.position.y;
          const d = dimensionsRef.current;
          const travelM = ((d.floors - 1) * (d.floorHeightMm / 1000)).toFixed(1);

          const makeLabel = (
            id: string,
            text: string,
            a: THREE.Vector3,
            b: THREE.Vector3
          ): ProjectedLabel => {
            _mid.copy(a).add(b).multiplyScalar(0.5);
            _mid.y += yOff;
            const p = projectPoint(_mid, cw, ch);
            return { id, text, x: p.x, y: p.y, visible: p.visible };
          };

          setLabels([
            makeLabel('w', `W ${d.widthMm.toLocaleString()} mm`, anchors.widthStart, anchors.widthEnd),
            makeLabel('d', `D ${d.depthMm.toLocaleString()} mm`, anchors.depthStart, anchors.depthEnd),
            makeLabel('pit', `Pit ${d.pitDepthMm.toLocaleString()} mm`, anchors.pitTop, anchors.pitBottom),
            makeLabel('oh', `OH ${d.overheadMm.toLocaleString()} mm`, anchors.overheadBottom, anchors.overheadTop),
            makeLabel('tr', `Travel ~${travelM} m (${d.floors} stops)`, anchors.travelBottom, anchors.travelTop),
          ]);
        }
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
        if (shaft) shaft.dispose();
        textures.dispose();
        bundle?.dispose();
        rebuildFnRef.current = null;
      };
    } catch {
      bundle?.dispose();
      setWebglOk(false);
      return;
    }
  }, []);

  // Live rebuild whenever user updates estimator dimensions
  useEffect(() => {
    rebuildFnRef.current?.(dimensions);
  }, [
    dimensions.widthMm,
    dimensions.depthMm,
    dimensions.pitDepthMm,
    dimensions.overheadMm,
    dimensions.floors,
    dimensions.floorHeightMm,
  ]);

  return (
    <div className="bg-[#111528] border border-[#2E3459] rounded-[4px] overflow-hidden flex flex-col">
      {/* Compact minimal header readout */}
      <div className="px-4 py-2.5 bg-[#1B1F38] border-b border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2 min-w-0">
          <span className="font-bold uppercase tracking-[0.09em] text-[#E4B329]">
            Live 3D Shaft Twin
          </span>
          <span aria-hidden="true" className="text-white/30">·</span>
          <span className="text-white/75 truncate">{configurationLabel}</span>
        </div>
      </div>

      {/* Unobstructed automatic 3D Canvas Viewport */}
      <div className="relative h-[340px] sm:h-[400px] lg:h-[440px] w-full bg-[#111528]">
        {webglOk ? (
          <div ref={mountRef} className="w-full h-full" />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center text-white/80">
            <p className="text-sm font-semibold text-[#E4B329]">3D Preview Unavailable</p>
            <p className="mt-1.5 text-xs text-white/60 max-w-xs">
              WebGL is disabled in this browser. All validated sizing figures remain active in the estimator panel.
            </p>
          </div>
        )}

        {/* Projected 3D dimensional annotations */}
        {webglOk && (
          <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
            {labels.map(
              (lbl) =>
                lbl.visible && (
                  <span
                    key={lbl.id}
                    style={{
                      transform: `translate3d(${Math.round(lbl.x)}px, ${Math.round(lbl.y)}px, 0) translate(-50%, -50%)`,
                    }}
                    className="absolute top-0 left-0 px-2 py-0.5 text-[10px] font-semibold tabular-nums whitespace-nowrap bg-[#0E1122]/90 text-[#E4B329] border border-[#E4B329]/40 rounded-[2px]"
                  >
                    {lbl.text}
                  </span>
                )
            )}
          </div>
        )}
      </div>

      {/* Clear engineering disclaimer */}
      <div className="px-4 py-2 bg-[#1B1F38] border-t border-white/10 text-[11px] text-white/55">
        Conceptual 3D geometry scaled to entered inputs (max 9 floors displayed proportionally). All dimensions remain subject to licensed structural verification.
      </div>
    </div>
  );
}
