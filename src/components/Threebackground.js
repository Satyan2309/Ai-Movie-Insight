'use client';

import { useEffect, useRef } from 'react';

/**
 * ThreeBackground — A Three.js scene with:
 * - Floating gold/white particles forming a star field
 * - Mouse parallax: scene subtly tilts toward the cursor
 * - Connected lines between nearby particles (constellation effect)
 * - Gentle camera drift animation
 */
export default function ThreeBackground() {
  const mountRef = useRef(null);

  useEffect(() => {
    let THREE, renderer, scene, camera, animationId;
    let mouseX = 0, mouseY = 0;
    let targetX = 0, targetY = 0;

    async function init() {
      // Dynamic import — keeps Three.js out of the initial JS bundle
      THREE = (await import('three')).default || await import('three');

      const container = mountRef.current;
      if (!container) return;

      const W = container.clientWidth;
      const H = container.clientHeight;

      // ── Scene ──────────────────────────────────────────
      scene = new THREE.Scene();
      camera = new THREE.PerspectiveCamera(60, W / H, 0.1, 2000);
      camera.position.z = 500;

      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      renderer.setSize(W, H);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.setClearColor(0x000000, 0);
      container.appendChild(renderer.domElement);

      // ── Particles ──────────────────────────────────────
      const PARTICLE_COUNT = 280;
      const positions = new Float32Array(PARTICLE_COUNT * 3);
      const colors = new Float32Array(PARTICLE_COUNT * 3);
      const sizes = new Float32Array(PARTICLE_COUNT);

      const goldColor = new THREE.Color('#f5c518');
      const whiteColor = new THREE.Color('#ffffff');
      const blueColor = new THREE.Color('#3b82f6');

      for (let i = 0; i < PARTICLE_COUNT; i++) {
        positions[i * 3]     = (Math.random() - 0.5) * 1200;
        positions[i * 3 + 1] = (Math.random() - 0.5) * 800;
        positions[i * 3 + 2] = (Math.random() - 0.5) * 600;

        // Mix of gold, white, and faint blue
        const rand = Math.random();
        const c = rand < 0.3 ? goldColor : rand < 0.8 ? whiteColor : blueColor;
        colors[i * 3]     = c.r;
        colors[i * 3 + 1] = c.g;
        colors[i * 3 + 2] = c.b;

        sizes[i] = Math.random() * 3 + 0.5;
      }

      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
      geo.setAttribute('size', new THREE.BufferAttribute(sizes, 1));

      // Custom shader material for glowing, size-varying points
      const mat = new THREE.ShaderMaterial({
        uniforms: { time: { value: 0 } },
        vertexShader: `
          attribute float size;
          attribute vec3 color;
          varying vec3 vColor;
          varying float vAlpha;
          uniform float time;
          void main() {
            vColor = color;
            // Pulse size gently
            float pulse = 1.0 + 0.15 * sin(time * 1.2 + position.x * 0.01);
            vAlpha = 0.4 + 0.3 * sin(time * 0.8 + position.y * 0.008);
            vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
            gl_PointSize = size * pulse * (300.0 / -mvPosition.z);
            gl_Position = projectionMatrix * mvPosition;
          }
        `,
        fragmentShader: `
          varying vec3 vColor;
          varying float vAlpha;
          void main() {
            // Soft circle with glow falloff
            vec2 uv = gl_PointCoord - vec2(0.5);
            float dist = length(uv);
            if (dist > 0.5) discard;
            float alpha = (1.0 - smoothstep(0.2, 0.5, dist)) * vAlpha;
            gl_FragColor = vec4(vColor, alpha);
          }
        `,
        transparent: true,
        vertexColors: true,
        depthWrite: false,
      });

      const particles = new THREE.Points(geo, mat);
      scene.add(particles);

      // ── Connection lines ────────────────────────────────
      // Find pairs of nearby particles and draw faint lines
      const lineMat = new THREE.LineBasicMaterial({
        color: 0xf5c518,
        transparent: true,
        opacity: 0.06,
      });

      const threshold = 120;
      for (let i = 0; i < PARTICLE_COUNT; i++) {
        for (let j = i + 1; j < PARTICLE_COUNT; j++) {
          const dx = positions[i*3]   - positions[j*3];
          const dy = positions[i*3+1] - positions[j*3+1];
          const dz = positions[i*3+2] - positions[j*3+2];
          const dist = Math.sqrt(dx*dx + dy*dy + dz*dz);
          if (dist < threshold) {
            const lineGeo = new THREE.BufferGeometry().setFromPoints([
              new THREE.Vector3(positions[i*3], positions[i*3+1], positions[i*3+2]),
              new THREE.Vector3(positions[j*3], positions[j*3+1], positions[j*3+2]),
            ]);
            scene.add(new THREE.Line(lineGeo, lineMat));
          }
        }
      }

      // ── Resize handler ──────────────────────────────────
      function onResize() {
        const w = container.clientWidth;
        const h = container.clientHeight;
        renderer.setSize(w, h);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
      }
      window.addEventListener('resize', onResize);

      // ── Mouse parallax ──────────────────────────────────
      function onMouseMove(e) {
        mouseX = (e.clientX / window.innerWidth - 0.5) * 80;
        mouseY = (e.clientY / window.innerHeight - 0.5) * -50;
      }
      window.addEventListener('mousemove', onMouseMove);

      // ── Animate ─────────────────────────────────────────
      let clock = new THREE.Clock();

      function animate() {
        animationId = requestAnimationFrame(animate);
        const elapsed = clock.getElapsedTime();

        // Update shader time for pulsing
        mat.uniforms.time.value = elapsed;

        // Slow drift rotation
        particles.rotation.y = elapsed * 0.018;
        particles.rotation.x = elapsed * 0.008;

        // Smooth camera follow mouse
        targetX += (mouseX - targetX) * 0.04;
        targetY += (mouseY - targetY) * 0.04;
        camera.position.x = targetX;
        camera.position.y = targetY;
        camera.lookAt(scene.position);

        renderer.render(scene, camera);
      }
      animate();

      // Cleanup function
      return () => {
        window.removeEventListener('resize', onResize);
        window.removeEventListener('mousemove', onMouseMove);
        cancelAnimationFrame(animationId);
        renderer.dispose();
        if (container.contains(renderer.domElement)) {
          container.removeChild(renderer.domElement);
        }
      };
    }

    let cleanup;
    init().then(fn => { cleanup = fn; });

    return () => {
      if (cleanup) cleanup();
      else if (animationId) cancelAnimationFrame(animationId);
    };
  }, []);

  return (
    <div
      ref={mountRef}
      className="fixed inset-0 z-0 pointer-events-none"
      aria-hidden="true"
    />
  );
}