import * as THREE from 'three';
import { ProceduralTextureSet } from './textures';

export interface ShaftDimensions {
  widthMm: number;      // e.g. 2000
  depthMm: number;      // e.g. 2100
  pitDepthMm: number;   // e.g. 1400
  overheadMm: number;   // e.g. 3800
  floors: number;       // e.g. 6
  floorHeightMm: number;// e.g. 3400
}

export interface ElevatorKinematicsState {
  /** Normalized cab position 0 (lowest landing) to 1 (top landing) */
  cabProgress: number;
  /** Landing/car doors open factor 0 (closed) to 1 (open) */
  doorOpen: number;
  /** Which floor index currently gets landing doors open (0..floors-1) */
  doorFloorIndex?: number;
  /** 0..1 construction build reveal (0=pit wireframe, 0.35=shaft walls, 0.65=rails, 1=full) */
  buildProgress?: number;
  /** 0=photorealistic solid, 1=architectural wireframe blueprint */
  wireframeBlend?: number;
  /** If true, hides front/right shaft concrete face for clear mechanical cutaway */
  cutaway?: boolean;
  /** 0=legacy masonry/amber steel, 1=modern brushed stainless system */
  modernizationBlend?: number;
  /** 0..1 highlights laser plumb line & inspection points */
  inspectionHighlight?: number;
  /** Show subtle outer building architectural slabs */
  showBuildingSlabs?: boolean;
  /** Show pit & foundation excavation ring */
  showPitFoundation?: boolean;
  /** Animate sheave rotation using absolute travel angle or automatic from cabProgress */
  autoSheave?: boolean;
}

export interface ElevatorShaftAssembly {
  root: THREE.Group;
  dims: ShaftDimensions;
  totalTravel: number;
  totalHeight: number;
  pitDepth: number;
  overhead: number;
  width: number;
  depth: number;
  floorHeight: number;
  cabGroup: THREE.Group;
  sheavePivot: THREE.Group;
  counterweightGroup: THREE.Group;
  cabInteriorLight: THREE.PointLight;
  inspectionPoints: THREE.Vector3[];
  update: (state: ElevatorKinematicsState) => void;
  /** Returns world-space anchors for 2D SVG dimension annotations */
  getDimensionAnchors: () => {
    widthStart: THREE.Vector3;
    widthEnd: THREE.Vector3;
    depthStart: THREE.Vector3;
    depthEnd: THREE.Vector3;
    pitTop: THREE.Vector3;
    pitBottom: THREE.Vector3;
    overheadBottom: THREE.Vector3;
    overheadTop: THREE.Vector3;
    travelBottom: THREE.Vector3;
    travelTop: THREE.Vector3;
  };
  dispose: () => void;
}

const MM = 0.001; // 1 scene unit = 1 meter

export function buildElevatorShaftAssembly(
  dims: ShaftDimensions,
  textures: ProceduralTextureSet,
  opts?: { simplified?: boolean; maxVisibleFloors?: number }
): ElevatorShaftAssembly {
  const root = new THREE.Group();
  const simplified = opts?.simplified ?? false;

  // Keep 3D height visually proportional while faithfully reflecting ratios up to tall towers
  const displayFloors = Math.max(
    2,
    Math.min(dims.floors, opts?.maxVisibleFloors ?? 12)
  );
  const w = Math.max(1.4, dims.widthMm * MM);
  const d = Math.max(1.5, dims.depthMm * MM);
  const pit = Math.max(1.0, dims.pitDepthMm * MM);
  const overhead = Math.max(2.6, dims.overheadMm * MM);
  const flH = Math.max(2.6, dims.floorHeightMm * MM);
  const wallT = 0.22;

  const totalTravel = (displayFloors - 1) * flH;
  const shaftTopY = totalTravel + overhead;
  const totalHeight = pit + shaftTopY;

  // Shared materials library (distinct roughness >= 0.25 between concrete & metals)
  const concreteMat = new THREE.MeshStandardMaterial({
    color: 0x62636b,
    map: textures.concreteMap,
    roughnessMap: textures.concreteRoughness,
    roughness: 0.9,
    metalness: 0.04,
  });

  const concreteCutMat = new THREE.MeshStandardMaterial({
    color: 0x45464e,
    map: textures.concreteMap,
    roughness: 0.92,
    metalness: 0.04,
    transparent: true,
    opacity: 0.24,
    depthWrite: false,
  });

  const darkSteelMat = new THREE.MeshStandardMaterial({
    color: 0x26282e,
    roughness: 0.42,
    metalness: 0.85,
  });

  const railSteelMat = new THREE.MeshStandardMaterial({
    color: 0xbac0ca,
    roughness: 0.22,
    metalness: 0.92,
  });

  const galvanizedMat = new THREE.MeshStandardMaterial({
    color: 0x7e8591,
    roughness: 0.36,
    metalness: 0.82,
  });

  const brushedSteelMat = new THREE.MeshPhysicalMaterial({
    color: 0xd4d8df,
    map: textures.steelMap,
    roughnessMap: textures.steelRoughness,
    roughness: 0.24,
    metalness: 0.92,
    anisotropy: 0.72,
    anisotropyRotation: 0,
    clearcoat: 0.15,
    clearcoatRoughness: 0.35,
  });

  const legacyCabMat = new THREE.MeshStandardMaterial({
    color: 0x7d6552,
    roughness: 0.68,
    metalness: 0.38,
  });

  const amberAccentMat = new THREE.MeshStandardMaterial({
    color: 0xf3bf4c,
    roughness: 0.3,
    metalness: 0.65,
    emissive: 0x6e4f12,
    emissiveIntensity: 0.25,
  });

  const cabGraniteMat = new THREE.MeshStandardMaterial({
    color: 0x2a2a30,
    map: textures.floorGraniteMap,
    roughness: 0.35,
    metalness: 0.12,
  });

  const ceilingLedMat = new THREE.MeshStandardMaterial({
    color: 0xfff3da,
    emissive: 0xffdf9e,
    emissiveIntensity: 2.2,
    roughness: 0.2,
  });

  const mirrorMat = new THREE.MeshPhysicalMaterial({
    color: 0xdfe4ea,
    metalness: 0.98,
    roughness: 0.04,
  });

  const ropeMat = new THREE.MeshStandardMaterial({
    color: 0x3b3e46,
    roughness: 0.45,
    metalness: 0.88,
  });

  const glassDoorMat = new THREE.MeshPhysicalMaterial({
    color: 0xc2d0dc,
    metalness: 0.05,
    roughness: 0.08,
    transparent: true,
    opacity: 0.28,
    depthWrite: false,
  });

  const wireframeLineMat = new THREE.LineBasicMaterial({
    color: 0xf3bf4c,
    transparent: true,
    opacity: 0.0,
  });

  const blueprintEdgeMat = new THREE.LineBasicMaterial({
    color: 0x9aa6b8,
    transparent: true,
    opacity: 0.26,
  });

  const laserLineMat = new THREE.LineBasicMaterial({
    color: 0xf3bf4c,
    transparent: true,
    opacity: 0.0,
  });

  const inspectionPinMat = new THREE.MeshStandardMaterial({
    color: 0xf3bf4c,
    emissive: 0xf3bf4c,
    emissiveIntensity: 0.9,
    roughness: 0.25,
    metalness: 0.3,
    transparent: true,
    opacity: 0,
  });

  const copDisplayMat = new THREE.MeshBasicMaterial({
    map: textures.floorDisplayTexture,
  });

  // Track original solid materials so wireframeBlend can smoothly fade them
  const concreteMaterials = [concreteMat];
  const allSolidMats: Array<{ mat: THREE.MeshStandardMaterial | THREE.MeshPhysicalMaterial; baseOpacity: number }> = [
    { mat: concreteMat, baseOpacity: 1 },
    { mat: darkSteelMat, baseOpacity: 1 },
    { mat: railSteelMat, baseOpacity: 1 },
    { mat: galvanizedMat, baseOpacity: 1 },
    { mat: brushedSteelMat, baseOpacity: 1 },
  ];

  // Track edge wireframes for blueprint mode
  const wireOverlayGroup = new THREE.Group();
  root.add(wireOverlayGroup);

  const addBlueprintBox = (bw: number, bh: number, bd: number, px: number, py: number, pz: number, isAmber = false) => {
    const g = new THREE.BoxGeometry(bw, bh, bd);
    const e = new THREE.EdgesGeometry(g);
    const l = new THREE.LineSegments(e, isAmber ? wireframeLineMat : blueprintEdgeMat);
    l.position.set(px, py, pz);
    wireOverlayGroup.add(l);
    g.dispose();
  };

  // --- 1. FOUNDATION & ELEVATOR PIT ---
  const pitGroup = new THREE.Group();
  root.add(pitGroup);

  const pitPadGeo = new THREE.BoxGeometry(w + 1.6, 0.34, d + 1.6);
  const pitPad = new THREE.Mesh(pitPadGeo, concreteMat);
  pitPad.position.set(0, -pit - 0.17, 0);
  pitPad.receiveShadow = true;
  pitPad.castShadow = true;
  pitGroup.add(pitPad);
  addBlueprintBox(w + 1.6, 0.34, d + 1.6, 0, -pit - 0.17, 0, true);

  // Subtle excavation collar / anchor ring at ground level (y=0)
  const collarMat = new THREE.MeshStandardMaterial({
    color: 0x35363d,
    roughness: 0.85,
    metalness: 0.15,
  });
  const collarGeo = new THREE.BoxGeometry(w + 2.4, 0.08, d + 2.4);
  const collar = new THREE.Mesh(collarGeo, collarMat);
  collar.position.set(0, -0.04, 0);
  collar.receiveShadow = true;
  pitGroup.add(collar);

  // Contact shadow disc grounded just beneath the pit foundation
  const shadowGeo = new THREE.PlaneGeometry(w + 4.8, d + 4.8);
  const shadowMat = new THREE.MeshBasicMaterial({
    map: textures.contactShadowMap,
    transparent: true,
    depthWrite: false,
    opacity: 0.52,
  });
  const shadowPlane = new THREE.Mesh(shadowGeo, shadowMat);
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.y = -pit - 0.36;
  pitGroup.add(shadowPlane);

  // Pit hydraulic oil buffers (2 for car, 1 for counterweight)
  const makeBuffer = (bx: number, bz: number, h: number) => {
    const g = new THREE.Group();
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.08, 0.24), darkSteelMat);
    base.position.y = 0.04;
    const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.075, h * 0.6, 12), darkSteelMat);
    cyl.position.y = 0.08 + h * 0.3;
    const ram = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, h * 0.45, 12), railSteelMat);
    ram.position.y = 0.08 + h * 0.72;
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.05, 12), amberAccentMat);
    cap.position.y = 0.08 + h * 0.96;
    g.add(base, cyl, ram, cap);
    g.position.set(bx, -pit, bz);
    return g;
  };
  pitGroup.add(makeBuffer(-w * 0.22, 0, Math.min(0.68, pit * 0.48)));
  pitGroup.add(makeBuffer(w * 0.22, 0, Math.min(0.68, pit * 0.48)));
  pitGroup.add(makeBuffer(0, -d * 0.38, Math.min(0.62, pit * 0.45)));

  // Pit ladder on inside right wall
  if (!simplified) {
    const ladderGroup = new THREE.Group();
    const rungCount = Math.max(4, Math.floor((pit + 0.6) / 0.32));
    const railGeo = new THREE.BoxGeometry(0.03, pit + 0.55, 0.03);
    const lR = new THREE.Mesh(railGeo, amberAccentMat);
    const lL = new THREE.Mesh(railGeo, amberAccentMat);
    lR.position.set(0, -pit + (pit + 0.55) / 2, -0.16);
    lL.position.set(0, -pit + (pit + 0.55) / 2, 0.16);
    ladderGroup.add(lR, lL);
    const rungGeo = new THREE.BoxGeometry(0.025, 0.025, 0.32);
    for (let i = 0; i < rungCount; i++) {
      const r = new THREE.Mesh(rungGeo, galvanizedMat);
      r.position.set(0, -pit + 0.24 + i * 0.3, 0);
      ladderGroup.add(r);
    }
    ladderGroup.position.set(w / 2 - 0.12, 0, d * 0.18);
    pitGroup.add(ladderGroup);
  }

  // --- 2. STRUCTURAL CONCRETE SHAFT WALLS (segmented for sequential rise & cutaway) ---
  const shaftWallsGroup = new THREE.Group();
  root.add(shaftWallsGroup);

  const wallSegments: THREE.Group[] = [];
  const cutawayMeshes: THREE.Mesh[] = [];
  const frontGlassPanels: THREE.Mesh[] = [];
  const floorSlabsGroup = new THREE.Group();
  root.add(floorSlabsGroup);

  // Build bottom pit walls + 1 segment per floor + overhead cap
  const numVerticalSegs = displayFloors + 1; // +1 for overhead
  const segHeights = [
    ...Array.from({ length: displayFloors }, (_, i) => (i === 0 ? flH : flH)),
    overhead,
  ];

  // Pit perimeter low concrete walls (always beneath y=0)
  const pitWalls = new THREE.Group();
  const makePitWall = (bw: number, bh: number, bd: number, px: number, py: number, pz: number, isCut = false) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), isCut ? concreteCutMat : concreteMat);
    m.position.set(px, py, pz);
    m.receiveShadow = true;
    m.castShadow = !isCut;
    if (isCut) cutawayMeshes.push(m);
    pitWalls.add(m);
  };
  makePitWall(w + wallT * 2, pit, wallT, 0, -pit / 2, -d / 2 - wallT / 2); // Rear
  makePitWall(wallT, pit, d, -w / 2 - wallT / 2, -pit / 2, 0); // Left
  makePitWall(wallT, pit, d, w / 2 + wallT / 2, -pit / 2, 0, true); // Right (cutaway)
  makePitWall(w + wallT * 2, pit, wallT, 0, -pit / 2, d / 2 + wallT / 2, true); // Front (cutaway)
  pitGroup.add(pitWalls);

  let cursorY = 0;
  for (let i = 0; i < numVerticalSegs; i++) {
    const sh = segHeights[i];
    const segGroup = new THREE.Group();
    segGroup.position.y = cursorY;

    // Rear wall
    const rear = new THREE.Mesh(new THREE.BoxGeometry(w + wallT * 2, sh, wallT), concreteMat);
    rear.position.set(0, sh / 2, -d / 2 - wallT / 2);
    rear.castShadow = true;
    rear.receiveShadow = true;
    segGroup.add(rear);

    // Left structural wall
    const left = new THREE.Mesh(new THREE.BoxGeometry(wallT, sh, d), concreteMat);
    left.position.set(-w / 2 - wallT / 2, sh / 2, 0);
    left.castShadow = true;
    left.receiveShadow = true;
    segGroup.add(left);

    // Right wall (hidden/translucent on cutaway so steelwork & counterweight stay crisp)
    const right = new THREE.Mesh(new THREE.BoxGeometry(wallT, sh, d), concreteCutMat);
    right.position.set(w / 2 + wallT / 2, sh / 2, 0);
    cutawayMeshes.push(right);
    segGroup.add(right);

    // Steel structural tie-ring beams at each floor level
    const ringThick = 0.09;
    const beamH = 0.14;
    const beamLeft = new THREE.Mesh(new THREE.BoxGeometry(ringThick, beamH, d + 0.06), darkSteelMat);
    beamLeft.position.set(-w / 2 - ringThick / 2, 0.07, 0);
    const beamRight = new THREE.Mesh(new THREE.BoxGeometry(ringThick, beamH, d + 0.06), darkSteelMat);
    beamRight.position.set(w / 2 + ringThick / 2, 0.07, 0);
    const beamRear = new THREE.Mesh(new THREE.BoxGeometry(w + 0.18, beamH, ringThick), darkSteelMat);
    beamRear.position.set(0, 0.07, -d / 2 - ringThick / 2);
    segGroup.add(beamLeft, beamRight, beamRear);

    // Front lintel + side jamb mullions forming the landing door opening
    if (i < displayFloors) {
      const doorOpeningW = Math.min(1.15, w * 0.58);
      const doorOpeningH = Math.min(2.2, flH - 0.65);
      const jambW = (w - doorOpeningW) / 2 + wallT;

      const leftJamb = new THREE.Mesh(
        new THREE.BoxGeometry(jambW, sh, wallT),
        concreteCutMat
      );
      leftJamb.position.set(-doorOpeningW / 2 - jambW / 2, sh / 2, d / 2 + wallT / 2);
      cutawayMeshes.push(leftJamb);

      const rightJamb = new THREE.Mesh(
        new THREE.BoxGeometry(jambW, sh, wallT),
        concreteCutMat
      );
      rightJamb.position.set(doorOpeningW / 2 + jambW / 2, sh / 2, d / 2 + wallT / 2);
      cutawayMeshes.push(rightJamb);

      const lintelH = Math.max(0.25, sh - doorOpeningH);
      const lintel = new THREE.Mesh(
        new THREE.BoxGeometry(doorOpeningW, lintelH, wallT),
        concreteCutMat
      );
      lintel.position.set(0, doorOpeningH + lintelH / 2, d / 2 + wallT / 2);
      cutawayMeshes.push(lintel);

      // Subtle architectural floor lobby glass ribbon on front edge
      const sill = new THREE.Mesh(
        new THREE.BoxGeometry(doorOpeningW + 0.16, 0.06, 0.24),
        galvanizedMat
      );
      sill.position.set(0, 0.03, d / 2 + 0.04);
      segGroup.add(leftJamb, rightJamb, lintel, sill);

      // Floor slab extending outside hoistway for commercial building context
      const slabGeo = new THREE.BoxGeometry(w + 2.8, 0.16, d + 2.6);
      const slabMat = new THREE.MeshStandardMaterial({
        color: 0x3b3d44,
        roughness: 0.85,
        metalness: 0.08,
        transparent: true,
        opacity: 0.82,
      });
      const slab = new THREE.Mesh(slabGeo, slabMat);
      slab.position.set(0, cursorY - 0.08, 0.28);
      slab.receiveShadow = true;
      floorSlabsGroup.add(slab);

      // Subtle amber architectural edge strip on landing slab front
      const edgeStrip = new THREE.Mesh(
        new THREE.BoxGeometry(w + 2.82, 0.025, 0.04),
        i === 0 ? amberAccentMat : darkSteelMat
      );
      edgeStrip.position.set(0, cursorY - 0.01, d / 2 + 1.59);
      floorSlabsGroup.add(edgeStrip);

      // Front glass facade curtain panel on building context
      const glassP = new THREE.Mesh(
        new THREE.PlaneGeometry(doorOpeningW, doorOpeningH),
        glassDoorMat
      );
      glassP.position.set(0, cursorY + doorOpeningH / 2, d / 2 + wallT + 0.02);
      frontGlassPanels.push(glassP);
      floorSlabsGroup.add(glassP);
    } else {
      // Overhead concrete cap slab
      const cap = new THREE.Mesh(new THREE.BoxGeometry(w + wallT * 2 + 0.4, 0.28, d + wallT * 2 + 0.4), concreteMat);
      cap.position.set(0, sh + 0.14, 0);
      cap.castShadow = true;
      segGroup.add(cap);
    }

    // Wireframe blueprint outline for this floor segment
    addBlueprintBox(w + wallT * 2, sh, d + wallT * 2, 0, cursorY + sh / 2, 0, i === 0 || i === numVerticalSegs - 1);

    wallSegments.push(segGroup);
    shaftWallsGroup.add(segGroup);
    cursorY += sh;
  }

  // --- 3. LANDING DOORS (center-opening brushed stainless per floor) ---
  const landingDoorsGroup = new THREE.Group();
  root.add(landingDoorsGroup);
  const doorOpeningW = Math.min(1.15, w * 0.58);
  const doorOpeningH = Math.min(2.2, flH - 0.65);
  const landingDoorPairs: Array<{ left: THREE.Mesh; right: THREE.Mesh; baseX: number }> = [];

  for (let i = 0; i < displayFloors; i++) {
    const flY = i * flH;
    const panelW = doorOpeningW / 2 - 0.008;
    const panelGeo = new THREE.BoxGeometry(panelW, doorOpeningH, 0.036);
    const leftDoor = new THREE.Mesh(panelGeo, brushedSteelMat);
    const rightDoor = new THREE.Mesh(panelGeo, brushedSteelMat);
    const baseX = doorOpeningW / 4;
    leftDoor.position.set(-baseX, flY + doorOpeningH / 2, d / 2 + 0.07);
    rightDoor.position.set(baseX, flY + doorOpeningH / 2, d / 2 + 0.07);
    leftDoor.castShadow = true;
    rightDoor.castShadow = true;

    // Slim door header transom & amber landing call hall indicator on top of frame
    const header = new THREE.Mesh(
      new THREE.BoxGeometry(doorOpeningW + 0.14, 0.12, 0.08),
      darkSteelMat
    );
    header.position.set(0, flY + doorOpeningH + 0.06, d / 2 + 0.09);

    const hallBeacon = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 0.06, 0.02),
      amberAccentMat
    );
    hallBeacon.position.set(0, flY + doorOpeningH + 0.18, d / 2 + wallT + 0.01);

    landingDoorsGroup.add(leftDoor, rightDoor, header, hallBeacon);
    landingDoorPairs.push({ left: leftDoor, right: rightDoor, baseX });
  }

  // --- 4. GUIDE RAILS & INSTANCED MOUNTING BRACKETS ---
  const railsGroup = new THREE.Group();
  root.add(railsGroup);

  const railHeight = totalHeight - 0.35;
  const railCenterY = -pit + 0.18 + railHeight / 2;

  const makeTRail = (rx: number, rz: number, rotateY = 0) => {
    const g = new THREE.Group();
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.022, railHeight, 0.13), railSteelMat);
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.085, railHeight, 0.022), railSteelMat);
    blade.position.x = 0.04;
    g.add(base, blade);
    g.rotation.y = rotateY;
    g.position.set(rx, railCenterY, rz);
    return g;
  };

  // Car main T-rails (left & right walls)
  const carRailLeftX = -w / 2 + 0.06;
  const carRailRightX = w / 2 - 0.06;
  railsGroup.add(makeTRail(carRailLeftX, 0.05, 0));
  railsGroup.add(makeTRail(carRailRightX, 0.05, Math.PI));

  // Counterweight T-rails (rear wall)
  const cwtRailSpan = Math.min(0.92, w * 0.48);
  const cwtZ = -d / 2 + 0.2;
  railsGroup.add(makeTRail(-cwtRailSpan / 2, cwtZ, 0));
  railsGroup.add(makeTRail(cwtRailSpan / 2, cwtZ, Math.PI));

  // Instanced wall rail brackets (>20 instances cleanly batched!)
  const bracketSpacing = 2.0;
  const bracketRows = Math.max(3, Math.floor(railHeight / bracketSpacing));
  const bracketGeo = new THREE.BoxGeometry(0.14, 0.09, 0.22);
  const bracketMesh = new THREE.InstancedMesh(bracketGeo, darkSteelMat, bracketRows * 2);
  const _mat4 = new THREE.Matrix4();
  let bIdx = 0;
  for (let r = 0; r < bracketRows; r++) {
    const by = -pit + 0.8 + r * (railHeight / bracketRows);
    _mat4.makeTranslation(-w / 2 + 0.05, by, 0.05);
    bracketMesh.setMatrixAt(bIdx++, _mat4);
    _mat4.makeTranslation(w / 2 - 0.05, by, 0.05);
    bracketMesh.setMatrixAt(bIdx++, _mat4);
  }
  bracketMesh.instanceMatrix.needsUpdate = true;
  bracketMesh.computeBoundingSphere();
  railsGroup.add(bracketMesh);

  // --- 5. OVERHEAD TRACTION MACHINE, SHEAVES & HOIST ROPES ---
  const machineGroup = new THREE.Group();
  root.add(machineGroup);

  const beamY = shaftTopY - 0.65;
  const machineBeamA = new THREE.Mesh(new THREE.BoxGeometry(w + 0.24, 0.2, 0.16), darkSteelMat);
  machineBeamA.position.set(0, beamY, 0.08);
  const machineBeamB = new THREE.Mesh(new THREE.BoxGeometry(w + 0.24, 0.2, 0.16), darkSteelMat);
  machineBeamB.position.set(0, beamY, -0.34);
  machineGroup.add(machineBeamA, machineBeamB);

  // Gearless MRL traction motor housing
  const motorHousing = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.32, 0.44, 24),
    darkSteelMat
  );
  motorHousing.rotation.z = Math.PI / 2;
  motorHousing.position.set(-0.34, beamY + 0.36, -0.14);
  motorHousing.castShadow = true;
  machineGroup.add(motorHousing);

  // Amber motor status band
  const motorBand = new THREE.Mesh(
    new THREE.CylinderGeometry(0.326, 0.326, 0.06, 24),
    amberAccentMat
  );
  motorBand.rotation.z = Math.PI / 2;
  motorBand.position.set(-0.26, beamY + 0.36, -0.14);
  machineGroup.add(motorBand);

  // Grooved Drive Sheave (rotates proportionally to cab travel)
  const sheaveRadius = 0.3;
  const sheavePivot = new THREE.Group();
  sheavePivot.position.set(0.08, beamY + 0.36, -0.14);
  const sheaveBody = new THREE.Mesh(
    new THREE.CylinderGeometry(sheaveRadius, sheaveRadius, 0.18, 28),
    railSteelMat
  );
  sheaveBody.rotation.z = Math.PI / 2;
  sheavePivot.add(sheaveBody);

  // Visual spokes / bolts on sheave face so rotation is immediately readable
  const spokeMat = darkSteelMat;
  for (let s = 0; s < 6; s++) {
    const angle = (s / 6) * Math.PI * 2;
    const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.04, sheaveRadius * 1.6), spokeMat);
    spoke.rotation.x = angle;
    sheavePivot.add(spoke);
  }
  const hubCap = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.22, 16), amberAccentMat);
  hubCap.rotation.z = Math.PI / 2;
  sheavePivot.add(hubCap);
  machineGroup.add(sheavePivot);

  // Hoist ropes (3 parallel steel wire ropes cab <-> sheave <-> counterweight)
  const ropeOffsets = [-0.055, 0, 0.055];
  const cabRopeMeshes: THREE.Mesh[] = [];
  const cwtRopeMeshes: THREE.Mesh[] = [];
  const ropeGeo = new THREE.CylinderGeometry(0.0085, 0.0085, 1, 8);
  ropeOffsets.forEach((rx) => {
    const rCab = new THREE.Mesh(ropeGeo, ropeMat);
    rCab.position.set(0.08 + rx, 0, 0.05);
    const rCwt = new THREE.Mesh(ropeGeo, ropeMat);
    rCwt.position.set(0.08 + rx, 0, cwtZ);
    machineGroup.add(rCab, rCwt);
    cabRopeMeshes.push(rCab);
    cwtRopeMeshes.push(rCwt);
  });

  // --- 6. COUNTERWEIGHT ASSEMBLY ---
  const counterweightGroup = new THREE.Group();
  root.add(counterweightGroup);
  const cwtH = 1.95;
  const cwtFrameW = cwtRailSpan - 0.06;

  const cwtStileGeo = new THREE.BoxGeometry(0.055, cwtH, 0.14);
  const cwtLeft = new THREE.Mesh(cwtStileGeo, darkSteelMat);
  cwtLeft.position.x = -cwtFrameW / 2;
  const cwtRight = new THREE.Mesh(cwtStileGeo, darkSteelMat);
  cwtRight.position.x = cwtFrameW / 2;
  const cwtTop = new THREE.Mesh(new THREE.BoxGeometry(cwtFrameW + 0.08, 0.1, 0.16), darkSteelMat);
  cwtTop.position.y = cwtH / 2;
  const cwtBot = new THREE.Mesh(new THREE.BoxGeometry(cwtFrameW + 0.08, 0.1, 0.16), amberAccentMat);
  cwtBot.position.y = -cwtH / 2;
  counterweightGroup.add(cwtLeft, cwtRight, cwtTop, cwtBot);

  // Stacked cast iron filler blocks
  const blockCount = 7;
  const blockH = (cwtH - 0.34) / blockCount;
  for (let b = 0; b < blockCount; b++) {
    const block = new THREE.Mesh(
      new THREE.BoxGeometry(cwtFrameW - 0.07, blockH - 0.02, 0.11),
      b % 2 === 0 ? galvanizedMat : darkSteelMat
    );
    block.position.y = -cwtH / 2 + 0.18 + b * blockH + blockH / 2;
    counterweightGroup.add(block);
  }
  counterweightGroup.position.set(0, 0, cwtZ);

  // --- 7. COMPOSITE STAINLESS-STEEL ELEVATOR CABIN ---
  const cabGroup = new THREE.Group();
  root.add(cabGroup);

  const cabW = Math.max(1.05, w - 0.36);
  const cabD = Math.max(1.1, d - 0.62);
  const cabH = Math.min(2.45, flH - 0.48);

  // Under-car safety beam & platform
  const platform = new THREE.Mesh(new THREE.BoxGeometry(cabW + 0.06, 0.14, cabD + 0.06), darkSteelMat);
  platform.position.y = -0.07;
  platform.castShadow = true;
  cabGroup.add(platform);

  // Honed dark granite floor inside cab
  const cabFloor = new THREE.Mesh(new THREE.BoxGeometry(cabW - 0.04, 0.03, cabD - 0.04), cabGraniteMat);
  cabFloor.position.y = 0.015;
  cabFloor.receiveShadow = true;
  cabGroup.add(cabFloor);

  // Car sling uprights + crosshead beam + guide shoes hugging the T-rails
  const uprightGeo = new THREE.BoxGeometry(0.08, cabH + 0.45, 0.14);
  const uprightL = new THREE.Mesh(uprightGeo, darkSteelMat);
  uprightL.position.set(-cabW / 2 - 0.05, cabH / 2 + 0.08, 0.02);
  const uprightR = new THREE.Mesh(uprightGeo, darkSteelMat);
  uprightR.position.set(cabW / 2 + 0.05, cabH / 2 + 0.08, 0.02);
  const crosshead = new THREE.Mesh(new THREE.BoxGeometry(cabW + 0.24, 0.16, 0.2), darkSteelMat);
  crosshead.position.set(0, cabH + 0.26, 0.02);
  const hitchBlock = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.12, 0.16), amberAccentMat);
  hitchBlock.position.set(0.08, cabH + 0.4, 0.02);
  cabGroup.add(uprightL, uprightR, crosshead, hitchBlock);

  // Guide shoes (top & bottom left/right hugging rails)
  const shoeGeo = new THREE.BoxGeometry(0.11, 0.15, 0.11);
  [
    [-cabW / 2 - 0.09, 0.05],
    [cabW / 2 + 0.09, 0.05],
    [-cabW / 2 - 0.09, cabH + 0.2],
    [cabW / 2 + 0.09, cabH + 0.2],
  ].forEach(([sx, sy]) => {
    const shoe = new THREE.Mesh(shoeGeo, amberAccentMat);
    shoe.position.set(sx, sy, 0.02);
    cabGroup.add(shoe);
  });

  // Brushed stainless steel cab shell walls (left, right, rear)
  const cabShellWallMeshes: THREE.Mesh[] = [];
  const wallThick = 0.04;
  const cabLeftWall = new THREE.Mesh(new THREE.BoxGeometry(wallThick, cabH, cabD), brushedSteelMat);
  cabLeftWall.position.set(-cabW / 2 + wallThick / 2, cabH / 2, 0);
  const cabRightWall = new THREE.Mesh(new THREE.BoxGeometry(wallThick, cabH, cabD), brushedSteelMat);
  cabRightWall.position.set(cabW / 2 - wallThick / 2, cabH / 2, 0);
  const cabRearWall = new THREE.Mesh(new THREE.BoxGeometry(cabW, cabH, wallThick), brushedSteelMat);
  cabRearWall.position.set(0, cabH / 2, -cabD / 2 + wallThick / 2);
  cabShellWallMeshes.push(cabLeftWall, cabRightWall, cabRearWall);
  cabGroup.add(cabLeftWall, cabRightWall, cabRearWall);

  // Interior architectural details visible when landing doors open!
  // Rear mirror panel
  const mirrorPanel = new THREE.Mesh(
    new THREE.BoxGeometry(cabW * 0.56, cabH * 0.52, 0.015),
    mirrorMat
  );
  mirrorPanel.position.set(0, cabH * 0.58, -cabD / 2 + 0.055);
  cabGroup.add(mirrorPanel);

  // Tubular stainless handrail along rear wall
  const railBar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.022, 0.022, cabW * 0.72, 12),
    railSteelMat
  );
  railBar.rotation.z = Math.PI / 2;
  railBar.position.set(0, 0.92, -cabD / 2 + 0.13);
  cabGroup.add(railBar);

  // Car Operating Panel (COP) with live floor-position amber display
  const copBack = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 0.95, 0.025),
    darkSteelMat
  );
  copBack.position.set(cabW * 0.34, 1.28, cabD / 2 - 0.1);
  const copScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 0.07), copDisplayMat);
  copScreen.position.set(cabW * 0.34, 1.62, cabD / 2 - 0.085);
  cabGroup.add(copBack, copScreen);

  // Recessed LED ceiling canopy inside cabin
  const ceilingSlab = new THREE.Mesh(new THREE.BoxGeometry(cabW, 0.08, cabD), darkSteelMat);
  ceilingSlab.position.set(0, cabH, 0);
  const ledPanel = new THREE.Mesh(
    new THREE.PlaneGeometry(cabW * 0.68, cabD * 0.68),
    ceilingLedMat
  );
  ledPanel.rotation.x = Math.PI / 2;
  ledPanel.position.set(0, cabH - 0.045, 0);
  cabGroup.add(ceilingSlab, ledPanel);

  // Warm interior point light illuminating stainless interior when doors open
  const cabInteriorLight = new THREE.PointLight(0xffe1ad, 3.8, 5.5, 1.8);
  cabInteriorLight.position.set(0, cabH - 0.25, 0.1);
  cabGroup.add(cabInteriorLight);

  // Center-opening inner car doors
  const carDoorPanelW = doorOpeningW / 2 - 0.01;
  const carDoorH = Math.min(doorOpeningH, cabH - 0.08);
  const carDoorGeo = new THREE.BoxGeometry(carDoorPanelW, carDoorH, 0.032);
  const carDoorL = new THREE.Mesh(carDoorGeo, brushedSteelMat);
  const carDoorR = new THREE.Mesh(carDoorGeo, brushedSteelMat);
  carDoorL.position.set(-doorOpeningW / 4, carDoorH / 2, cabD / 2 + 0.018);
  carDoorR.position.set(doorOpeningW / 4, carDoorH / 2, cabD / 2 + 0.018);
  cabGroup.add(carDoorL, carDoorR);

  // Offset cab slightly forward so rear aligns neatly behind center opening
  cabGroup.position.set(0, 0, 0.03);

  // --- 8. LASER PLUMB ALIGNMENT AXIS & INSPECTION PINS ---
  const laserGroup = new THREE.Group();
  root.add(laserGroup);
  const laserCoords = [
    [-w / 2 + 0.09, 0.09],
    [w / 2 - 0.09, 0.09],
    [0, -d / 2 + 0.18],
  ];
  laserCoords.forEach(([lx, lz]) => {
    const lineGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(lx, -pit + 0.1, lz),
      new THREE.Vector3(lx, shaftTopY, lz),
    ]);
    laserGroup.add(new THREE.Line(lineGeo, laserLineMat));
  });

  const inspectionPoints = [
    new THREE.Vector3(0.08, beamY + 0.36, -0.14), // Traction Drive Sheave
    new THREE.Vector3(-w / 2 + 0.09, flH * 1.4, 0.05), // Guide Rail Bracket
    new THREE.Vector3(0, -pit + 0.48, 0), // Pit Oil Buffers
    new THREE.Vector3(0, flH + doorOpeningH * 0.5, d / 2 + 0.1), // Landing Door Interlock
  ];

  const pinMeshes: THREE.Mesh[] = inspectionPoints.map((pt) => {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.025, 10, 24), inspectionPinMat);
    ring.position.copy(pt);
    laserGroup.add(ring);
    return ring;
  });

  // Reusable math trackers
  const _wStart = new THREE.Vector3();
  const _wEnd = new THREE.Vector3();
  const _dStart = new THREE.Vector3();
  const _dEnd = new THREE.Vector3();
  const _pTop = new THREE.Vector3();
  const _pBot = new THREE.Vector3();
  const _oBot = new THREE.Vector3();
  const _oTop = new THREE.Vector3();
  const _tBot = new THREE.Vector3();
  const _tTop = new THREE.Vector3();
  const _tmpColor = new THREE.Color();
  const _modernColor = new THREE.Color(0xd4d8df);
  const _legacyColor = new THREE.Color(0x886c57);

  let prevCabY = 0;

  const update = (state: ElevatorKinematicsState) => {
    const cp = THREE.MathUtils.clamp(state.cabProgress, 0, 1);
    const doorOpen = THREE.MathUtils.clamp(state.doorOpen, 0, 1);
    const build = THREE.MathUtils.clamp(state.buildProgress ?? 1, 0, 1);
    const wire = THREE.MathUtils.clamp(state.wireframeBlend ?? 0, 0, 1);
    const mod = THREE.MathUtils.clamp(state.modernizationBlend ?? 1, 0, 1);
    const insp = THREE.MathUtils.clamp(state.inspectionHighlight ?? 0, 0, 1);
    const cutaway = state.cutaway ?? true;

    // 1. Cab vertical position & proportional counterweight travel (exact mirror physics!)
    const cabY = cp * totalTravel;
    const cwtY = (1 - cp) * totalTravel + cwtH * 0.5 + 0.15;
    cabGroup.position.y = cabY;
    counterweightGroup.position.y = cwtY;

    // 2. Drive sheave angular rotation directly tied to travel distance / sheaveRadius
    const sheaveAngle = cabY / sheaveRadius;
    sheavePivot.rotation.x = sheaveAngle;

    // 3. Dynamic hoist ropes anchored cleanly between cab hitch, sheave, and counterweight
    const sheaveTopY = beamY + 0.36;
    const cabHitchY = cabY + cabH + 0.4;
    const cwtHitchY = cwtY + cwtH * 0.5 + 0.05;
    const cabRopeLen = Math.max(0.15, sheaveTopY - cabHitchY);
    const cwtRopeLen = Math.max(0.15, sheaveTopY - cwtHitchY);

    cabRopeMeshes.forEach((m) => {
      m.scale.y = cabRopeLen;
      m.position.y = cabHitchY + cabRopeLen / 2;
    });
    cwtRopeMeshes.forEach((m) => {
      m.scale.y = cwtRopeLen;
      m.position.y = cwtHitchY + cwtRopeLen / 2;
    });

    // 4. Synchronized floor display canvas update
    const estFloorNum = Math.min(displayFloors, Math.max(1, Math.round(cp * (displayFloors - 1)) + 1));
    const dir: 'up' | 'down' | 'idle' =
      Math.abs(cabY - prevCabY) < 0.002 ? 'idle' : cabY > prevCabY ? 'up' : 'down';
    prevCabY = cabY;
    textures.updateFloorDisplay(String(estFloorNum).padStart(2, '0'), dir);

    // 5. Center-opening door slide kinematics
    const slideDist = (doorOpeningW * 0.44) * doorOpen;
    carDoorL.position.x = -doorOpeningW / 4 - slideDist;
    carDoorR.position.x = doorOpeningW / 4 + slideDist;

    const targetFloorIdx =
      state.doorFloorIndex !== undefined
        ? state.doorFloorIndex
        : Math.round(cp * (displayFloors - 1));
    landingDoorPairs.forEach((pair, idx) => {
      const openAmt = idx === targetFloorIdx ? slideDist : 0;
      pair.left.position.x = -pair.baseX - openAmt;
      pair.right.position.x = pair.baseX + openAmt;
    });

    // 6. Construction build sequence gating
    pitGroup.visible = state.showPitFoundation !== false;
    floorSlabsGroup.visible = state.showBuildingSlabs !== false && build > 0.14;

    wallSegments.forEach((seg, idx) => {
      const segStart = 0.06 + (idx / wallSegments.length) * 0.44;
      const segEnd = segStart + 0.12;
      const t = THREE.MathUtils.smoothstep(build, segStart, segEnd);
      seg.visible = t > 0.01;
      seg.scale.y = Math.max(0.01, t);
    });

    const railT = THREE.MathUtils.smoothstep(build, 0.34, 0.64);
    railsGroup.visible = railT > 0.01;
    railsGroup.scale.y = Math.max(0.01, railT);
    railsGroup.position.y = -pit * (1 - railT);

    const mechT = THREE.MathUtils.smoothstep(build, 0.56, 0.84);
    cabGroup.visible = mechT > 0.02;
    counterweightGroup.visible = mechT > 0.02;
    machineGroup.visible = mechT > 0.02;
    landingDoorsGroup.visible = build > 0.72;

    // 7. Cutaway control
    cutawayMeshes.forEach((m) => {
      m.visible = !cutaway;
    });
    frontGlassPanels.forEach((m) => {
      m.visible = !cutaway && state.showBuildingSlabs !== false;
    });

    // 8. Wireframe / blueprint transition
    wireframeLineMat.opacity = THREE.MathUtils.lerp(0.08, 0.92, wire);
    blueprintEdgeMat.opacity = THREE.MathUtils.lerp(0.08, 0.58, wire);
    const solidFade = THREE.MathUtils.lerp(1, 0.14, wire);
    allSolidMats.forEach(({ mat, baseOpacity }) => {
      const nextOp = baseOpacity * solidFade;
      const needTrans = nextOp < 0.99;
      if (mat.transparent !== needTrans) {
        mat.transparent = needTrans;
        mat.depthWrite = !needTrans;
        mat.needsUpdate = true;
      }
      mat.opacity = nextOp;
    });
    concreteMaterials.forEach((m) => {
      m.wireframe = wire > 0.85;
    });

    // 9. Modernization before/after finish blend
    _tmpColor.copy(_legacyColor).lerp(_modernColor, mod);
    cabShellWallMeshes.forEach((m) => {
      m.material = mod < 0.35 ? legacyCabMat : brushedSteelMat;
    });
    brushedSteelMat.color.copy(_tmpColor);
    brushedSteelMat.roughness = THREE.MathUtils.lerp(0.58, 0.24, mod);
    ceilingLedMat.emissiveIntensity = THREE.MathUtils.lerp(0.45, 2.2, mod);
    cabInteriorLight.intensity = THREE.MathUtils.lerp(1.2, 4.0, mod);

    // 10. Inspection & laser plumb highlight
    laserLineMat.opacity = insp * 0.95;
    inspectionPinMat.opacity = insp * 0.92;
    pinMeshes.forEach((pm) => {
      pm.visible = insp > 0.05;
    });
  };

  const getDimensionAnchors = () => {
    _wStart.set(-w / 2, -pit - 0.15, d / 2 + 0.55);
    _wEnd.set(w / 2, -pit - 0.15, d / 2 + 0.55);
    _dStart.set(w / 2 + 0.55, -pit - 0.15, -d / 2);
    _dEnd.set(w / 2 + 0.55, -pit - 0.15, d / 2);
    _pTop.set(-w / 2 - 0.65, 0, d / 2 + 0.35);
    _pBot.set(-w / 2 - 0.65, -pit, d / 2 + 0.35);
    _oBot.set(-w / 2 - 0.65, totalTravel, d / 2 + 0.35);
    _oTop.set(-w / 2 - 0.65, shaftTopY, d / 2 + 0.35);
    _tBot.set(w / 2 + 0.72, 0, 0);
    _tTop.set(w / 2 + 0.72, totalTravel, 0);
    return {
      widthStart: _wStart,
      widthEnd: _wEnd,
      depthStart: _dStart,
      depthEnd: _dEnd,
      pitTop: _pTop,
      pitBottom: _pBot,
      overheadBottom: _oBot,
      overheadTop: _oTop,
      travelBottom: _tBot,
      travelTop: _tTop,
    };
  };

  // Initialize default resting state
  update({
    cabProgress: 0.25,
    doorOpen: 0,
    buildProgress: 1,
    wireframeBlend: 0,
    cutaway: true,
    modernizationBlend: 1,
    inspectionHighlight: 0,
    showBuildingSlabs: true,
    showPitFoundation: true,
  });

  return {
    root,
    dims,
    totalTravel,
    totalHeight,
    pitDepth: pit,
    overhead,
    width: w,
    depth: d,
    floorHeight: flH,
    cabGroup,
    sheavePivot,
    counterweightGroup,
    cabInteriorLight,
    inspectionPoints,
    update,
    getDimensionAnchors,
    dispose: () => {
      root.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        if (mesh.geometry) mesh.geometry.dispose();
      });
      concreteMat.dispose();
      concreteCutMat.dispose();
      darkSteelMat.dispose();
      railSteelMat.dispose();
      galvanizedMat.dispose();
      brushedSteelMat.dispose();
      legacyCabMat.dispose();
      amberAccentMat.dispose();
      cabGraniteMat.dispose();
      ceilingLedMat.dispose();
      mirrorMat.dispose();
      ropeMat.dispose();
      glassDoorMat.dispose();
      wireframeLineMat.dispose();
      blueprintEdgeMat.dispose();
      laserLineMat.dispose();
      inspectionPinMat.dispose();
      copDisplayMat.dispose();
      collarMat.dispose();
      shadowMat.dispose();
    },
  };
}
