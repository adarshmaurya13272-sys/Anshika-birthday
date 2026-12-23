import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

interface GiftBox3DProps {
  isOpen: boolean;
  onToggleOpen: () => void;
  motionActive: boolean;
}

/**
 * Procedural silk-linen paper texture so the pastel gift box reads tactile
 * and crafted up close without fetching any external image asset.
 */
function createPaperTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#fde6ed';
  ctx.fillRect(0, 0, size, size);

  // Subtle cross-hatch linen weave
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.24)';
  ctx.lineWidth = 1;
  for (let i = 0; i < size; i += 6) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, size);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(size, i);
    ctx.stroke();
  }

  // Fine pearlescent flecks
  for (let i = 0; i < 600; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const a = 0.05 + Math.random() * 0.13;
    ctx.fillStyle = i % 2 === 0 ? `rgba(255,255,255,${a})` : `rgba(218,158,180,${a * 0.65})`;
    ctx.fillRect(x, y, 2, 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Soft studio contact shadow underneath the gift box */
function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(size / 2, size / 2, 16, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(112, 56, 80, 0.34)');
  grad.addColorStop(0.5, 'rgba(138, 76, 102, 0.16)');
  grad.addColorStop(1, 'rgba(138, 76, 102, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  return new THREE.CanvasTexture(canvas);
}

/** Builds a true flat satin ribbon loop (not a round tube!) along a lush arch */
function createFlatRibbonLoop(length: number, height: number, width: number): THREE.BufferGeometry {
  const segs = 36;
  const positions: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i <= segs; i++) {
    const t = (i / segs) * Math.PI * 2;
    const u = (1 - Math.cos(t)) * 0.5; // 0 at knot -> 1 at outer arch tip -> 0 at knot
    const x = u * length;
    const y = Math.sin(u * Math.PI) * height + Math.sin(t) * 0.045;
    // Ribbon pinches nicely near the center knot and flares smoothly at the outer curve
    const halfW = width * (0.36 + 0.64 * Math.sin(u * Math.PI * 0.92));

    positions.push(x, y, -halfW);
    positions.push(x, y, halfW);
  }

  for (let i = 0; i < segs; i++) {
    const a = i * 2;
    const b = a + 1;
    const c = a + 2;
    const d = a + 3;
    indices.push(a, b, c, b, d, c);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/** Feathered vertical fade texture for volumetric light beam rising from the open gift */
function createLightBeamTexture(): THREE.CanvasTexture {
  const w = 16;
  const h = 128;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createLinearGradient(0, h, 0, 0);
  grad.addColorStop(0, 'rgba(255, 236, 186, 0.95)');
  grad.addColorStop(0.45, 'rgba(255, 238, 200, 0.42)');
  grad.addColorStop(1, 'rgba(255, 245, 224, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);
  return new THREE.CanvasTexture(canvas);
}

/** Builds a draped, v-notched swallowtail satin ribbon tail lying cleanly on top of the lid with zero clipping */
function createSwallowtailRibbon(side: 1 | -1): THREE.BufferGeometry {
  const segs = 16;
  const positions: number[] = [];
  const indices: number[] = [];
  const halfW = 0.092;

  for (let i = 0; i <= segs; i++) {
    const u = i / segs;
    const x = side * (0.04 + u * 0.44 + Math.sin(u * Math.PI) * 0.055);
    const z = 0.08 + u * 0.88;
    // Stay gently lifted cleanly above the lid surface (lid top is y = 0 in bowGroup)
    const y = 0.09 - u * 0.052 + Math.sin(u * Math.PI) * 0.032;

    const w = halfW * (0.85 + 0.32 * u);
    const dx = -0.35;
    const dz = 0.94;
    positions.push(x - dx * w * side, y, z - dz * w * 0.12);
    positions.push(x + dx * w * side, y, z + dz * w * 0.12);
  }

  // Crisp shallow v-notch swallowtail tip resting on the lid top
  const lastU = 1.0;
  const tipX = side * (0.04 + lastU * 0.44) * 0.92;
  const tipZ = 0.08 + lastU * 0.88 - 0.11;
  const tipY = 0.09 - lastU * 0.052;
  const notchIdx = (segs + 1) * 2;
  positions.push(tipX, tipY, tipZ);

  for (let i = 0; i < segs - 1; i++) {
    const a = i * 2;
    const b = a + 1;
    const c = a + 2;
    const d = a + 3;
    indices.push(a, b, c, b, d, c);
  }
  const endL = (segs - 1) * 2;
  const endR = endL + 1;
  const tipL = segs * 2;
  const tipR = tipL + 1;
  indices.push(endL, tipL, notchIdx, endR, notchIdx, tipR, endL, notchIdx, endR);

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

export function GiftBox3D({ isOpen, onToggleOpen, motionActive }: GiftBox3DProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const openTargetRef = useRef(isOpen ? 1 : 0);
  const motionRef = useRef(motionActive);
  const onToggleRef = useRef(onToggleOpen);
  const [webglError, setWebglError] = useState(false);

  useEffect(() => {
    openTargetRef.current = isOpen ? 1 : 0;
  }, [isOpen]);

  useEffect(() => {
    motionRef.current = motionActive;
  }, [motionActive]);

  useEffect(() => {
    onToggleRef.current = onToggleOpen;
  }, [onToggleOpen]);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'default',
      });
    } catch {
      setWebglError(true);
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 45);
    camera.position.set(0.32, 2.55, 6.7);
    camera.lookAt(0, 0.25, 0);

    // Warm studio lighting
    scene.add(new THREE.HemisphereLight('#fff9fb', '#dfd0f3', 1.48));

    const key = new THREE.DirectionalLight('#fff5ee', 1.85);
    key.position.set(4.5, 7.5, 5.5);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.camera.near = 1;
    key.shadow.camera.far = 20;
    key.shadow.radius = 4;
    key.shadow.bias = -0.0008;
    scene.add(key);

    const pinkRim = new THREE.DirectionalLight('#f4b4ca', 1.15);
    pinkRim.position.set(-5, 3.2, -3);
    scene.add(pinkRim);

    const lavenderRim = new THREE.DirectionalLight('#cbb7f2', 0.95);
    lavenderRim.position.set(4, 1.2, -5);
    scene.add(lavenderRim);

    const innerGlowLight = new THREE.PointLight('#ffdda8', 0, 7.5, 1.5);
    innerGlowLight.position.set(0, 0.52, 0);
    scene.add(innerGlowLight);

    // Soft grounded contact shadow texture
    const contactShadowTex = createContactShadowTexture();
    const contactShadow = new THREE.Mesh(
      new THREE.PlaneGeometry(3.6, 3.6),
      new THREE.MeshBasicMaterial({
        map: contactShadowTex,
        transparent: true,
        opacity: 0.72,
        depthWrite: false,
      }),
    );
    contactShadow.rotation.x = -Math.PI / 2;
    contactShadow.position.y = -1.03;
    scene.add(contactShadow);

    // Subtle soft aura halo ring
    const auraGeo = new THREE.RingGeometry(1.18, 1.78, 64);
    const auraMat = new THREE.MeshBasicMaterial({
      color: '#f5ccd9',
      transparent: true,
      opacity: 0.34,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const auraRing = new THREE.Mesh(auraGeo, auraMat);
    auraRing.rotation.x = -Math.PI / 2;
    auraRing.position.y = -1.01;
    scene.add(auraRing);

    // Materials
    const paperTexture = createPaperTexture();
    const boxMat = new THREE.MeshPhysicalMaterial({
      map: paperTexture,
      color: '#fce0e9',
      roughness: 0.6,
      metalness: 0.03,
      clearcoat: 0.2,
      clearcoatRoughness: 0.5,
    });

    const innerWallMat = new THREE.MeshStandardMaterial({
      color: '#fff6f0',
      roughness: 0.74,
      metalness: 0.02,
      side: THREE.DoubleSide,
    });

    const ribbonMat = new THREE.MeshPhysicalMaterial({
      color: '#d96c91',
      emissive: '#8f3353',
      emissiveIntensity: 0.06,
      roughness: 0.22,
      metalness: 0.14,
      clearcoat: 0.85,
      clearcoatRoughness: 0.16,
      sheen: 1.0,
      sheenColor: new THREE.Color('#ffe0ea'),
      sheenRoughness: 0.26,
      side: THREE.DoubleSide,
    });

    const goldTrimMat = new THREE.MeshStandardMaterial({
      color: '#eed095',
      roughness: 0.24,
      metalness: 0.82,
      emissive: '#c89b4b',
      emissiveIntensity: 0.14,
    });

    const giftRoot = new THREE.Group();
    giftRoot.position.y = -0.15;
    scene.add(giftRoot);

    const boxSize = 1.92;
    const boxHeight = 1.5;
    const wallThick = 0.095;

    // Hollow base box with crisp cream inner walls
    const baseGroup = new THREE.Group();
    giftRoot.add(baseGroup);

    const floor = new THREE.Mesh(new THREE.BoxGeometry(boxSize, wallThick, boxSize), innerWallMat);
    floor.position.y = -boxHeight / 2 + wallThick / 2 - 0.12;
    floor.castShadow = true;
    floor.receiveShadow = true;
    baseGroup.add(floor);

    const wallFBGeo = new THREE.BoxGeometry(boxSize, boxHeight, wallThick);
    const wallLRGeo = new THREE.BoxGeometry(wallThick, boxHeight, boxSize - wallThick * 2);

    const frontWall = new THREE.Mesh(wallFBGeo, boxMat);
    frontWall.position.set(0, -0.12, boxSize / 2 - wallThick / 2);
    const backWall = new THREE.Mesh(wallFBGeo, boxMat);
    backWall.position.set(0, -0.12, -boxSize / 2 + wallThick / 2);
    const leftWall = new THREE.Mesh(wallLRGeo, boxMat);
    leftWall.position.set(-boxSize / 2 + wallThick / 2, -0.12, 0);
    const rightWall = new THREE.Mesh(wallLRGeo, boxMat);
    rightWall.position.set(boxSize / 2 - wallThick / 2, -0.12, 0);
    [frontWall, backWall, leftWall, rightWall].forEach((w) => {
      w.castShadow = true;
      w.receiveShadow = true;
      baseGroup.add(w);
    });

    // Clean inner cream liner panels + upper gold lip collar
    const linerGeo = new THREE.PlaneGeometry(boxSize - wallThick * 2.04, boxHeight - 0.1);
    const liners: Array<{ p: [number, number, number]; r: [number, number, number] }> = [
      { p: [0, -0.12, -boxSize / 2 + wallThick + 0.008], r: [0, 0, 0] },
      { p: [0, -0.12, boxSize / 2 - wallThick - 0.008], r: [0, Math.PI, 0] },
      { p: [-boxSize / 2 + wallThick + 0.008, -0.12, 0], r: [0, Math.PI / 2, 0] },
      { p: [boxSize / 2 - wallThick - 0.008, -0.12, 0], r: [0, -Math.PI / 2, 0] },
    ];
    liners.forEach(({ p, r }) => {
      const m = new THREE.Mesh(linerGeo, innerWallMat);
      m.position.set(...p);
      m.rotation.set(...r);
      baseGroup.add(m);
    });

    // Crisp gold base trim
    const baseTrim = new THREE.Mesh(
      new THREE.BoxGeometry(boxSize + 0.03, 0.06, boxSize + 0.03),
      goldTrimMat,
    );
    baseTrim.position.y = -0.12 - boxHeight / 2 + 0.03;
    baseGroup.add(baseTrim);

    // Exterior-only satin ribbons so hollow interior stays pristine when open
    const ribbonW = 0.28;
    const ribThick = 0.026;
    const outerHalf = boxSize / 2 + ribThick / 2 + 0.003;
    const rFront = new THREE.Mesh(new THREE.BoxGeometry(ribbonW, boxHeight + 0.01, ribThick), ribbonMat);
    rFront.position.set(0, -0.12, outerHalf);
    const rBack = new THREE.Mesh(new THREE.BoxGeometry(ribbonW, boxHeight + 0.01, ribThick), ribbonMat);
    rBack.position.set(0, -0.12, -outerHalf);
    const rLeft = new THREE.Mesh(new THREE.BoxGeometry(ribThick, boxHeight + 0.01, ribbonW), ribbonMat);
    rLeft.position.set(-outerHalf, -0.12, 0);
    const rRight = new THREE.Mesh(new THREE.BoxGeometry(ribThick, boxHeight + 0.01, ribbonW), ribbonMat);
    rRight.position.set(outerHalf, -0.12, 0);
    [rFront, rBack, rLeft, rRight].forEach((r) => {
      r.castShadow = true;
      baseGroup.add(r);
    });

    // Warm golden inner light bed + volumetric upward glow cone
    const glowDiscMat = new THREE.MeshBasicMaterial({
      color: '#ffebbf',
      transparent: true,
      opacity: 0,
    });
    const glowDisc = new THREE.Mesh(new THREE.CircleGeometry(0.8, 36), glowDiscMat);
    glowDisc.rotation.x = -Math.PI / 2;
    glowDisc.position.y = 0.44;
    baseGroup.add(glowDisc);

    const beamTex = createLightBeamTexture();
    const beamMat = new THREE.MeshBasicMaterial({
      map: beamTex,
      color: '#ffe8ba',
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const lightBeam = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 0.72, 2.35, 32, 1, true), beamMat);
    lightBeam.position.y = 1.62;
    baseGroup.add(lightBeam);

    // Floating crystalline keepsake star with delicate twin gold orbital rings
    const starGroup = new THREE.Group();
    const starCore = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.28, 0),
      new THREE.MeshPhysicalMaterial({
        color: '#ffedd0',
        emissive: '#f5b868',
        emissiveIntensity: 0.65,
        roughness: 0.12,
        metalness: 0.48,
        clearcoat: 1,
      }),
    );
    const starHaloA = new THREE.Mesh(new THREE.TorusGeometry(0.43, 0.016, 12, 48), goldTrimMat);
    const starHaloB = new THREE.Mesh(new THREE.TorusGeometry(0.54, 0.011, 10, 48), goldTrimMat);
    starHaloB.rotation.y = Math.PI / 2;
    starGroup.add(starCore, starHaloA, starHaloB);
    starGroup.position.set(0, 0.1, 0);
    starGroup.scale.setScalar(0.01);
    baseGroup.add(starGroup);

    // ---- Hinged Lid Pivot along back top edge ----
    const lidSize = boxSize + 0.15;
    const lidHeight = 0.36;
    const hingeY = -0.12 + boxHeight / 2;
    const hingeZ = -lidSize / 2;

    const lidPivot = new THREE.Group();
    lidPivot.position.set(0, hingeY, hingeZ);
    giftRoot.add(lidPivot);

    const lidInner = new THREE.Group();
    lidInner.position.set(0, lidHeight / 2, lidSize / 2);
    lidPivot.add(lidInner);

    const lidMesh = new THREE.Mesh(new THREE.BoxGeometry(lidSize, lidHeight, lidSize), boxMat);
    lidMesh.castShadow = true;
    lidMesh.receiveShadow = true;
    lidInner.add(lidMesh);

    const lidTrim = new THREE.Mesh(
      new THREE.BoxGeometry(lidSize + 0.03, 0.048, lidSize + 0.03),
      goldTrimMat,
    );
    lidTrim.position.y = -lidHeight / 2 + 0.025;
    lidInner.add(lidTrim);

    const lidRibFB = new THREE.Mesh(
      new THREE.BoxGeometry(ribbonW + 0.02, lidHeight + 0.04, lidSize + 0.042),
      ribbonMat,
    );
    const lidRibLR = new THREE.Mesh(
      new THREE.BoxGeometry(lidSize + 0.042, lidHeight + 0.04, ribbonW + 0.02),
      ribbonMat,
    );
    lidRibFB.castShadow = true;
    lidRibLR.castShadow = true;
    lidInner.add(lidRibFB, lidRibLR);

    // ---- Flat sculpted satin florist bow + swallowtail ribbon ends ----
    const bowGroup = new THREE.Group();
    bowGroup.position.set(0, lidHeight / 2 + 0.028, 0);
    lidInner.add(bowGroup);

    const flatLoopWide = createFlatRibbonLoop(0.76, 0.32, 0.16);
    const flatLoopInner = createFlatRibbonLoop(0.54, 0.38, 0.13);

    const loopAngles = [
      { ry: 0.28, rz: 0.08, inner: false },
      { ry: Math.PI - 0.28, rz: 0.08, inner: false },
      { ry: -0.28, rz: 0.08, inner: false },
      { ry: Math.PI + 0.28, rz: 0.08, inner: false },
      { ry: Math.PI / 2 - 0.22, rz: 0.22, inner: true },
      { ry: -Math.PI / 2 + 0.22, rz: 0.22, inner: true },
      { ry: 0.85, rz: 0.3, inner: true },
      { ry: Math.PI - 0.85, rz: 0.3, inner: true },
    ];

    loopAngles.forEach((cfg) => {
      const mesh = new THREE.Mesh(cfg.inner ? flatLoopInner : flatLoopWide, ribbonMat);
      mesh.rotation.set(0, cfg.ry, cfg.rz);
      mesh.castShadow = true;
      bowGroup.add(mesh);
    });

    const knot = new THREE.Mesh(new THREE.SphereGeometry(0.16, 22, 18), ribbonMat);
    knot.scale.set(1.22, 0.78, 1.08);
    knot.position.y = 0.085;
    knot.castShadow = true;
    bowGroup.add(knot);

    const pearl = new THREE.Mesh(new THREE.SphereGeometry(0.052, 16, 16), goldTrimMat);
    pearl.position.set(0, 0.175, 0.04);
    bowGroup.add(pearl);

    const tailL = createSwallowtailRibbon(-1);
    const tailR = createSwallowtailRibbon(1);
    const tailMeshL = new THREE.Mesh(tailL, ribbonMat);
    const tailMeshR = new THREE.Mesh(tailR, ribbonMat);
    tailMeshL.castShadow = true;
    tailMeshR.castShadow = true;
    bowGroup.add(tailMeshL, tailMeshR);

    // Rising golden sparkle particles inside the gift
    const sparkleCount = 96;
    const spPos = new Float32Array(sparkleCount * 3);
    const spVel: Array<{ vy: number; vx: number; vz: number; seed: number }> = [];
    for (let i = 0; i < sparkleCount; i++) {
      spPos[i * 3] = (Math.random() - 0.5) * 1.4;
      spPos[i * 3 + 1] = 0.25 + Math.random() * 0.5;
      spPos[i * 3 + 2] = (Math.random() - 0.5) * 1.4;
      spVel.push({
        vy: 0.009 + Math.random() * 0.02,
        vx: (Math.random() - 0.5) * 0.008,
        vz: (Math.random() - 0.5) * 0.008,
        seed: Math.random() * Math.PI * 2,
      });
    }
    const spGeo = new THREE.BufferGeometry();
    spGeo.setAttribute('position', new THREE.BufferAttribute(spPos, 3));
    const spMat = new THREE.PointsMaterial({
      color: '#ffebbc',
      size: 0.12,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const sparkles = new THREE.Points(spGeo, spMat);
    baseGroup.add(sparkles);

    const resize = () => {
      const w = mount.clientWidth || 360;
      const h = mount.clientHeight || 360;
      camera.aspect = w / h;
      camera.position.z = w < 440 ? 7.7 : 6.75;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
      renderer.domElement.style.width = '100%';
      renderer.domElement.style.height = '100%';
    };
    resize();

    const ro = new ResizeObserver(resize);
    ro.observe(mount);

    // Pause WebGL render loop when offscreen or tab hidden
    let isVisible = true;
    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries.some((entry) => entry.isIntersecting);
      },
      { threshold: 0.04 },
    );
    io.observe(mount);

    let tabHidden = document.hidden;
    const onVisibility = () => {
      tabHidden = document.hidden;
    };
    document.addEventListener('visibilitychange', onVisibility);

    // Pointer hover tilt, tap-to-open, AND horizontal drag-to-orbit!
    const pointer = new THREE.Vector2(0, 0);
    const raycaster = new THREE.Raycaster();
    let isHovered = false;
    let isDragging = false;
    let dragStartX = 0;
    let dragStartY = 0;
    let dragTravel = 0;
    let userOrbitY = 0;

    const domEl = renderer.domElement;

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglError(true);
    };
    domEl.addEventListener('webglcontextlost', onContextLost);

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      dragStartX = e.clientX;
      dragStartY = e.clientY;
      dragTravel = 0;
      domEl.style.cursor = 'grabbing';
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = domEl.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      if (isDragging) {
        const dx = e.clientX - dragStartX;
        const dy = e.clientY - dragStartY;
        dragTravel += Math.hypot(dx, dy);
        userOrbitY += dx * 0.008;
        dragStartX = e.clientX;
        dragStartY = e.clientY;
        return;
      }

      raycaster.setFromCamera(pointer, camera);
      isHovered = raycaster.intersectObject(giftRoot, true).length > 0;
      domEl.style.cursor = isHovered ? 'pointer' : 'grab';
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!isDragging) return;
      isDragging = false;
      domEl.style.cursor = isHovered ? 'pointer' : 'grab';
      // Distinguish gentle tap (< 8px travel) from drag-to-orbit
      if (dragTravel < 8) {
        const rect = domEl.getBoundingClientRect();
        const ndc = new THREE.Vector2(
          ((e.clientX - rect.left) / rect.width) * 2 - 1,
          -((e.clientY - rect.top) / rect.height) * 2 + 1,
        );
        raycaster.setFromCamera(ndc, camera);
        if (raycaster.intersectObject(giftRoot, true).length > 0) {
          onToggleRef.current();
        }
      }
    };

    domEl.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerup', onPointerUp);
    domEl.addEventListener('pointerleave', () => {
      isHovered = false;
    });

    let openProgress = openTargetRef.current;
    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      rafId = window.requestAnimationFrame(animate);
      if (!isVisible || tabHidden) return;

      const t = clock.getElapsedTime();
      const target = openTargetRef.current;
      const lerpSpeed = motionRef.current ? 0.062 : 0.25;
      openProgress += (target - openProgress) * lerpSpeed;

      // Smooth damped back-out overshoot curve for realistic hinged lid physics
      const clamped = Math.min(1, Math.max(0, openProgress));
      const c1 = 1.15;
      const c3 = c1 + 1;
      const lidSpring =
        target === 1 && motionRef.current
          ? 1 + c3 * Math.pow(clamped - 1, 3) + c1 * Math.pow(clamped - 1, 2)
          : 1 - Math.pow(1 - clamped, 3);

      lidPivot.rotation.x = -lidSpring * Math.PI * 0.64;

      // Bow subtly relaxes/lifts as the ribbon lid swings open
      bowGroup.position.y = lidHeight / 2 + 0.028 + Math.sin(clamped * Math.PI) * 0.08;
      bowGroup.scale.set(1 + clamped * 0.04, 1 - clamped * 0.04, 1 + clamped * 0.04);

      // Warm volumetric glow + crystal star rising out of the hollow interior
      innerGlowLight.intensity = clamped * 7.2;
      glowDiscMat.opacity = clamped * 0.72;
      beamMat.opacity = clamped * (motionRef.current ? 0.14 + Math.sin(t * 2.1) * 0.03 : 0.14);

      const starRise = Math.max(0, (openProgress - 0.16) / 0.84);
      starGroup.position.y = 0.14 + starRise * 1.54 + (motionRef.current ? Math.sin(t * 2.3) * 0.06 : 0);
      starGroup.scale.setScalar(Math.max(0.01, starRise * 1.06));
      starCore.rotation.y = motionRef.current ? t * 1.15 : 0.4;
      starHaloA.rotation.x = motionRef.current ? Math.sin(t * 1.1) * 0.45 + 0.4 : 0.4;
      starHaloB.rotation.z = motionRef.current ? t * 0.75 : 0.2;

      spMat.opacity = clamped * 0.94;
      if (openProgress > 0.05 && motionRef.current) {
        const attr = spGeo.attributes.position as THREE.BufferAttribute;
        for (let i = 0; i < sparkleCount; i++) {
          let x = attr.getX(i) + spVel[i].vx + Math.sin(t * 2 + spVel[i].seed) * 0.0022;
          let y = attr.getY(i) + spVel[i].vy;
          let z = attr.getZ(i) + spVel[i].vz;
          if (y > 2.95) {
            y = 0.35;
            x = (Math.random() - 0.5) * 1.15;
            z = (Math.random() - 0.5) * 1.15;
          }
          attr.setXYZ(i, x, y, z);
        }
        attr.needsUpdate = true;
      }

      // Gently damp user drag orbit back toward hero 3/4 view when released
      if (!isDragging) {
        userOrbitY *= 0.96;
      }

      // Subtle playful anticipation wiggle on hover before opening
      const wiggle = isHovered && !openTargetRef.current && motionRef.current ? Math.sin(t * 8) * 0.018 : 0;

      camera.position.y = 2.55 + clamped * 0.24;
      camera.lookAt(0, 0.22 + clamped * 0.34, 0);

      const targetRotY =
        (motionRef.current ? 0.32 + Math.sin(t * 0.48) * 0.2 : 0.34) + userOrbitY + pointer.x * 0.14;
      const targetRotX = -pointer.y * 0.05;
      giftRoot.rotation.y += (targetRotY - giftRoot.rotation.y) * 0.06;
      giftRoot.rotation.x += (targetRotX - giftRoot.rotation.x) * 0.06;
      giftRoot.rotation.z = wiggle;
      giftRoot.position.y =
        -0.18 + (motionRef.current ? Math.sin(t * 1.3) * 0.052 : 0) + (isHovered && !isOpen ? 0.05 : 0);
      auraMat.opacity = 0.28 + (motionRef.current ? Math.sin(t * 1.4) * 0.08 : 0) + clamped * 0.2;

      renderer.render(scene, camera);
    };

    rafId = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      domEl.removeEventListener('webglcontextlost', onContextLost);
      domEl.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      paperTexture.dispose();
      contactShadowTex.dispose();
      beamTex.dispose();
      flatLoopWide.dispose();
      flatLoopInner.dispose();
      tailL.dispose();
      tailR.dispose();
      spGeo.dispose();
      spMat.dispose();
      auraGeo.dispose();
      auraMat.dispose();
      boxMat.dispose();
      innerWallMat.dispose();
      ribbonMat.dispose();
      goldTrimMat.dispose();
      glowDiscMat.dispose();
      beamMat.dispose();
      renderer.dispose();
      if (domEl.parentNode === mount) {
        mount.removeChild(domEl);
      }
    };
  }, []);

  if (webglError) {
    return (
      <button
        type="button"
        onClick={onToggleOpen}
        className="glass-card mx-auto flex h-72 w-72 flex-col items-center justify-center gap-3 rounded-3xl p-6 text-center"
      >
        <span className="text-5xl" aria-hidden="true">🎁</span>
        <span className="font-serif text-xl text-rose-deep">
          {isOpen ? 'A Wish Just for You' : 'Tap to Open Your Gift'}
        </span>
      </button>
    );
  }

  return (
    <div className="relative mx-auto w-full max-w-[480px]">
      <div
        ref={mountRef}
        role="img"
        aria-label={
          isOpen
            ? 'Open 3D pastel pink birthday gift box glowing with golden light rays, sparkles, and a floating crystal star'
            : 'Closed 3D pastel pink birthday gift box tied with a flat satin rose ribbon bow. Tap to open or drag to rotate.'
        }
        className="relative mx-auto h-[340px] w-full touch-pan-y select-none sm:h-[420px]"
      />
      <p className="mt-1 text-center text-[11px] tracking-wide text-ink-muted/75">
        {isOpen ? 'Drag gently to admire from every side' : 'Drag gently to spin • Tap the bow to unwrap'}
      </p>
    </div>
  );
}

export default GiftBox3D;
