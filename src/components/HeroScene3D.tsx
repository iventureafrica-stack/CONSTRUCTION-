import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import {
  afterDraw,
  createProceduralTextures,
  createStudioRenderer,
} from '../three/textures';
import { buildElevatorShaftAssembly } from '../three/elevatorModel';

export type HeroPhaseInfo = {
  index: number;
  label: string;
  timeRange: string;
};

export const HERO_PHASES: HeroPhaseInfo[] = [
  { index: 0, label: 'Architectural Approach', timeRange: '00–02s' },
  { index: 1, label: 'Hoistway Tracking', timeRange: '02–04s' },
  { index: 2, label: 'Traction Ascent', timeRange: '04–06s' },
  { index: 3, label: 'Landing Door Cycle', timeRange: '06–08s' },
  { index: 4, label: 'Cabin Interior Reveal', timeRange: '08–10s' },
  { index: 5, label: 'Full Core Return', timeRange: '10–12s' },
];

interface HeroScene3DProps {
  paused: boolean;
  onPhaseChange?: (phaseIndex: number) => void;
  onReady?: () => void;
  onFallback?: () => void;
}

const LOOP_DURATION = 12; // seconds

// Smooth ease-in-out cubic
function easeInOut(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export function HeroScene3D({
  paused,
  onPhaseChange,
  onReady,
  onFallback,
}: HeroScene3DProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const pausedRef = useRef(paused);
  const phaseCbRef = useRef(onPhaseChange);
  const readyCbRef = useRef(onReady);
  const fallbackCbRef = useRef(onFallback);

  pausedRef.current = paused;
  phaseCbRef.current = onPhaseChange;
  readyCbRef.current = onReady;
  fallbackCbRef.current = onFallback;

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let bundle: ReturnType<typeof createStudioRenderer> | null = null;
    try {
      const scene = new THREE.Scene();
      scene.background = new THREE.Color(0x141217);
      scene.fog = new THREE.FogExp2(0x141217, 0.036);

      bundle = createStudioRenderer(container, scene);
      const { renderer, isSoftwareGl, isMobile, maxAnisotropy } = bundle;
      const textures = createProceduralTextures(maxAnisotropy);

      // Camera positioned to frame the shaft on the right third so left-side hero text stays completely clean
      const camera = new THREE.PerspectiveCamera(
        isMobile ? 46 : 38,
        Math.max(1, container.clientWidth) / Math.max(1, container.clientHeight),
        0.1,
        120
      );

      // Studio 3-point lighting with warm/cool contrast
      const hemi = new THREE.HemisphereLight(0xaab8d0, 0x262129, 0.72);
      scene.add(hemi);

      const keyLight = new THREE.DirectionalLight(0xffe7c2, 2.3);
      keyLight.position.set(12, 18, 14);
      keyLight.castShadow = !isSoftwareGl;
      if (!isSoftwareGl) {
        keyLight.shadow.mapSize.set(1024, 1024);
        keyLight.shadow.camera.near = 2;
        keyLight.shadow.camera.far = 48;
        keyLight.shadow.camera.left = -12;
        keyLight.shadow.camera.right = 12;
        keyLight.shadow.camera.top = 18;
        keyLight.shadow.camera.bottom = -8;
        keyLight.shadow.bias = -0.0005;
        keyLight.shadow.normalBias = 0.025;
      }
      scene.add(keyLight);

      const rimLight = new THREE.DirectionalLight(0x9fb0cc, 1.15);
      rimLight.position.set(-10, 12, -10);
      scene.add(rimLight);

      // Elongated softbox specular reflection across brushed stainless steel (skip on software GL)
      if (!isSoftwareGl) {
        RectAreaLightUniformsLib.init();
        const softbox = new THREE.RectAreaLight(0xfff0d4, 3.2, 4, 12);
        softbox.position.set(5.5, 7, 5);
        softbox.lookAt(0, 6, 0);
        scene.add(softbox);
      }

      // Ground architectural drafting apron
      const groundGrid = new THREE.GridHelper(60, 30, 0xf3bf4c, 0x35323c);
      groundGrid.position.y = -1.62;
      (groundGrid.material as THREE.Material).transparent = true;
      (groundGrid.material as THREE.Material).opacity = 0.22;
      scene.add(groundGrid);

      const shaft = buildElevatorShaftAssembly(
        {
          widthMm: 2200,
          depthMm: 2300,
          pitDepthMm: 1500,
          overheadMm: 3800,
          floors: 5,
          floorHeightMm: 3400,
        },
        textures,
        { simplified: isMobile, maxVisibleFloors: 5 }
      );
      // Offset shaft slightly right on wide screens so the headline sits cleanly over open charcoal space
      shaft.root.position.set(isMobile ? 0 : 2.0, -1.6, 0);
      scene.add(shaft.root);

      // Subtle neighboring architectural structural columns framing the hoistway
      const colMat = new THREE.MeshStandardMaterial({
        color: 0x222027,
        roughness: 0.78,
        metalness: 0.15,
      });
      const colGeo = new THREE.BoxGeometry(0.55, 19, 0.55);
      const colPositions = [
        [-4.2, 7.9, -2.6],
        [4.2, 7.9, -2.6],
        [-4.2, 7.9, 2.8],
      ];
      colPositions.forEach(([x, y, z]) => {
        const c = new THREE.Mesh(colGeo, colMat);
        c.position.set(x + (isMobile ? 0 : 2.0), y - 1.6, z);
        scene.add(c);
      });

      if (!isSoftwareGl) {
        renderer.compile(scene, camera);
      }

      // Reusable vectors (zero GC in loop)
      const _camPos = new THREE.Vector3();
      const _camLook = new THREE.Vector3();
      const _startPos = new THREE.Vector3();
      const _startLook = new THREE.Vector3();

      const sx = isMobile ? 0 : 2.0;
      const baseFloor2Y = shaft.floorHeight * 2 - 1.6;
      const baseFloor3Y = shaft.floorHeight * 3 - 1.6;

      // Keyframe helper returning exact target camera + mechanism states for t in [0..12)
      const evaluateChoreography = (t: number) => {
        const cabStart = 0.08;
        const cabStop = 0.5; // Floor 3 (index 2)
        const cabHigh = 0.75;

        let cabProgress = cabStart;
        let doorOpen = 0;
        let buildProgress = 1;
        let wireframeBlend = 0;
        let phaseIdx = 0;

        if (t < 2) {
          // 0–2s: Dark architectural approach, core emerges from subtle wireframe
          const u = easeInOut(t / 2);
          phaseIdx = 0;
          buildProgress = THREE.MathUtils.lerp(0.68, 1.0, u);
          wireframeBlend = THREE.MathUtils.lerp(0.45, 0.0, u);
          cabProgress = cabStart;
          _camPos.set(
            THREE.MathUtils.lerp(sx + 8.5, sx + 5.6, u),
            THREE.MathUtils.lerp(5.2, 4.6, u),
            THREE.MathUtils.lerp(18.5, 13.0, u)
          );
          _camLook.set(sx - (isMobile ? 0 : 2.2), THREE.MathUtils.lerp(4.8, 5.2, u), 0);
        } else if (t < 4) {
          // 2–4s: Vertical tracking alongside the exposed elevator shaft
          const u = easeInOut((t - 2) / 2);
          phaseIdx = 1;
          cabProgress = THREE.MathUtils.lerp(cabStart, 0.25, u);
          _camPos.set(
            THREE.MathUtils.lerp(sx + 5.6, sx + 4.4, u),
            THREE.MathUtils.lerp(4.6, baseFloor2Y + 1.2, u),
            THREE.MathUtils.lerp(13.0, 9.6, u)
          );
          _camLook.set(sx - (isMobile ? 0 : 1.4), THREE.MathUtils.lerp(5.2, baseFloor2Y + 1.1, u), 0);
        } else if (t < 6) {
          // 4–6s: Elevator cabin ascends while counterweight descends opposite
          const u = easeInOut((t - 4) / 2);
          phaseIdx = 2;
          cabProgress = THREE.MathUtils.lerp(0.25, cabStop, u);
          _camPos.set(
            THREE.MathUtils.lerp(sx + 4.4, sx + 2.6, u),
            THREE.MathUtils.lerp(baseFloor2Y + 1.2, baseFloor2Y + 1.6, u),
            THREE.MathUtils.lerp(9.6, 6.8, u)
          );
          _camLook.set(sx - (isMobile ? 0 : 0.7), THREE.MathUtils.lerp(baseFloor2Y + 1.1, baseFloor2Y + 1.4, u), 0.2);
        } else if (t < 8) {
          // 6–8s: Camera approaches landing doors as they slide open realistically
          const u = easeInOut((t - 6) / 2);
          phaseIdx = 3;
          cabProgress = cabStop;
          doorOpen = easeInOut(THREE.MathUtils.clamp((t - 6.35) / 1.4, 0, 1));
          _camPos.set(
            THREE.MathUtils.lerp(sx + 2.6, sx + 0.75, u),
            THREE.MathUtils.lerp(baseFloor2Y + 1.6, baseFloor2Y + 1.4, u),
            THREE.MathUtils.lerp(6.8, 4.35, u)
          );
          _camLook.set(sx - (isMobile ? 0 : 0.3), baseFloor2Y + 1.28, 0.0);
        } else if (t < 10) {
          // 8–10s: Glide into the cabin threshold revealing brushed stainless interior & COP
          const u = easeInOut((t - 8) / 2);
          phaseIdx = 4;
          cabProgress = cabStop;
          doorOpen = 1;
          _camPos.set(
            THREE.MathUtils.lerp(sx + 0.75, sx + 0.15, u),
            THREE.MathUtils.lerp(baseFloor2Y + 1.4, baseFloor2Y + 1.32, u),
            THREE.MathUtils.lerp(4.35, 2.3, u)
          );
          _camLook.set(sx, baseFloor2Y + 1.24, -0.8);
        } else {
          // 10–12s: Doors close and camera pulls seamlessly back to opening frame
          const u = easeInOut((t - 10) / 2);
          phaseIdx = 5;
          doorOpen = 1 - easeInOut(THREE.MathUtils.clamp((t - 10) / 0.85, 0, 1));
          cabProgress = THREE.MathUtils.lerp(cabStop, cabHigh, u * 0.45);
          if (t > 11.2) {
            cabProgress = THREE.MathUtils.lerp(cabStop + (cabHigh - cabStop) * 0.45, cabStart, (t - 11.2) / 0.8);
          }
          _startPos.set(sx + 8.5, 5.2, 18.5);
          _startLook.set(sx - (isMobile ? 0 : 2.2), 4.8, 0);
          _camPos.set(
            THREE.MathUtils.lerp(sx + 0.15, _startPos.x, u),
            THREE.MathUtils.lerp(baseFloor2Y + 1.32, _startPos.y, u),
            THREE.MathUtils.lerp(2.3, _startPos.z, u)
          );
          _camLook.set(
            THREE.MathUtils.lerp(sx, _startLook.x, u),
            THREE.MathUtils.lerp(baseFloor2Y + 1.24, _startLook.y, u),
            THREE.MathUtils.lerp(-0.8, _startLook.z, u)
          );
          wireframeBlend = THREE.MathUtils.lerp(0, 0.45, Math.max(0, (t - 11.0) / 1.0));
          buildProgress = THREE.MathUtils.lerp(1, 0.68, Math.max(0, (t - 11.1) / 0.9));
        }

        // Prevent unused warning on baseFloor3Y while anchoring visual travel
        void baseFloor3Y;

        return { cabProgress, doorOpen, buildProgress, wireframeBlend, phaseIdx };
      };

      // Responsive sizing
      const handleResize = () => {
        if (!container || !bundle) return;
        const w = Math.max(1, container.clientWidth);
        const h = Math.max(1, container.clientHeight);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h, false);
      };
      const ro = new ResizeObserver(handleResize);
      ro.observe(container);

      // Pause rendering when scrolled offscreen or tab hidden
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

      // Render loop with zero GC & software-WebGL afterDraw pacing
      let animTime = 0;
      let lastNow = performance.now();
      let lastPhase = -1;
      let frameId = 0;
      let timerIds: number[] = [];
      let disposed = false;

      const registerTimer = (id: number) => {
        timerIds.push(id);
      };

      const renderFrame = (advance: boolean) => {
        const now = performance.now();
        const delta = Math.min(0.1, (now - lastNow) / 1000);
        lastNow = now;

        if (advance && !pausedRef.current && inView && pageVisible) {
          animTime = (animTime + delta) % LOOP_DURATION;
        }

        const state = evaluateChoreography(animTime);
        shaft.update({
          cabProgress: state.cabProgress,
          doorOpen: state.doorOpen,
          doorFloorIndex: 2,
          buildProgress: state.buildProgress,
          wireframeBlend: state.wireframeBlend,
          cutaway: true,
          modernizationBlend: 1,
          inspectionHighlight: state.phaseIdx === 1 ? 0.55 : 0,
          showBuildingSlabs: true,
          showPitFoundation: true,
        });

        camera.position.copy(_camPos);
        camera.lookAt(_camLook);
        renderer.render(scene, camera);

        if (state.phaseIdx !== lastPhase) {
          lastPhase = state.phaseIdx;
          phaseCbRef.current?.(state.phaseIdx);
        }
      };

      // Initial crisp frame
      renderFrame(false);
      readyCbRef.current?.();

      const tick = () => {
        if (disposed) return;
        renderFrame(true);
        if (isSoftwareGl) {
          afterDraw(renderer, tick, registerTimer);
        } else {
          frameId = window.requestAnimationFrame(tick);
        }
      };

      if (isSoftwareGl) {
        afterDraw(renderer, tick, registerTimer);
      } else {
        frameId = window.requestAnimationFrame(tick);
      }

      return () => {
        disposed = true;
        window.cancelAnimationFrame(frameId);
        timerIds.forEach((id) => window.clearTimeout(id));
        ro.disconnect();
        io.disconnect();
        document.removeEventListener('visibilitychange', onVis);
        shaft.dispose();
        colGeo.dispose();
        colMat.dispose();
        textures.dispose();
        bundle?.dispose();
      };
    } catch {
      bundle?.dispose();
      fallbackCbRef.current?.();
      return;
    }
  }, []);

  return <div ref={mountRef} className="w-full h-full" aria-hidden="true" />;
}
