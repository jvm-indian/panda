import { type MutableRefObject, useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  buildAstrolabe,
  buildAyurvedaArtifact,
  buildCivicQArtifact,
  buildHealthDriftArtifact,
  buildNayantaraArtifact,
  buildSnowMotes,
  createSceneMaterials,
} from '../three/proceduralModels';

interface Scroll3DSceneProps {
  progressRef: MutableRefObject<number>;
}

const _dummy = new THREE.Object3D();

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/** Smooth bell envelope: 0 before a, ramps to 1 at b, stays 1 to c, fades to 0 at d */
function beatEnvelope(p: number, a: number, b: number, c: number, d: number): number {
  if (p <= a || p >= d) return 0;
  if (p < b) return smoothstep(a, b, p);
  if (p > c) return 1 - smoothstep(c, d, p);
  return 1;
}

export function Scroll3DScene({ progressRef }: Scroll3DSceneProps) {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Detect software WebGL strictly for rendering cost (never alters scene content)
    const isSoftwareGl = (() => {
      try {
        const probe = document.createElement('canvas').getContext('webgl2');
        if (!probe) return true;
        const ext = probe.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
        const gpu = String(probe.getParameter(param));
        probe.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth || window.innerWidth, container.clientHeight || window.innerHeight);

    const canvas = renderer.domElement;
    canvas.style.display = 'block';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    container.appendChild(canvas);

    const scene = new THREE.Scene();

    // Studio environment reflections so crystal & metallic rings gleam crisply
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmrem.dispose();

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 60);
    camera.position.set(0, 0, 7.6);

    // Warm/Cool 3-Point Studio Rig matching the lilac daylight scene
    const hemiLight = new THREE.HemisphereLight('#f2eff6', '#566485', 1.25);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight('#fff2e1', 2.2);
    keyLight.position.set(4.5, 6.2, 6.0);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#b5c7ea', 1.55);
    rimLight.position.set(-5.0, 2.5, -4.5);
    scene.add(rimLight);

    // Procedural materials & composite 3D sculptures
    const mats = createSceneMaterials(isSoftwareGl);

    const astrolabe = buildAstrolabe(mats);
    scene.add(astrolabe);

    const artifacts = [
      buildHealthDriftArtifact(mats),
      buildCivicQArtifact(mats),
      buildAyurvedaArtifact(mats),
      buildNayantaraArtifact(mats),
    ];
    artifacts.forEach((group) => {
      group.visible = false;
      scene.add(group);
    });

    const snowMotes = buildSnowMotes(120, mats);
    scene.add(snowMotes.mesh);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Track gentle pointer parallax
    const pointer = { targetX: 0, targetY: 0, x: 0, y: 0 };
    const handlePointerMove = (e: PointerEvent) => {
      pointer.targetX = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.targetY = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener('pointermove', handlePointerMove, { passive: true });

    const handleResize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    // WebGL context loss safety
    let contextLost = false;
    const onContextLost = (e: Event) => {
      e.preventDefault();
      contextLost = true;
    };
    const onContextRestored = () => {
      contextLost = false;
    };
    canvas.addEventListener('webglcontextlost', onContextLost);
    canvas.addEventListener('webglcontextrestored', onContextRestored);

    let disposed = false;
    let frameId = 0;
    let smoothedP = prefersReducedMotion ? 0.42 : progressRef.current;
    let lastTime = performance.now();
    let elapsed = 0;

    // Schedule next software-WebGL draw cleanly via fenceSync + pause
    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    };

    // Scroll intervals matching DOM overlay beats
    const PROJECT_BEATS: Array<[number, number, number, number]> = [
      [0.37, 0.42, 0.50, 0.55], // 01 Health Drift AI
      [0.51, 0.56, 0.64, 0.69], // 02 CivicQ
      [0.65, 0.70, 0.78, 0.83], // 03 Temple to Ayurveda
      [0.79, 0.84, 0.92, 0.97], // 04 Nayantara
    ];

    const updateScene = (p: number, dt: number, time: number) => {
      const isNarrow = camera.aspect < 1.05;
      const sideX = isNarrow ? 0 : Math.min(2.35, camera.aspect * 1.18);
      const narrowLiftY = isNarrow ? 0.95 : 0.08;

      // Subtle camera breathing & pointer parallax
      pointer.x = THREE.MathUtils.damp(pointer.x, pointer.targetX, 3.2, dt);
      pointer.y = THREE.MathUtils.damp(pointer.y, pointer.targetY, 3.2, dt);
      camera.position.x = pointer.x * 0.28;
      camera.position.y = pointer.y * 0.16;
      camera.lookAt(0, 0, 0);

      // 1. Ice-Crystal Astrolabe (arrival accent → featured Skills sculpture → fades out for projects)
      const astroArrival = beatEnvelope(p, -0.05, 0.0, 0.08, 0.16) * 0.55;
      const astroSkills = beatEnvelope(p, 0.14, 0.20, 0.34, 0.40);
      const astroWeight = Math.max(astroArrival, astroSkills);

      astrolabe.visible = astroWeight > 0.01;
      if (astrolabe.visible) {
        const targetX = astroSkills > astroArrival ? sideX : 0;
        const targetY = astroSkills > astroArrival ? narrowLiftY : -1.05;
        const mix = smoothstep(0.10, 0.22, p);
        astrolabe.position.set(
          THREE.MathUtils.lerp(0, targetX, mix),
          THREE.MathUtils.lerp(-1.15, targetY, mix) + Math.sin(time * 0.85) * 0.09,
          THREE.MathUtils.lerp(-1.4, 0.25, mix)
        );
        const s = (isNarrow ? 0.68 : 0.95) * (0.55 + astroWeight * 0.45);
        astrolabe.scale.setScalar(s);
        astrolabe.rotation.y = p * 5.2 + time * 0.28 + pointer.x * 0.22;
        astrolabe.rotation.x = 0.25 + p * 1.4 + pointer.y * 0.14;
      }

      // 2. Four Project Sculptural Artifacts (alternating left/right on wide screens)
      artifacts.forEach((group, idx) => {
        const [a, b, c, d] = PROJECT_BEATS[idx];
        const env = beatEnvelope(p, a, b, c, d);
        group.visible = env > 0.01;
        if (!group.visible) return;

        // Alternate side on desktop: 0 & 2 on right, 1 & 3 on left
        const xSign = idx % 2 === 0 ? 1 : -1;
        const localT = smoothstep(a, d, p) - 0.5;
        const baseScale = isNarrow ? 0.72 : 1.05;

        group.position.set(
          xSign * sideX * 0.98,
          narrowLiftY + Math.sin(time * 0.9 + idx * 1.5) * 0.11 - localT * 0.6,
          -0.6 + env * 1.15
        );
        group.scale.setScalar(baseScale * (0.35 + env * 0.65));
        group.rotation.y = localT * Math.PI * 1.4 + time * 0.32 + idx * 0.8 + pointer.x * 0.24;
        group.rotation.x = Math.sin(time * 0.45 + idx) * 0.12 + pointer.y * 0.14;
      });

      // 3. Instanced crystalline snow motes drifting softly in depth
      const { mesh, seeds, count } = snowMotes;
      for (let i = 0; i < count; i++) {
        const bx = seeds[i * 5 + 0];
        const by = seeds[i * 5 + 1];
        const bz = seeds[i * 5 + 2];
        const sc = seeds[i * 5 + 3];
        const ph = seeds[i * 5 + 4];

        const zWrapped = ((((bz + p * 9.5 + time * 0.12) % 12) + 12) % 12) - 7;
        const yDrift = by + Math.sin(time * 0.35 + ph) * 0.35 - ((time * 0.14) % 10) * 0.05;
        const xDrift = bx + Math.cos(time * 0.28 + ph) * 0.25;

        _dummy.position.set(xDrift, yDrift, zWrapped);
        _dummy.scale.setScalar(sc * (0.85 + 0.15 * Math.sin(time + ph)));
        _dummy.rotation.set(time * 0.4 + ph, time * 0.3 + ph * 1.3, 0);
        _dummy.updateMatrix();
        mesh.setMatrixAt(i, _dummy.matrix);
      }
      mesh.instanceMatrix.needsUpdate = true;
    };

    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      elapsed += dt;

      const targetP = prefersReducedMotion ? 0.42 : progressRef.current;
      smoothedP = THREE.MathUtils.damp(smoothedP, targetP, 7.5, dt);

      if (!contextLost) {
        updateScene(smoothedP, dt, elapsed);
        renderer.render(scene, camera);
      }

      if (prefersReducedMotion) return;
      if (isSoftwareGl) afterDraw(tick);
      else frameId = window.requestAnimationFrame(tick);
    };

    // Initial render
    updateScene(smoothedP, 0.016, 0);
    if (prefersReducedMotion) {
      renderer.render(scene, camera);
    } else if (isSoftwareGl) {
      afterDraw(tick);
    } else {
      frameId = window.requestAnimationFrame(tick);
    }

    return () => {
      disposed = true;
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('resize', handleResize);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      canvas.removeEventListener('webglcontextrestored', onContextRestored);

      mats.disposables.forEach((d) => d.dispose());
      envTarget.dispose();
      renderer.dispose();
      if (canvas.parentElement === container) {
        container.removeChild(canvas);
      }
    };
  }, [progressRef]);

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-[3]"
    />
  );
}
