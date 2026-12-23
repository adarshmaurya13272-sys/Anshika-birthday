import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

interface FloralScene3DProps {
  active: boolean;
}

function createPetalGeometry(): THREE.ShapeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.bezierCurveTo(0.22, 0.16, 0.34, 0.56, 0.12, 0.86);
  shape.quadraticCurveTo(0, 0.96, -0.12, 0.86);
  shape.bezierCurveTo(-0.34, 0.56, -0.22, 0.16, 0, 0);

  const geo = new THREE.ShapeGeometry(shape, 12);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    // Gentle natural cup curvature
    const curveZ = -Math.pow(x * 1.4, 2) * 0.25 + Math.sin(y * Math.PI * 0.95) * 0.12;
    pos.setZ(i, curveZ);
  }
  geo.computeVertexNormals();
  return geo;
}

function buildBlossom(
  petalGeo: THREE.ShapeGeometry,
  petalMat: THREE.MeshPhysicalMaterial,
  centerMat: THREE.MeshStandardMaterial,
  petalCount = 5,
): THREE.Group {
  const group = new THREE.Group();
  for (let i = 0; i < petalCount; i++) {
    const petal = new THREE.Mesh(petalGeo, petalMat);
    const angle = (i / petalCount) * Math.PI * 2;
    petal.rotation.z = angle;
    petal.rotation.x = -0.34;
    petal.position.set(Math.cos(angle + Math.PI / 2) * 0.06, Math.sin(angle + Math.PI / 2) * 0.06, 0);
    group.add(petal);
  }
  // Soft inner layer of shorter petals for lush depth
  for (let i = 0; i < petalCount; i++) {
    const petal = new THREE.Mesh(petalGeo, petalMat);
    const angle = (i / petalCount) * Math.PI * 2 + Math.PI / petalCount;
    petal.scale.setScalar(0.66);
    petal.rotation.z = angle;
    petal.rotation.x = -0.6;
    petal.position.z = 0.06;
    group.add(petal);
  }
  const core = new THREE.Mesh(new THREE.SphereGeometry(0.14, 14, 14), centerMat);
  core.position.z = 0.1;
  group.add(core);
  return group;
}

export function FloralScene3D({ active }: FloralScene3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
    } catch {
      setFailed(true);
      return;
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 40);
    camera.position.set(0, 0, 8.2);

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(renderer.domElement);

    const ambient = new THREE.HemisphereLight('#fff8fa', '#e5d4f7', 1.55);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight('#fff2f6', 1.45);
    keyLight.position.set(4, 6, 7);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#cbb7f2', 1.1);
    rimLight.position.set(-5, -3, 4);
    scene.add(rimLight);

    const petalGeo = createPetalGeometry();
    const mats = [
      new THREE.MeshPhysicalMaterial({
        color: '#f9cfe0',
        emissive: '#f5c2d6',
        emissiveIntensity: 0.26,
        roughness: 0.4,
        metalness: 0.0,
        transmission: 0.14,
        thickness: 0.28,
        side: THREE.DoubleSide,
      }),
      new THREE.MeshPhysicalMaterial({
        color: '#fff2f6',
        emissive: '#fce4ec',
        emissiveIntensity: 0.22,
        roughness: 0.36,
        metalness: 0.0,
        transmission: 0.16,
        thickness: 0.24,
        side: THREE.DoubleSide,
      }),
      new THREE.MeshPhysicalMaterial({
        color: '#e5d8f9',
        emissive: '#d8c8f2',
        emissiveIntensity: 0.28,
        roughness: 0.42,
        metalness: 0.0,
        transmission: 0.14,
        thickness: 0.28,
        side: THREE.DoubleSide,
      }),
    ];
    const centerMat = new THREE.MeshStandardMaterial({
      color: '#f0cf91',
      roughness: 0.45,
      emissive: '#e8b96a',
      emissiveIntensity: 0.22,
    });

    interface FloatingBloom {
      mesh: THREE.Group;
      basePos: THREE.Vector3;
      rotSpeed: THREE.Vector3;
      phase: number;
      amp: number;
    }

    const specs = [
      { pos: [-4.1, 1.9, -0.5], scale: 1.08, mat: 0, petals: 6 },
      { pos: [4.2, 1.5, -1.0], scale: 1.0, mat: 2, petals: 5 },
      { pos: [-3.6, -2.0, 0.2], scale: 0.86, mat: 1, petals: 5 },
      { pos: [3.8, -1.9, 0.1], scale: 0.94, mat: 0, petals: 6 },
      { pos: [-1.4, 2.7, -2.2], scale: 0.72, mat: 2, petals: 5 },
      { pos: [1.9, -2.8, -1.8], scale: 0.7, mat: 1, petals: 5 },
    ];

    const blooms: FloatingBloom[] = specs.map((s, idx) => {
      const mesh = buildBlossom(petalGeo, mats[s.mat], centerMat, s.petals);
      mesh.position.set(s.pos[0], s.pos[1], s.pos[2]);
      mesh.scale.setScalar(s.scale);
      mesh.rotation.set(0.35 + idx * 0.2, idx * 0.45, idx * 0.6);
      scene.add(mesh);
      return {
        mesh,
        basePos: new THREE.Vector3(s.pos[0], s.pos[1], s.pos[2]),
        rotSpeed: new THREE.Vector3(0.002 + idx * 0.0003, 0.003 + idx * 0.0004, 0.0018),
        phase: idx * 1.15,
        amp: 0.16 + (idx % 3) * 0.08,
      };
    });

    // Soft glowing pollen sparkles
    const particleCount = 65;
    const positions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 11;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 7;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 4 - 0.5;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const pMat = new THREE.PointsMaterial({
      color: '#ffe8d6',
      size: 0.1,
      transparent: true,
      opacity: 0.75,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const pollen = new THREE.Points(pGeo, pMat);
    scene.add(pollen);

    const resize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || 560;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
      renderer.domElement.style.width = '100%';
      renderer.domElement.style.height = '100%';
    };
    resize();

    const ro = new ResizeObserver(resize);
    ro.observe(container);

    const pointer = { x: 0, y: 0 };
    const onPointerMove = (e: PointerEvent) => {
      pointer.x = (e.clientX / window.innerWidth - 0.5) * 2;
      pointer.y = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    let visible = true;
    let tabHidden = document.hidden;
    const io = new IntersectionObserver(
      (entries) => {
        visible = entries.some((entry) => entry.isIntersecting);
      },
      { threshold: 0.05 },
    );
    io.observe(container);

    const onVisibility = () => {
      tabHidden = document.hidden;
    };
    document.addEventListener('visibilitychange', onVisibility);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setFailed(true);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);

    let rafId = 0;
    const clock = new THREE.Clock();

    const renderStatic = () => {
      renderer.render(scene, camera);
    };

    if (!active) {
      renderStatic();
    } else {
      const animate = () => {
        rafId = window.requestAnimationFrame(animate);
        if (!visible || tabHidden) return;
        const t = clock.getElapsedTime();

        camera.position.x += (pointer.x * 0.48 - camera.position.x) * 0.035;
        camera.position.y += (-pointer.y * 0.34 - camera.position.y) * 0.035;
        camera.lookAt(0, 0, 0);

        for (const b of blooms) {
          b.mesh.position.y = b.basePos.y + Math.sin(t * 0.8 + b.phase) * b.amp;
          b.mesh.rotation.x += b.rotSpeed.x;
          b.mesh.rotation.y += b.rotSpeed.y;
          b.mesh.rotation.z += b.rotSpeed.z;
        }

        pollen.rotation.y = t * 0.04;
        renderer.render(scene, camera);
      };
      rafId = window.requestAnimationFrame(animate);
    }

    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      window.removeEventListener('pointermove', onPointerMove);
      petalGeo.dispose();
      pGeo.dispose();
      pMat.dispose();
      mats.forEach((m) => m.dispose());
      centerMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [active]);

  if (failed) return null;

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 opacity-90"
    />
  );
}

export default FloralScene3D;
