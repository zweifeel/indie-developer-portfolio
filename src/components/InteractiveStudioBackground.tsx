import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { getEffectiveTheme, subscribeThemeChanges, type EffectiveTheme } from '../services/themeService';

/**
 * Clean Interactive Three.js Background
 * Monochrome architectural geometry & fine particles tuned for both Light & Dark schemes.
 * Zero neon, zero distracting color clutter, respects prefers-reduced-motion.
 */
export const InteractiveStudioBackground: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || typeof window === 'undefined') return;

    const prefersReducedMotion =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
    } catch {
      return;
    }

    const width = window.innerWidth || 1280;
    const height = window.innerHeight || 800;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.z = 16;

    const particleCount = 96;
    const positions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 28;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 18;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 10 - 2;
    }
    const moteTex = new THREE.TextureLoader().load('/assets/vfx/studio_mote_4layer.png');
    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const particleMat = new THREE.PointsMaterial({
      color: 0xcbd5e1,
      map: moteTex,
      size: 0.24,
      transparent: true,
      opacity: 0.3,
      blending: THREE.NormalBlending,
      depthWrite: false,
    });
    const points = new THREE.Points(particleGeo, particleMat);
    scene.add(points);

    const geoA = new THREE.IcosahedronGeometry(3.2, 1);
    const wireMatA = new THREE.LineBasicMaterial({ color: 0x3b82f6, transparent: true, opacity: 0.14 });
    const wireA = new THREE.LineSegments(new THREE.WireframeGeometry(geoA), wireMatA);
    wireA.position.set(6.5, 1.8, -4);
    scene.add(wireA);

    const geoB = new THREE.OctahedronGeometry(2.1, 0);
    const wireMatB = new THREE.LineBasicMaterial({ color: 0x64748b, transparent: true, opacity: 0.14 });
    const wireB = new THREE.LineSegments(new THREE.WireframeGeometry(geoB), wireMatB);
    wireB.position.set(-7.0, -2.5, -5);
    scene.add(wireB);

    const applyPalette = (theme: EffectiveTheme) => {
      if (theme === 'light') {
        particleMat.color.setHex(0x64748b);
        particleMat.opacity = 0.22;
        particleMat.blending = THREE.NormalBlending;
        wireMatA.color.setHex(0x2563eb);
        wireMatA.opacity = 0.11;
        wireMatB.color.setHex(0x94a3b8);
        wireMatB.opacity = 0.16;
      } else {
        particleMat.color.setHex(0xcbd5e1);
        particleMat.opacity = 0.32;
        particleMat.blending = THREE.AdditiveBlending;
        wireMatA.color.setHex(0x3b82f6);
        wireMatA.opacity = 0.14;
        wireMatB.color.setHex(0x64748b);
        wireMatB.opacity = 0.14;
      }
      particleMat.needsUpdate = true;
    };

    applyPalette(getEffectiveTheme());
    const unsubTheme = subscribeThemeChanges(({ effective }) => applyPalette(effective));

    let pointerX = 0;
    let pointerY = 0;
    let scrollY = window.scrollY || 0;

    const onPointerMove = (e: PointerEvent) => {
      pointerX = (e.clientX / (window.innerWidth || 1) - 0.5) * 2;
      pointerY = (e.clientY / (window.innerHeight || 1) - 0.5) * 2;
    };
    const onScroll = () => {
      scrollY = window.scrollY || 0;
    };
    const onResize = () => {
      const w = window.innerWidth || 1280;
      const h = window.innerHeight || 800;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });

    let animId = 0;
    const renderFrame = () => {
      if (!prefersReducedMotion) {
        wireA.rotation.y += 0.0018;
        wireA.rotation.x += 0.0009;
        wireB.rotation.y -= 0.0015;
        points.rotation.y += 0.0004;
      }

      camera.position.x += (pointerX * 0.9 - camera.position.x) * 0.04;
      camera.position.y += (-pointerY * 0.6 - scrollY * 0.002 - camera.position.y) * 0.04;
      camera.lookAt(0, 0, -2);

      renderer.render(scene, camera);
      if (!prefersReducedMotion) {
        animId = window.requestAnimationFrame(renderFrame);
      }
    };

    renderFrame();

    return () => {
      unsubTheme();
      if (animId) window.cancelAnimationFrame(animId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      particleGeo.dispose();
      particleMat.dispose();
      wireMatA.dispose();
      wireMatB.dispose();
      moteTex.dispose();
      geoA.dispose();
      geoB.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="fixed inset-0 -z-20 pointer-events-none opacity-80"
    />
  );
};
