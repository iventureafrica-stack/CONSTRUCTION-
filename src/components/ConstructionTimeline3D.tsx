import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  afterDraw,
  createProceduralTextures,
  createStudioRenderer,
  isWebGLAvailable,
} from '../three/textures';
import { buildElevatorShaftAssembly } from '../three/elevatorModel';

const STAGES = [
  {
    step: '01',
    title: 'Site Assessment & Measurements',
    desc: 'Optical shaft checks, pit slab survey, and structural anchor mapping.',
    build: 0.14,
    wire: 0.85,
    cab: 0,
    door: 0,
    insp: 0.8,
  },
  {
    step: '02',
    title: 'Civil Shaft Construction',
    desc: 'Concrete hoistway erection, floor openings, tie beams, and waterproofing.',
    build: 0.56,
    wire: 0.25,
    cab: 0,
    door: 0,
    insp: 0.3,
  },
  {
    step: '03',
    title: 'Mechanical & Electrical Installation',
    desc: 'Guide rails, counterweight frame, hoist ropes, traction drive, and car sling.',
    build: 0.88,
    wire: 0.08,
    cab: 0.28,
    door: 0,
    insp: 0.6,
  },
  {
    step: '04',
    title: 'Testing & Commissioning',
    desc: 'Rail alignment verification, load checks, interlock cycling, and ride tuning.',
    build: 1.0,
    wire: 0.0,
    cab: 0.62,
    door: 0.65,
    insp: 0.95,
  },
  {
    step: '05',
    title: 'Final Handover',
    desc: 'Completed architectural core with documentation and preventive service schedule.',
    build: 1.0,
    wire: 0.0,
    cab: 0.45,
    door: 1.0,
    insp: 0.0,
  },
];

export function ConstructionTimeline3D() {
  const [activeIdx, setActiveIdx] = useState(0);
  const [webglOk, setWebglOk] = useState(true);
  const mountRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef(0);
  stageRef.current = activeIdx;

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
      scene.background = new THREE.Color(0x151a30);
      bundle = createStudioRenderer(container, scene);
      const { renderer, isSoftwareGl, isMobile, maxAnisotropy } = bundle;
      const textures = createProceduralTextures(maxAnisotropy);

      const camera = new THREE.PerspectiveCamera(
        38,
        Math.max(1, container.clientWidth) / Math.max(1, container.clientHeight),
        0.1,
        100
      );

      scene.add(new THREE.HemisphereLight(0xb2c0d8, 0x1d223f, 0.8));
      const key = new THREE.DirectionalLight(0xffe6bf, 2.1);
      key.position.set(10, 16, 12);
      scene.add(key);

      const shaft = buildElevatorShaftAssembly(
        {
          widthMm: 2050,
          depthMm: 2150,
          pitDepthMm: 1400,
          overheadMm: 3500,
          floors: 4,
          floorHeightMm: 3200,
        },
        textures,
        { simplified: isMobile, maxVisibleFloors: 4 }
      );
      shaft.root.position.y = -1.4;
      scene.add(shaft.root);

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

      let curBuild = STAGES[0].build;
      let curWire = STAGES[0].wire;
      let curCab = STAGES[0].cab;
      let curDoor = STAGES[0].door;
      let curInsp = STAGES[0].insp;
      let lastNow = performance.now();
      let angle = -0.35;
      let frameId = 0;
      const timerIds: number[] = [];
      let disposed = false;
      const registerTimer = (id: number) => timerIds.push(id);

      const renderFrame = () => {
        const now = performance.now();
        const delta = Math.min(0.1, (now - lastNow) / 1000);
        lastNow = now;
        const target = STAGES[stageRef.current];

        curBuild = THREE.MathUtils.damp(curBuild, target.build, 4.5, delta);
        curWire = THREE.MathUtils.damp(curWire, target.wire, 4.5, delta);
        curCab = THREE.MathUtils.damp(curCab, target.cab, 4.5, delta);
        curDoor = THREE.MathUtils.damp(curDoor, target.door, 4.5, delta);
        curInsp = THREE.MathUtils.damp(curInsp, target.insp, 4.5, delta);
        angle = THREE.MathUtils.damp(angle, -0.42 + stageRef.current * 0.22, 3.5, delta);

        shaft.update({
          cabProgress: curCab,
          doorOpen: curDoor,
          buildProgress: curBuild,
          wireframeBlend: curWire,
          cutaway: stageRef.current < 4,
          modernizationBlend: 1,
          inspectionHighlight: curInsp,
          showBuildingSlabs: stageRef.current >= 1,
          showPitFoundation: true,
        });

        camera.position.set(Math.sin(angle) * 13.5, 4.8, Math.cos(angle) * 13.5);
        camera.lookAt(0, 3.2, 0);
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

  return (
    <div className="mt-12 bg-[#151A30] border border-[#2E3459] rounded-[4px] overflow-hidden">
      <div className="px-5 py-3.5 bg-[#1E2340] border-b border-white/10 flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-bold uppercase tracking-[0.1em] text-[#E4B329]">
          5-Stage Delivery Sequence
        </p>
        <p className="text-[11px] font-semibold text-white/70 tabular-nums">
          Stage {STAGES[activeIdx].step} / 05 — {STAGES[activeIdx].title}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Stage buttons (7 cols) */}
        <div className="lg:col-span-7 divide-y divide-white/10">
          {STAGES.map((stage, idx) => {
            const isSelected = idx === activeIdx;
            return (
              <button
                key={stage.step}
                type="button"
                onClick={() => setActiveIdx(idx)}
                className={`w-full text-left px-5 py-4 flex items-start gap-4 transition-colors cursor-pointer ${
                  isSelected ? 'bg-[#252A4A]' : 'hover:bg-white/5'
                }`}
              >
                <span
                  className={`text-xs font-bold tabular-nums mt-0.5 px-2 py-0.5 rounded-[2px] shrink-0 ${
                    isSelected
                      ? 'bg-[#E4B329] text-[#16192F]'
                      : 'bg-white/10 text-white/65'
                  }`}
                >
                  {stage.step}
                </span>
                <div>
                  <h4
                    className={`text-sm font-bold leading-snug ${
                      isSelected ? 'text-white' : 'text-white/80'
                    }`}
                  >
                    {stage.title}
                  </h4>
                  <p className="mt-1 text-xs text-white/60 leading-relaxed">
                    {stage.desc}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Live 3D miniature shaft (5 cols) */}
        <div className="lg:col-span-5 min-h-[260px] lg:min-h-[340px] border-t lg:border-t-0 lg:border-l border-white/10 bg-[#151A30]">
          {webglOk ? (
            <div ref={mountRef} className="w-full h-full min-h-[260px]" />
          ) : (
            <div className="w-full h-full min-h-[240px] flex items-center justify-center p-6 text-center text-xs text-white/65">
              Conceptual 3D view requires WebGL. Select any stage on the left to review Nehemiah Consults Limited delivery milestones.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
