import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import {
  ChevronDown,
  ChevronUp,
  Eye,
  Grid3x3,
  Hand,
  Lock,
  Pause,
  Play,
  RotateCcw,
  Ruler,
  Scissors,
} from 'lucide-react';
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
  const [viewMode, setViewMode] = useState<'solid' | 'wireframe'>('solid');
  const [cutaway, setCutaway] = useState(true);
  const [showDimensions, setShowDimensions] = useState(true);
  const [animateLift, setAnimateLift] = useState(true);
  const [dockOpen, setDockOpen] = useState(true);
  const [webglOk, setWebglOk] = useState(true);
  const [labels, setLabels] = useState<ProjectedLabel[]>([]);
  const [resetTick, setResetTick] = useState(0);
  const [isTouchViewport, setIsTouchViewport] = useState(false);
  const [touchOrbitActive, setTouchOrbitActive] = useState(false);

  // Refs for live scene updates without tearing down WebGL context
  const stateRef = useRef({
    dimensions,
    viewMode,
    cutaway,
    showDimensions,
    animateLift,
  });
  stateRef.current = { dimensions, viewMode, cutaway, showDimensions, animateLift };

  const rebuildFnRef = useRef<((dims: ShaftDimensions) => void) | null>(null);
  const resetCamFnRef = useRef<(() => void) | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const canvasElRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const check = () => {
      const coarse = window.matchMedia('(pointer: coarse)').matches;
      setIsTouchViewport(coarse || window.innerWidth < 1024);
    };
    check();
    window.addEventListener('resize', check, { passive: true });
    return () => window.removeEventListener('resize', check);
  }, []);

  useEffect(() => {
    const controls = controlsRef.current;
    const domEl = canvasElRef.current;
    if (!controls || !domEl) return;
    const allowOrbit = !isTouchViewport || touchOrbitActive;
    controls.enabled = allowOrbit;
    domEl.style.touchAction = allowOrbit ? 'none' : 'pan-y';
  }, [isTouchViewport, touchOrbitActive]);

  // Initialize Three.js Digital Twin once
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
      scene.background = new THREE.Color(0x16141a);
      scene.fog = new THREE.FogExp2(0x16141a, 0.022);

      bundle = createStudioRenderer(container, scene);
      const { renderer, isSoftwareGl, isMobile, maxAnisotropy } = bundle;
      const textures: ProceduralTextureSet = createProceduralTextures(maxAnisotropy);

      const camera = new THREE.PerspectiveCamera(
        38,
        Math.max(1, container.clientWidth) / Math.max(1, container.clientHeight),
        0.1,
        140
      );

      const controls = new OrbitControls(camera, renderer.domElement);
      controls.enableDamping = !isSoftwareGl;
      controls.dampingFactor = 0.06;
      controls.minDistance = 4;
      controls.maxDistance = 46;
      controls.maxPolarAngle = Math.PI * 0.56;
      controlsRef.current = controls;
      canvasElRef.current = renderer.domElement;

      const coarseInit =
        window.matchMedia('(pointer: coarse)').matches || window.innerWidth < 1024;
      controls.enabled = !coarseInit;
      renderer.domElement.style.touchAction = coarseInit ? 'pan-y' : 'none';

      // Studio lighting rig
      const hemi = new THREE.HemisphereLight(0xb8c6df, 0x262129, 0.8);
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

      const grid = new THREE.GridHelper(32, 32, 0xf3bf4c, 0x35323c);
      grid.position.y = -0.02;
      (grid.material as THREE.Material).transparent = true;
      (grid.material as THREE.Material).opacity = 0.24;
      scene.add(grid);

      let shaft: ElevatorShaftAssembly | null = null;
      let transitionActive = false;
      const _targetCam = new THREE.Vector3();
      const _targetLook = new THREE.Vector3();
      const _proj = new THREE.Vector3();
      const _mid = new THREE.Vector3();

      const frameCamera = (s: ElevatorShaftAssembly, immediate = false) => {
        const centerY = s.totalHeight * 0.42 - s.pitDepth * 0.25;
        const dist = Math.max(10.5, s.totalHeight * 0.92 + Math.max(s.width, s.depth) * 1.45);
        _targetCam.set(dist * 0.62, centerY + dist * 0.24, dist * 0.86);
        _targetLook.set(0, centerY, 0);
        if (immediate) {
          camera.position.copy(_targetCam);
          controls.target.copy(_targetLook);
          controls.update();
          transitionActive = false;
        } else {
          transitionActive = true;
        }
      };

      const buildOrRebuild = (dims: ShaftDimensions, immediateCam = false) => {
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
        if (immediateCam) {
          frameCamera(shaft, true);
        }
      };

      buildOrRebuild(stateRef.current.dimensions, true);
      if (!isSoftwareGl) renderer.compile(scene, camera);

      rebuildFnRef.current = (dims) => buildOrRebuild(dims, false);
      resetCamFnRef.current = () => {
        if (shaft) frameCamera(shaft, false);
      };

      controls.addEventListener('start', () => {
        transitionActive = false;
      });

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
      let wireBlend = 0;
      let liftTime = 0;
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
          visible: _proj.z > -1 && _proj.z < 1 && _proj.x >= -1.05 && _proj.x <= 1.05 && _proj.y >= -1.05 && _proj.y <= 1.05,
        };
      };

      const renderFrame = () => {
        const now = performance.now();
        const delta = Math.min(0.1, (now - lastNow) / 1000);
        lastNow = now;
        if (!shaft) return;

        const st = stateRef.current;
        const targetWire = st.viewMode === 'wireframe' ? 1 : 0;
        wireBlend = THREE.MathUtils.damp(wireBlend, targetWire, 8, delta);

        if (st.animateLift && !prefersReduced) {
          liftTime += delta * 0.42;
        }
        // Smooth dwell-cycle cab travel between bottom and top
        const wave = 0.5 - 0.5 * Math.cos(liftTime);
        const doorOpen = wave > 0.92 ? (wave - 0.92) / 0.08 : wave < 0.08 ? (0.08 - wave) / 0.08 : 0;

        shaft.update({
          cabProgress: wave,
          doorOpen: THREE.MathUtils.clamp(doorOpen, 0, 1),
          buildProgress: 1,
          wireframeBlend: wireBlend,
          cutaway: st.cutaway,
          modernizationBlend: 1,
          inspectionHighlight: st.viewMode === 'wireframe' ? 0.65 : 0,
          showBuildingSlabs: true,
          showPitFoundation: true,
        });

        if (transitionActive) {
          camera.position.x = THREE.MathUtils.damp(camera.position.x, _targetCam.x, 5, delta);
          camera.position.y = THREE.MathUtils.damp(camera.position.y, _targetCam.y, 5, delta);
          camera.position.z = THREE.MathUtils.damp(camera.position.z, _targetCam.z, 5, delta);
          controls.target.x = THREE.MathUtils.damp(controls.target.x, _targetLook.x, 5, delta);
          controls.target.y = THREE.MathUtils.damp(controls.target.y, _targetLook.y, 5, delta);
          controls.target.z = THREE.MathUtils.damp(controls.target.z, _targetLook.z, 5, delta);
          if (camera.position.distanceTo(_targetCam) < 0.08) {
            transitionActive = false;
          }
        }

        controls.update();
        renderer.render(scene, camera);

        // Throttle DOM dimension label updates to ~15fps to keep React lightweight
        if (st.showDimensions && now - lastLabelSync > 65) {
          lastLabelSync = now;
          const cw = container.clientWidth;
          const ch = container.clientHeight;
          const anchors = shaft.getDimensionAnchors();
          const yOff = shaft.root.position.y;
          const d = st.dimensions;
          const travelM = ((d.floors - 1) * (d.floorHeightMm / 1000)).toFixed(1);

          const makeLabel = (id: string, text: string, a: THREE.Vector3, b: THREE.Vector3): ProjectedLabel => {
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
        } else if (!st.showDimensions && lastLabelSync !== -1) {
          lastLabelSync = -1;
          setLabels([]);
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
        controls.dispose();
        controlsRef.current = null;
        canvasElRef.current = null;
        if (shaft) shaft.dispose();
        textures.dispose();
        bundle?.dispose();
        rebuildFnRef.current = null;
        resetCamFnRef.current = null;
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

  useEffect(() => {
    if (resetTick > 0) resetCamFnRef.current?.();
  }, [resetTick]);

  return (
    <div className="bg-[#16141A] border border-[#34303B] rounded-[4px] overflow-hidden flex flex-col">
      {/* Compact minimal header readout */}
      <div className="px-4 py-2.5 bg-[#1D1A22] border-b border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2 min-w-0">
          <span className="font-bold uppercase tracking-[0.09em] text-[#F3BF4C]">
            Live 3D Shaft Twin
          </span>
          <span aria-hidden="true" className="text-white/30">·</span>
          <span className="text-white/75 truncate">{configurationLabel}</span>
        </div>
        <span className="text-[11px] font-medium text-white/55 tabular-nums">
          Drag to orbit · Scroll / pinch to zoom
        </span>
      </div>

      {/* Unobstructed 3D Canvas Viewport */}
      <div className="relative h-[340px] sm:h-[400px] lg:h-[440px] w-full bg-[#16141A]">
        {webglOk ? (
          <div ref={mountRef} className="w-full h-full" />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center text-white/80">
            <p className="text-sm font-semibold text-[#F3BF4C]">3D Preview Unavailable</p>
            <p className="mt-1.5 text-xs text-white/60 max-w-xs">
              WebGL is disabled in this browser. All validated sizing figures remain active in the estimator panel.
            </p>
          </div>
        )}

        {/* Projected 3D dimensional annotations */}
        {webglOk && showDimensions && (
          <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
            {labels.map(
              (lbl) =>
                lbl.visible && (
                  <span
                    key={lbl.id}
                    style={{
                      transform: `translate3d(${Math.round(lbl.x)}px, ${Math.round(lbl.y)}px, 0) translate(-50%, -50%)`,
                    }}
                    className="absolute top-0 left-0 px-2 py-0.5 text-[10px] font-semibold tabular-nums whitespace-nowrap bg-[#141217]/90 text-[#F3BF4C] border border-[#F3BF4C]/40 rounded-[2px]"
                  >
                    {lbl.text}
                  </span>
                )
            )}
          </div>
        )}

        {/* Touch-device Scroll-Safe Orbit Toggle */}
        {webglOk && isTouchViewport && (
          <button
            type="button"
            aria-pressed={touchOrbitActive}
            onClick={() => setTouchOrbitActive((v) => !v)}
            className={`absolute top-3 right-3 z-10 min-h-[40px] px-3 inline-flex items-center gap-1.5 text-xs font-semibold rounded-[4px] border cursor-pointer btn-tactile ${
              touchOrbitActive
                ? 'bg-[#F3BF4C] text-[#1F1C22] border-[#F3BF4C]'
                : 'bg-[#141217]/90 text-white border-white/25'
            }`}
          >
            {touchOrbitActive ? (
              <>
                <Lock className="w-3.5 h-3.5" />
                Done Orbiting
              </>
            ) : (
              <>
                <Hand className="w-3.5 h-3.5 text-[#F3BF4C]" />
                Orbit 3D
              </>
            )}
          </button>
        )}

        {/* Collapsible Unified Bottom Control Dock (no backdrop-filter over WebGL!) */}
        {webglOk && (
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 max-w-[calc(100%-1rem)] flex flex-col items-center z-10">
            <button
              type="button"
              onClick={() => setDockOpen((p) => !p)}
              aria-expanded={dockOpen}
              className="mb-1 min-h-[36px] sm:min-h-[28px] px-3.5 text-[11px] font-semibold uppercase tracking-[0.06em] bg-[#1F1C22]/94 text-white/85 hover:text-[#F3BF4C] border border-white/15 rounded-[3px] inline-flex items-center gap-1.5 cursor-pointer"
            >
              {dockOpen ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
              {dockOpen ? 'Hide Controls' : 'Show Controls'}
            </button>

            {dockOpen && (
              <div className="flex items-center gap-1 p-1.5 bg-[#1F1C22]/96 border border-white/15 rounded-[4px] overflow-x-auto no-scrollbar max-w-full">
                <button
                  type="button"
                  onClick={() => setViewMode((m) => (m === 'solid' ? 'wireframe' : 'solid'))}
                  aria-pressed={viewMode === 'wireframe'}
                  className={`min-h-[42px] sm:min-h-[34px] px-3 inline-flex items-center gap-1.5 text-xs sm:text-[11px] font-semibold rounded-[3px] whitespace-nowrap cursor-pointer ${
                    viewMode === 'wireframe'
                      ? 'bg-[#F3BF4C] text-[#1F1C22]'
                      : 'text-white/80 hover:bg-white/10'
                  }`}
                >
                  {viewMode === 'wireframe' ? <Grid3x3 className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  {viewMode === 'wireframe' ? 'Wireframe' : 'Solid'}
                </button>

                <button
                  type="button"
                  onClick={() => setCutaway((c) => !c)}
                  aria-pressed={cutaway}
                  className={`min-h-[42px] sm:min-h-[34px] px-3 inline-flex items-center gap-1.5 text-xs sm:text-[11px] font-semibold rounded-[3px] whitespace-nowrap cursor-pointer ${
                    cutaway ? 'bg-[#6B587C] text-white' : 'text-white/80 hover:bg-white/10'
                  }`}
                >
                  <Scissors className="w-3.5 h-3.5" />
                  Cutaway
                </button>

                <button
                  type="button"
                  onClick={() => setShowDimensions((d) => !d)}
                  aria-pressed={showDimensions}
                  className={`min-h-[42px] sm:min-h-[34px] px-3 inline-flex items-center gap-1.5 text-xs sm:text-[11px] font-semibold rounded-[3px] whitespace-nowrap cursor-pointer ${
                    showDimensions ? 'bg-[#F3BF4C] text-[#1F1C22]' : 'text-white/80 hover:bg-white/10'
                  }`}
                >
                  <Ruler className="w-3.5 h-3.5" />
                  Dims
                </button>

                <button
                  type="button"
                  onClick={() => setAnimateLift((a) => !a)}
                  aria-pressed={animateLift}
                  className="min-h-[42px] sm:min-h-[34px] px-3 inline-flex items-center gap-1.5 text-xs sm:text-[11px] font-semibold text-white/80 hover:bg-white/10 rounded-[3px] whitespace-nowrap cursor-pointer"
                >
                  {animateLift ? <Pause className="w-3.5 h-3.5 text-[#F3BF4C]" /> : <Play className="w-3.5 h-3.5 text-[#F3BF4C]" />}
                  {animateLift ? 'Pause' : 'Run'}
                </button>

                <button
                  type="button"
                  onClick={() => setResetTick((t) => t + 1)}
                  aria-label="Reset 3D camera view"
                  className="min-h-[42px] sm:min-h-[34px] px-3 inline-flex items-center gap-1.5 text-xs sm:text-[11px] font-semibold text-white/80 hover:text-[#F3BF4C] hover:bg-white/10 rounded-[3px] whitespace-nowrap cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reset
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Clear engineering disclaimer */}
      <div className="px-4 py-2 bg-[#1D1A22] border-t border-white/10 text-[11px] text-white/55">
        Conceptual 3D geometry scaled to entered inputs (max 9 floors displayed proportionally). All dimensions remain subject to licensed structural verification.
      </div>
    </div>
  );
}
