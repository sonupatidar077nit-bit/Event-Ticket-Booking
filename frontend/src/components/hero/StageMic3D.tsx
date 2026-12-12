import { useEffect, useRef, useState } from 'react';

interface StageMic3DProps {
  /** Spotlight accent colour as a hex string, e.g. "#f97316". */
  accent: string;
}

/**
 * Interactive 3D stage microphone built with three.js.
 * - Drag to rotate, click to fire a pulse, buttons toggle auto-spin / pulse.
 * - three.js is loaded lazily; if WebGL is unavailable (e.g. tests) a static fallback is shown.
 */
export function StageMic3D({ accent }: StageMic3DProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const accentRef = useRef(accent);
  const pulseRef = useRef<() => void>(() => undefined);
  const spinRef = useRef(true);
  const [spin, setSpin] = useState(true);
  const [pulses, setPulses] = useState(0);
  const [webgl, setWebgl] = useState(true);

  useEffect(() => {
    accentRef.current = accent;
  }, [accent]);

  useEffect(() => {
    spinRef.current = spin;
  }, [spin]);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;
    // jsdom (unit tests) has no WebGL, so show the static fallback right away.
    if (/jsdom/i.test(navigator.userAgent)) {
      setWebgl(false);
      return;
    }
    let disposed = false;
    let cleanup = () => undefined as void;

    import('three')
      .then((THREE) => {
        if (disposed) return;
        let renderer: InstanceType<typeof THREE.WebGLRenderer>;
        try {
          renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        } catch {
          setWebgl(false);
          return;
        }
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        mount.appendChild(renderer.domElement);

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
        camera.position.set(0, 0.4, 9);

        const color = new THREE.Color(accentRef.current);
        const metal = new THREE.MeshStandardMaterial({ color: 0x1a1a22, metalness: 0.9, roughness: 0.3 });
        const glow = new THREE.MeshStandardMaterial({
          color, emissive: color, emissiveIntensity: 1.2, metalness: 0.2, roughness: 0.3
        });
        const wire = new THREE.MeshBasicMaterial({ color, wireframe: true, transparent: true, opacity: 0.35 });
        const ringMat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.9 });

        const mic = new THREE.Group();
        const head = new THREE.Mesh(new THREE.SphereGeometry(0.85, 32, 24), metal);
        head.position.y = 1.7;
        const grille = new THREE.Mesh(new THREE.SphereGeometry(0.9, 18, 14), wire);
        grille.position.y = 1.7;
        const band = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.07, 16, 48), glow);
        band.position.y = 0.95;
        band.rotation.x = Math.PI / 2;
        const body = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.3, 2.2, 32), metal);
        const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 2.2, 16), metal);
        stand.position.y = -2;
        mic.add(head, grille, band, body, stand);
        mic.position.y = -0.2;
        scene.add(mic);

        const orbit = new THREE.Mesh(new THREE.TorusGeometry(1.7, 0.025, 8, 96), ringMat);
        orbit.position.y = 1.5;
        orbit.rotation.x = Math.PI / 2.4;
        const orbit2 = new THREE.Mesh(new THREE.TorusGeometry(1.35, 0.02, 8, 96), ringMat);
        orbit2.position.y = 1.5;
        orbit2.rotation.set(Math.PI / 3, 0.9, 0);
        const floor = new THREE.Mesh(new THREE.TorusGeometry(1.5, 0.05, 12, 96), glow);
        floor.position.y = -3.2;
        floor.rotation.x = Math.PI / 2;
        scene.add(orbit, orbit2, floor);

        const light = new THREE.PointLight(color, 40, 20);
        light.position.set(2, 3, 4);
        scene.add(light, new THREE.AmbientLight(0xffffff, 0.5));

        let pulse = 0;
        let dragging = false;
        let moved = 0;
        let lastX = 0;
        let lastY = 0;
        let velY = 0;
        pulseRef.current = () => {
          pulse = 1;
          setPulses((n) => n + 1);
        };

        const onDown = (e: PointerEvent) => {
          dragging = true;
          moved = 0;
          lastX = e.clientX;
          lastY = e.clientY;
          renderer.domElement.setPointerCapture(e.pointerId);
        };
        const onMove = (e: PointerEvent) => {
          if (!dragging) return;
          const dx = e.clientX - lastX;
          const dy = e.clientY - lastY;
          moved += Math.abs(dx) + Math.abs(dy);
          velY = dx * 0.01;
          mic.rotation.y += velY;
          mic.rotation.x = Math.max(-0.5, Math.min(0.5, mic.rotation.x + dy * 0.005));
          lastX = e.clientX;
          lastY = e.clientY;
        };
        const onUp = () => {
          dragging = false;
          if (moved < 5) pulseRef.current();
        };
        const el = renderer.domElement;
        el.style.touchAction = 'none';
        el.style.cursor = 'grab';
        el.addEventListener('pointerdown', onDown);
        el.addEventListener('pointermove', onMove);
        el.addEventListener('pointerup', onUp);

        const resize = () => {
          const w = mount.clientWidth || 300;
          const h = mount.clientHeight || 360;
          renderer.setSize(w, h);
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
        };
        resize();
        const ro = new ResizeObserver(resize);
        ro.observe(mount);

        const target = new THREE.Color();
        const clock = new THREE.Clock();
        let raf = 0;
        const tick = () => {
          const t = clock.getElapsedTime();
          target.set(accentRef.current);
          [color, glow.emissive, wire.color, ringMat.color, glow.color].forEach((c) => c.lerp(target, 0.12));
          light.color.copy(color);

          if (!dragging) {
            mic.rotation.y += spinRef.current ? 0.008 : velY;
            velY *= 0.95;
          }
          mic.position.y = -0.2 + Math.sin(t * 1.4) * 0.12;
          orbit.rotation.z = t * 0.9;
          orbit2.rotation.z = -t * 1.3;
          floor.rotation.z = t * 0.5;

          pulse = Math.max(0, pulse - 0.025);
          const s = 1 + pulse * 0.55;
          orbit.scale.setScalar(s);
          orbit2.scale.setScalar(s);
          floor.scale.setScalar(1 + pulse * 0.8);
          glow.emissiveIntensity = 1.2 + pulse * 3;
          renderer.render(scene, camera);
          raf = requestAnimationFrame(tick);
        };
        tick();

        cleanup = () => {
          cancelAnimationFrame(raf);
          ro.disconnect();
          el.removeEventListener('pointerdown', onDown);
          el.removeEventListener('pointermove', onMove);
          el.removeEventListener('pointerup', onUp);
          scene.traverse((o) => {
            const m = o as InstanceType<typeof THREE.Mesh>;
            m.geometry?.dispose();
          });
          [metal, glow, wire, ringMat].forEach((m) => m.dispose());
          renderer.dispose();
          el.remove();
        };
      })
      .catch(() => setWebgl(false));

    return () => {
      disposed = true;
      cleanup();
    };
  }, []);

  return (
    <div className="relative h-full min-h-[22rem] w-full select-none">
      <div ref={mountRef} className="absolute inset-0" />
      {!webgl && (
        <div className="absolute inset-0 flex items-center justify-center text-6xl" aria-hidden="true">
          🎤
        </div>
      )}
      <div className="absolute inset-x-0 bottom-2 flex items-center justify-between gap-2 px-2 font-mono text-[10px] uppercase tracking-widest text-white/50">
        <span>
          <span className="mr-1.5 inline-block h-1.5 w-1.5 rounded-full" style={{ background: accent }} />
          Drag 3D mic · click to pulse ×{pulses}
        </span>
        <span className="flex gap-1.5">
          <button
            type="button"
            onClick={() => pulseRef.current()}
            className="rounded-md border border-white/15 bg-white/5 px-2 py-1 hover:bg-white/10"
          >
            Pulse
          </button>
          <button
            type="button"
            onClick={() => setSpin((v) => !v)}
            className="rounded-md border border-white/15 bg-white/5 px-2 py-1 hover:bg-white/10"
          >
            Spin {spin ? 'On' : 'Off'}
          </button>
        </span>
      </div>
    </div>
  );
}
