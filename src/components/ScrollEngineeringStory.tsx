import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Layers, RotateCcw } from 'lucide-react';
import {
  afterDraw,
  createProceduralTextures,
  createStudioRenderer,
  isWebGLAvailable,
} from '../three/textures';
import { buildElevatorShaftAssembly } from '../three/elevatorModel';
import { PHOTOS } from '../data/siteData';
import { DitherPanImage, PanVariant } from './DitherPanImage';
import { Reveal } from './Reveal';

interface StoryStage {
  id: string;
  code: string;
  title: string;
  subtitle: string;
  details: string[];
  image: string;
  imageAlt: string;
  objectPosition: string;
  panVariant: PanVariant;
}

const STORY_STAGES: StoryStage[] = [
  {
    id: 'scene-a',
    code: 'SCENE A',
    title: 'Site Preparation',
    subtitle: 'Foundation pit, anchor layout, and structural interface verification.',
    details: [
      'Excavated pit slab with hydraulic buffer anchors',
      'Architectural wireframe mapped to surveyor datum lines',
      'Structural openings checked prior to concrete pour',
    ],
    image: PHOTOS.excavationPit,
    imageAlt: 'Excavators and construction crew preparing a reinforced elevator foundation pit',
    objectPosition: '50% 58%',
    panVariant: 'lr',
  },
  {
    id: 'scene-b',
    code: 'SCENE B',
    title: 'Shaft Construction',
    subtitle: 'Concrete core rises sequentially with steel divider beams and T-rails.',
    details: [
      'Segmented reinforced shaft walls and tie-ring beams',
      'Laser-plumbed car and counterweight guide rails',
      'Bolted mounting brackets fixed at uniform intervals',
    ],
    image: PHOTOS.rebarTying,
    imageAlt: 'Worker tying structural steel reinforcement bars with yellow pliers',
    objectPosition: '58% 46%',
    panVariant: 'rl',
  },
  {
    id: 'scene-c',
    code: 'SCENE C',
    title: 'Elevator Installation',
    subtitle: 'Mechanical cabin rigging, guide shoe alignment, and traction drive hookup.',
    details: [
      'Car sling and stainless cabin aligned to guide shoes',
      'Proportional counterweight balanced via hoist ropes',
      'MRL drive sheave rotation synchronized with travel',
    ],
    image: PHOTOS.dramaticShaftUp,
    imageAlt: 'Vertical view looking upward inside an architectural steel elevator shaft toward the skylight',
    objectPosition: '46% 32%',
    panVariant: 'up',
  },
  {
    id: 'scene-d',
    code: 'SCENE D',
    title: 'Completed Project',
    subtitle: 'Architectural handover transitioning from wireframe core to live operation.',
    details: [
      'Full brushed stainless steel cabin & landing doors',
      'Smooth multi-floor ride and level sill operation',
      'Subject to certified third-party safety commissioning',
    ],
    image: PHOTOS.cabServicing,
    imageAlt: 'Finished brushed stainless steel elevator cab ceiling and display',
    objectPosition: '50% 34%',
    panVariant: 'diag',
  },
];

export function ScrollEngineeringStory() {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasMountRef = useRef<HTMLDivElement>(null);
  const [activeStage, setActiveStage] = useState(0);
  const [scrollPct, setScrollPct] = useState(0);
  const [webglOk, setWebglOk] = useState(true);
  const targetProgressRef = useRef(0);

  // Sync native page scroll inside this section to 3D sequence progress (no scroll hijacking!)
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    let raf = 0;
    const measure = () => {
      raf = 0;
      const rect = el.getBoundingClientRect();
      const scrollable = Math.max(1, rect.height - window.innerHeight * 0.72);
      const raw = (window.innerHeight * 0.25 - rect.top) / scrollable;
      const p = Math.max(0, Math.min(1, raw));
      targetProgressRef.current = p;
      setScrollPct(p);
      setActiveStage(Math.min(STORY_STAGES.length - 1, Math.floor(p * STORY_STAGES.length)));
    };

    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(measure);
    };

    measure();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  // Initialize persistent Three.js stage
  useEffect(() => {
    if (!isWebGLAvailable()) {
      setWebglOk(false);
      return;
    }
    const container = canvasMountRef.current;
    if (!container) return;

    let bundle: ReturnType<typeof createStudioRenderer> | null = null;
    try {
      const scene = new THREE.Scene();
      scene.background = new THREE.Color(0x18161c);
      scene.fog = new THREE.FogExp2(0x18161c, 0.032);

      bundle = createStudioRenderer(container, scene);
      const { renderer, isSoftwareGl, isMobile, maxAnisotropy } = bundle;
      const textures = createProceduralTextures(maxAnisotropy);

      const camera = new THREE.PerspectiveCamera(
        38,
        Math.max(1, container.clientWidth) / Math.max(1, container.clientHeight),
        0.1,
        120
      );

      const hemi = new THREE.HemisphereLight(0xb2c0d8, 0x262129, 0.75);
      scene.add(hemi);

      const key = new THREE.DirectionalLight(0xffe6bf, 2.2);
      key.position.set(11, 18, 12);
      key.castShadow = !isSoftwareGl;
      if (!isSoftwareGl) {
        key.shadow.mapSize.set(1024, 1024);
        key.shadow.camera.near = 2;
        key.shadow.camera.far = 45;
        key.shadow.camera.left = -10;
        key.shadow.camera.right = 10;
        key.shadow.camera.top = 18;
        key.shadow.camera.bottom = -6;
        key.shadow.bias = -0.0005;
      }
      scene.add(key);

      const rim = new THREE.DirectionalLight(0x8fa4c6, 1.0);
      rim.position.set(-9, 10, -8);
      scene.add(rim);

      const grid = new THREE.GridHelper(28, 28, 0xf3bf4c, 0x35323d);
      grid.position.y = -1.6;
      (grid.material as THREE.Material).transparent = true;
      (grid.material as THREE.Material).opacity = 0.25;
      scene.add(grid);

      const shaft = buildElevatorShaftAssembly(
        {
          widthMm: 2100,
          depthMm: 2200,
          pitDepthMm: 1450,
          overheadMm: 3600,
          floors: 5,
          floorHeightMm: 3200,
        },
        textures,
        { simplified: isMobile, maxVisibleFloors: 5 }
      );
      shaft.root.position.y = -1.5;
      scene.add(shaft.root);

      if (!isSoftwareGl) {
        renderer.compile(scene, camera);
      }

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
        { threshold: 0.02 }
      );
      io.observe(container);
      const onVis = () => {
        pageVisible = !document.hidden;
      };
      document.addEventListener('visibilitychange', onVis);

      const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      let smoothedP = targetProgressRef.current;
      let lastNow = performance.now();
      let frameId = 0;
      const timerIds: number[] = [];
      let disposed = false;
      const registerTimer = (id: number) => timerIds.push(id);

      const renderScene = () => {
        const now = performance.now();
        const delta = Math.min(0.1, (now - lastNow) / 1000);
        lastNow = now;

        if (prefersReduced) {
          smoothedP = targetProgressRef.current;
        } else {
          smoothedP = THREE.MathUtils.damp(smoothedP, targetProgressRef.current, 4.5, delta);
        }

        const p = smoothedP;
        // Map 0..1 across Scenes A, B, C, D
        const buildProgress = THREE.MathUtils.clamp(THREE.MathUtils.mapLinear(p, 0.04, 0.62, 0.05, 1), 0.05, 1);
        const wireframeBlend =
          p < 0.24
            ? THREE.MathUtils.lerp(0.9, 0.22, p / 0.24)
            : THREE.MathUtils.lerp(0.22, 0.0, THREE.MathUtils.clamp((p - 0.65) / 0.25, 0, 1));
        const cabProgress =
          p < 0.5
            ? 0.04
            : THREE.MathUtils.clamp((p - 0.5) / 0.45, 0, 1) * 0.72;
        const doorOpen =
          p > 0.84
            ? THREE.MathUtils.smoothstep(p, 0.84, 0.94)
            : p > 0.62 && p < 0.74
            ? THREE.MathUtils.smoothstep(p, 0.62, 0.68) * (1 - THREE.MathUtils.smoothstep(p, 0.7, 0.74))
            : 0;
        const inspectionHighlight =
          p > 0.28 && p < 0.68
            ? Math.sin(THREE.MathUtils.clamp((p - 0.28) / 0.4, 0, 1) * Math.PI) * 0.9
            : 0;

        shaft.update({
          cabProgress,
          doorOpen,
          buildProgress,
          wireframeBlend,
          cutaway: p < 0.86,
          modernizationBlend: 1,
          inspectionHighlight,
          showBuildingSlabs: p > 0.12,
          showPitFoundation: true,
        });

        // Smooth vertical architectural camera orbit synchronized with scroll progress
        const angle = THREE.MathUtils.lerp(-0.62, 0.46, p);
        const dist = THREE.MathUtils.lerp(13.5, 16.2, Math.sin(p * Math.PI));
        const camY = THREE.MathUtils.lerp(1.4, 9.8, p);
        const lookY = THREE.MathUtils.lerp(-0.2, 6.2, p);

        camera.position.set(Math.sin(angle) * dist, camY, Math.cos(angle) * dist);
        camera.lookAt(0, lookY, 0);
        renderer.render(scene, camera);
      };

      renderScene();

      const tick = () => {
        if (disposed) return;
        if (inView && pageVisible) renderScene();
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

  const jumpToStage = (idx: number) => {
    const el = sectionRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const topAbs = window.scrollY + rect.top;
    const scrollable = Math.max(1, el.offsetHeight - window.innerHeight * 0.72);
    const targetP = (idx + 0.35) / STORY_STAGES.length;
    window.scrollTo({
      top: Math.max(0, topAbs + scrollable * targetP - window.innerHeight * 0.15),
      behavior: 'smooth',
    });
  };

  return (
    <section
      ref={sectionRef}
      id="engineering-story"
      className="relative bg-[#18161C] text-white border-y border-white/10"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-20 lg:py-24">
        <Reveal>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-10 border-b border-white/10">
            <div>
              <p className="text-xs font-semibold tracking-[0.12em] uppercase text-[#F3BF4C] mb-2.5 flex items-center gap-2">
                <Layers className="w-3.5 h-3.5" />
                Scroll-Driven Engineering Sequence
              </p>
              <h2
                className="font-bold text-white leading-[1.1] tracking-[-0.02em]"
                style={{ fontSize: 'var(--text-h2)' }}
              >
                From Excavation Pit to Live Hoistway
              </h2>
            </div>
            <p className="text-sm text-white/65 max-w-md leading-[1.618]">
              Scroll smoothly to travel vertically through all four construction phases. Motion reverses naturally when scrolling back upward.
            </p>
          </div>
        </Reveal>

        <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Sticky 3D viewport (7 cols — golden ratio major) */}
          <div className="lg:col-span-7 lg:sticky lg:top-20">
            <div className="relative aspect-[16/11] sm:aspect-[16/10] lg:aspect-[5/4] w-full rounded-[4px] overflow-hidden border border-white/12 bg-[#141217]">
              {webglOk ? (
                <div ref={canvasMountRef} className="w-full h-full" />
              ) : (
                <DitherPanImage
                  src={STORY_STAGES[activeStage].image}
                  alt={STORY_STAGES[activeStage].imageAlt}
                  objectPosition={STORY_STAGES[activeStage].objectPosition}
                  panVariant={STORY_STAGES[activeStage].panVariant}
                  ditherMode="subtle"
                  className="w-full h-full"
                />
              )}

              {/* Minimal top-left phase readout (no side clutter, no backdrop-filter over WebGL) */}
              <div className="absolute top-3.5 left-3.5 bg-[#141217]/90 border border-white/15 px-3.5 py-2 rounded-[4px]">
                <p className="text-[11px] font-bold tracking-[0.1em] text-[#F3BF4C] tabular-nums">
                  {STORY_STAGES[activeStage].code} · {Math.round(scrollPct * 100)}%
                </p>
                <p className="text-xs font-semibold text-white mt-0.5">
                  {STORY_STAGES[activeStage].title}
                </p>
              </div>

              {/* Clean bottom progress rail */}
              <div className="absolute bottom-0 left-0 right-0 bg-[#141217]/92 border-t border-white/10 px-2.5 sm:px-3.5 py-2 flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 flex-wrap">
                  {STORY_STAGES.map((st, idx) => (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => jumpToStage(idx)}
                      className={`min-h-[42px] min-w-[40px] sm:min-h-[32px] sm:min-w-[34px] px-2.5 text-xs sm:text-[11px] font-semibold rounded-[3px] cursor-pointer transition-colors ${
                        activeStage === idx
                          ? 'bg-[#F3BF4C] text-[#1F1C22]'
                          : 'bg-white/10 text-white/75 hover:text-white'
                      }`}
                    >
                      {st.code.replace('SCENE ', '')}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => jumpToStage(0)}
                  aria-label="Replay engineering sequence from start"
                  className="min-h-[42px] min-w-[42px] sm:min-h-[32px] sm:min-w-0 px-2.5 inline-flex items-center justify-center gap-1.5 text-xs sm:text-[11px] font-semibold text-white/75 hover:text-[#F3BF4C] cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
                  <span className="hidden sm:inline">Top</span>
                </button>
              </div>
            </div>
            <p className="mt-2.5 text-[11px] text-white/45">
              Conceptual 3D visualization illustrating general installation sequence. Not certified construction instructions.
            </p>
          </div>

          {/* 4 Scroll-driven Narrative Panels (5 cols — golden ratio minor) */}
          <div className="lg:col-span-5 space-y-6 lg:space-y-24 lg:py-8">
            {STORY_STAGES.map((stage, idx) => {
              const isCurrent = activeStage === idx;
              return (
                <article
                  key={stage.id}
                  onClick={() => jumpToStage(idx)}
                  className={`p-6 sm:p-7 rounded-[4px] border transition-colors duration-300 cursor-pointer ${
                    isCurrent
                      ? 'bg-[#242129] border-[#F3BF4C]/70'
                      : 'bg-[#1D1B22] border-white/10 hover:border-white/25'
                  }`}
                >
                  <div className="mb-4 rounded-[3px] overflow-hidden border border-white/10">
                    <DitherPanImage
                      src={stage.image}
                      alt={stage.imageAlt}
                      objectPosition={stage.objectPosition}
                      panVariant={stage.panVariant}
                      ditherMode={isCurrent ? 'subtle' : 'off'}
                      paused={!isCurrent}
                      className="aspect-[16/7] w-full"
                    />
                  </div>
                  <p className="text-[11px] font-bold tracking-[0.12em] uppercase text-[#F3BF4C] tabular-nums">
                    {stage.code}
                  </p>
                  <h3 className="mt-2 text-xl sm:text-2xl font-bold text-white tracking-[-0.015em]">
                    {stage.title}
                  </h3>
                  <p className="mt-2.5 text-sm text-white/75 leading-[1.65]">
                    {stage.subtitle}
                  </p>
                  <ul className="mt-5 pt-4 border-t border-white/10 space-y-2 text-xs sm:text-sm text-white/80">
                    {stage.details.map((d) => (
                      <li key={d} className="flex items-start gap-2.5">
                        <span className="w-1.5 h-1.5 rounded-[1px] bg-[#F3BF4C] shrink-0 mt-2" />
                        <span>{d}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
