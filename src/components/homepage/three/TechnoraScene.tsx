"use client";

import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { createProceduralTextures } from './proceduralTextures';
import { buildTechnoraSpaceWorld } from './ufoAssembly';

interface TechnoraSceneProps {
  scrollProgressRef: React.MutableRefObject<number>;
  historyIndexRef: React.MutableRefObject<number>;
  reducedMotion: boolean;
  paused?: boolean;
  onReady?: () => void;
}

const _desiredPos = new THREE.Vector3();
const _desiredLook = new THREE.Vector3();
const _smoothedPos = new THREE.Vector3(0, 1.2, 37);
const _smoothedLook = new THREE.Vector3(0, 9.2, -18);

export function TechnoraScene({
  scrollProgressRef,
  historyIndexRef,
  reducedMotion,
  paused = false,
  onReady,
}: TechnoraSceneProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const backdropCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const [contextLost, setContextLost] = useState(false);
  const reducedMotionRef = useRef(reducedMotion);
  const pausedRef = useRef(paused);
  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    reducedMotionRef.current = reducedMotion;
  }, [reducedMotion]);

  // Subtle Space Particles & Shooting Stars Behind the 3D UFO
  useEffect(() => {
    const canvas = backdropCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let dpr = 1;

    const palette = ['#ffffff', '#f4f7ff', '#dbeafe', '#fff4e0', '#cbf838'];

    type Particle = {
      x: number;
      y: number;
      size: number;
      baseAlpha: number;
      phase: number;
      speed: number;
      driftX: number;
      driftY: number;
      color: string;
    };

    type ShootingStar = {
      x: number;
      y: number;
      vx: number;
      vy: number;
      length: number;
      life: number;
      maxLife: number;
    };

    let particles: Particle[] = [];
    const meteors: ShootingStar[] = [];

    const seedParticles = () => {
      const count = Math.min(110, Math.max(55, Math.floor((width * height) / 18000)));
      particles = Array.from({ length: count }, (_, idx) => ({
        x: Math.random() * width,
        y: Math.random() * height,
        size: idx % 7 === 0 ? 2 : 1.15,
        baseAlpha: 0.25 + Math.random() * 0.5,
        phase: Math.random() * Math.PI * 2,
        speed: 0.7 + Math.random() * 1.4,
        driftX: (Math.random() - 0.5) * 4,
        driftY: (Math.random() - 0.5) * 3,
        color: idx % 13 === 0 ? palette[4] : palette[idx % 4],
      }));
    };

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seedParticles();
    };

    resize();
    window.addEventListener('resize', resize);

    let rafId = 0;
    let lastTime = performance.now();
    let nextMeteorIn = 1.1;

    const spawnMeteor = () => {
      const fromRight = Math.random() > 0.35;
      const startX = fromRight
        ? width * (0.35 + Math.random() * 0.65)
        : width * (0.05 + Math.random() * 0.45);
      const startY = Math.random() * height * 0.42;
      const speed = 520 + Math.random() * 320;
      const angle = fromRight
        ? Math.PI * (0.74 + Math.random() * 0.12)
        : Math.PI * (0.14 + Math.random() * 0.12);
      meteors.push({
        x: startX,
        y: startY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        length: 85 + Math.random() * 75,
        life: 0,
        maxLife: 0.7 + Math.random() * 0.4,
      });
    };

    const render = (now: number) => {
      if (pausedRef.current) {
        rafId = requestAnimationFrame(render);
        return;
      }
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      const t = now * 0.001;

      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        if (!reducedMotionRef.current) {
          p.x = (p.x + p.driftX * dt + width) % width;
          p.y = (p.y + p.driftY * dt + height) % height;
        }
        const twinkle = reducedMotionRef.current
          ? 1
          : 0.62 + 0.38 * Math.sin(t * p.speed + p.phase);
        ctx.globalAlpha = p.baseAlpha * twinkle;
        ctx.fillStyle = p.color;
        ctx.fillRect(p.x, p.y, p.size, p.size);
      }

      if (!reducedMotionRef.current) {
        nextMeteorIn -= dt;
        if (nextMeteorIn <= 0 && meteors.length < 2) {
          spawnMeteor();
          nextMeteorIn = 1.6 + Math.random() * 2.4;
        }

        for (let i = meteors.length - 1; i >= 0; i--) {
          const m = meteors[i];
          m.life += dt;
          m.x += m.vx * dt;
          m.y += m.vy * dt;

          const progress = m.life / m.maxLife;
          if (progress >= 1) {
            meteors.splice(i, 1);
            continue;
          }

          const fade = Math.sin(progress * Math.PI);
          const mag = Math.hypot(m.vx, m.vy) || 1;
          const tailX = m.x - (m.vx / mag) * m.length;
          const tailY = m.y - (m.vy / mag) * m.length;

          const grad = ctx.createLinearGradient(tailX, tailY, m.x, m.y);
          grad.addColorStop(0, 'rgba(255, 255, 255, 0)');
          grad.addColorStop(0.65, `rgba(203, 248, 56, ${0.32 * fade})`);
          grad.addColorStop(1, `rgba(255, 255, 255, ${0.95 * fade})`);

          ctx.globalAlpha = 1;
          ctx.strokeStyle = grad;
          ctx.lineWidth = 1.8;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(tailX, tailY);
          ctx.lineTo(m.x, m.y);
          ctx.stroke();

          ctx.fillStyle = `rgba(255, 255, 255, ${0.95 * fade})`;
          ctx.beginPath();
          ctx.arc(m.x, m.y, 1.6, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.globalAlpha = 1;
      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  useEffect(() => {
    const mount = containerRef.current;
    if (!mount) return;

    // 1. Software WebGL detection
    const isSoftwareGl = (() => {
      try {
        const probeCanvas = document.createElement('canvas');
        const gl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param) || '');
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
        alpha: true,
      });
    } catch {
      queueMicrotask(() => setContextLost(true));
      onReady?.();
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(mount.clientWidth || window.innerWidth, mount.clientHeight || window.innerHeight);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    mount.appendChild(renderer.domElement);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const onContextRestored = () => {
      setContextLost(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    // 2. Deep Space Scene, Cosmic Fog & Studio Environment Reflections
    const scene = new THREE.Scene();
    scene.background = null;
    scene.fog = new THREE.FogExp2('#070016', 0.0058);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const reflectionSize = isSoftwareGl ? 64 : window.innerWidth < 640 ? 128 : 256;
    const envRT = pmremGenerator.fromScene(roomEnv, 0.04, 0.1, 100, { size: reflectionSize });
    scene.environment = envRT.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    const width = mount.clientWidth || window.innerWidth;
    const height = mount.clientHeight || window.innerHeight;
    const camera = new THREE.PerspectiveCamera(54, width / height, 0.25, 340);
    camera.position.set(0, 1.2, 37);
    camera.lookAt(0, 9.2, -18);

    // 3. Balanced Warm/Cool & Tractor Beam Lighting Rig
    const hemiLight = new THREE.HemisphereLight('#8b5cf6', '#17003a', 1.15);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight('#fff5eb', 2.4);
    keyLight.position.set(24, 38, 28);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 5;
    keyLight.shadow.camera.far = 120;
    keyLight.shadow.camera.left = -36;
    keyLight.shadow.camera.right = 36;
    keyLight.shadow.camera.top = 36;
    keyLight.shadow.camera.bottom = -36;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#6d28d9', 1.8);
    rimLight.position.set(-28, 12, -15);
    scene.add(rimLight);

    const beamLight = new THREE.PointLight('#cbf838', 52, 70, 1.35);
    beamLight.position.set(0, 12.2, -18);
    scene.add(beamLight);

    const interiorLightA = new THREE.PointLight('#cbf838', 36, 75, 1.35);
    interiorLightA.position.set(0, 16.5, -44);
    scene.add(interiorLightA);

    const interiorLightB = new THREE.PointLight('#8b5cf6', 42, 85, 1.3);
    interiorLightB.position.set(0, 16.5, -88);
    scene.add(interiorLightB);

    // 4. Procedural Textures & Composite UFO World
    const textures = createProceduralTextures(renderer.capabilities.getMaxAnisotropy());
    const world = buildTechnoraSpaceWorld(scene, textures, isSoftwareGl);

    // 5. Camera Flight Curves (Deep Space -> Light Steps/Beam -> Inside UFO Chamber)
    const cameraPath = new THREE.CatmullRomCurve3(
      [
        new THREE.Vector3(0, 1.2, 37),
        new THREE.Vector3(0, 2.4, 12),
        new THREE.Vector3(0, 7.6, -7.5),
        new THREE.Vector3(0, 14.0, -20.7),
        new THREE.Vector3(0, 14.0, -20.7),
      ],
      false,
      'catmullrom',
      0.35
    );

    const lookPath = new THREE.CatmullRomCurve3(
      [
        new THREE.Vector3(0, 9.2, -18),
        new THREE.Vector3(0, 11.4, -18),
        new THREE.Vector3(0, 13.95, -24),
        new THREE.Vector3(0, 13.95, -26),
      ],
      false,
      'catmullrom',
      0.35
    );

    // Mouse & Gyroscope parallax state
    let pointerX = 0;
    let pointerY = 0;
    let gyroX = 0;
    let gyroY = 0;
    let smoothPointerX = 0;
    let smoothPointerY = 0;

    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    const TECHNORA_IG_URL =
      'https://www.instagram.com/technora.fest?knvt=MTQxMWJya2phczBqeA==';

    const updateRaycasterFromClient = (clientX: number, clientY: number) => {
      pointerNdc.set(
        (clientX / window.innerWidth) * 2 - 1,
        -(clientY / window.innerHeight) * 2 + 1
      );
      raycaster.setFromCamera(pointerNdc, camera);
    };

    const onPointerMove = (e: PointerEvent) => {
      pointerX = (e.clientX / window.innerWidth) * 2 - 1;
      pointerY = (e.clientY / window.innerHeight) * 2 - 1;
      if (
        historyIndexRef.current % 4 === 0 &&
        scrollProgressRef.current >= 0.45
      ) {
        updateRaycasterFromClient(e.clientX, e.clientY);
        document.body.style.cursor = world.isInstagramHovered(raycaster)
          ? 'pointer'
          : '';
      } else if (document.body.style.cursor === 'pointer') {
        document.body.style.cursor = '';
      }
    };
    const onWindowClick = (e: MouseEvent) => {
      const targetEl = e.target as HTMLElement | null;
      if (targetEl?.closest('a, button, input, select, textarea, [role="dialog"]')) {
        return;
      }
      updateRaycasterFromClient(e.clientX, e.clientY);
      if (world.isInstagramHovered(raycaster)) {
        window.open(TECHNORA_IG_URL, '_blank', 'noopener,noreferrer');
      }
    };
    const onDeviceOrientation = (e: DeviceOrientationEvent) => {
      if (typeof e.gamma === 'number' && typeof e.beta === 'number') {
        gyroX = THREE.MathUtils.clamp(e.gamma / 24, -1.35, 1.35);
        gyroY = THREE.MathUtils.clamp((e.beta - 42) / 24, -1.35, 1.35);
      }
    };
    const requestIosGyro = () => {
      const devOrient = DeviceOrientationEvent as unknown as {
        requestPermission?: () => Promise<string>;
      };
      if (typeof devOrient?.requestPermission === 'function') {
        devOrient.requestPermission().catch(() => {});
      }
      window.removeEventListener('touchstart', requestIosGyro);
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('click', onWindowClick);
    window.addEventListener('deviceorientation', onDeviceOrientation, { passive: true });
    window.addEventListener('touchstart', requestIosGyro, { passive: true, once: true });

    const onResize = () => {
      if (!mount) return;
      const w = mount.clientWidth || window.innerWidth;
      const h = mount.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    // 6. Render Loop with Software-WebGL Fence Sync
    let frameId = 0;
    let disposed = false;
    let hasRendered = false;
    let smoothedScroll = scrollProgressRef.current;
    const clock = new THREE.Clock();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) return;
          const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (state === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 5);
      } else {
        frameId = window.setTimeout(cb, 80);
      }
    }

    function tick() {
      if (disposed) return;
      // Warm the shaders and keep one frame ready for the loader's fade.
      if (hasRendered && pausedRef.current) {
        clock.getDelta();
        frameId = window.setTimeout(tick, 120);
        return;
      }
      const delta = Math.min(clock.getDelta(), 0.1);
      const elapsed = reducedMotionRef.current ? 0 : clock.getElapsedTime();

      const targetScroll = THREE.MathUtils.clamp(scrollProgressRef.current, 0, 1);
      smoothedScroll = reducedMotionRef.current
        ? targetScroll
        : THREE.MathUtils.damp(smoothedScroll, targetScroll, 5.5, delta);

      const targetTiltX = THREE.MathUtils.clamp(pointerX + gyroX, -1.8, 1.8);
      const targetTiltY = THREE.MathUtils.clamp(pointerY + gyroY, -1.8, 1.8);
      smoothPointerX = THREE.MathUtils.damp(smoothPointerX, targetTiltX, 5.5, delta);
      smoothPointerY = THREE.MathUtils.damp(smoothPointerY, targetTiltY, 5.5, delta);

      const isPortrait = camera.aspect < 1;
      // Finish the climb before Events fades in, leaving time inside the ring.
      const mobileEntry = true;
      const effectiveScroll = Math.min(targetScroll, 0.78);

      // Update camera spline & pronounced 3D gyroscope parallax
      cameraPath.getPointAt(effectiveScroll, _desiredPos);
      lookPath.getPointAt(effectiveScroll, _desiredLook);

      const outsideUfoFactor = 1 - THREE.MathUtils.smoothstep(effectiveScroll, 0.24, 0.38);
      const parallaxScale = reducedMotionRef.current ? 0 : outsideUfoFactor;
      const portraitPullback =
        isPortrait
          ? (1 - camera.aspect) *
            32 *
            (1 - THREE.MathUtils.smoothstep(effectiveScroll, 0.0, 0.55))
          : 0;
      const insideUfo = mobileEntry
        ? THREE.MathUtils.smoothstep(effectiveScroll, 0.56, 0.76)
        : THREE.MathUtils.smoothstep(effectiveScroll, 0.55, 0.72);
      const outsidePortrait = isPortrait ? 1 - THREE.MathUtils.smoothstep(effectiveScroll, 0.0, 0.45) : 0;
      _desiredPos.x += smoothPointerX * 5.2 * parallaxScale;
      _desiredPos.y -= smoothPointerY * 3.1 * parallaxScale - outsidePortrait * 0.6;
      _desiredPos.z += portraitPullback;
      _desiredLook.x += smoothPointerX * 2.1 * parallaxScale;
      _desiredLook.y -= smoothPointerY * 1.1 * parallaxScale - outsidePortrait * 2.0;

      if (insideUfo > 0) {
        _desiredPos.x = THREE.MathUtils.lerp(_desiredPos.x, 0, insideUfo);
        _desiredPos.y = THREE.MathUtils.lerp(_desiredPos.y, 13.88, insideUfo);
        _desiredPos.z = THREE.MathUtils.lerp(_desiredPos.z, mobileEntry ? -16.6 : -15.4, insideUfo);
        _desiredLook.x = THREE.MathUtils.lerp(_desiredLook.x, 0, insideUfo);
        _desiredLook.y = THREE.MathUtils.lerp(_desiredLook.y, 13.88, insideUfo);
        _desiredLook.z = THREE.MathUtils.lerp(_desiredLook.z, -23.6, insideUfo);
      }

      // Pass below the near lip (z = -10.58, y = 9.15) before rising into the well.
      if (mobileEntry) {
        const clearance = THREE.MathUtils.smoothstep(-_desiredPos.z, 11, 16.6);
        _desiredPos.y = Math.min(_desiredPos.y, 8.3 + clearance * 5.58);
      }

      _smoothedPos.lerp(_desiredPos, reducedMotionRef.current ? 1 : 1 - Math.exp(-9 * delta));
      _smoothedLook.lerp(_desiredLook, reducedMotionRef.current ? 1 : 1 - Math.exp(-9 * delta));

      camera.position.copy(_smoothedPos);
      camera.lookAt(_smoothedLook);
      camera.rotation.z += -smoothPointerX * 0.08 * parallaxScale;

      // Subtle warp FOV widening during beam entry & zoom-in inside UFO circle (0.36..0.56)
      const beamWarp = Math.sin(
        THREE.MathUtils.clamp((effectiveScroll - 0.14) / 0.26, 0, 1) * Math.PI
      );
      const circleZoom = THREE.MathUtils.smoothstep(effectiveScroll, 0.5, 0.72);
      const mobileFovBoost =
        isPortrait
          ? THREE.MathUtils.clamp((1 - camera.aspect) * 44, 0, 26)
          : 0;
      const desiredFov = 54 + beamWarp * 9 - circleZoom * 10 + mobileFovBoost;
      if (Math.abs(camera.fov - desiredFov) > 0.05) {
        camera.fov = desiredFov;
        camera.updateProjectionMatrix();
      }

      world.update(elapsed, effectiveScroll, historyIndexRef.current, mobileEntry);
      renderer.render(scene, camera);
      if (!hasRendered) onReady?.();
      hasRendered = true;

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    // Let the browser paint the loader while the GPU prepares the first frame.
    world.update(0, smoothedScroll, historyIndexRef.current, width < 640 || camera.aspect < 1);
    renderer.compileAsync(scene, camera).then(tick, tick);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('click', onWindowClick);
      window.removeEventListener('deviceorientation', onDeviceOrientation);
      window.removeEventListener('touchstart', requestIosGyro);
      document.body.style.cursor = '';
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);

      world.dispose();
      textures.dispose();
      envRT.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === mount) {
        mount.removeChild(renderer.domElement);
      }
    };
  }, [scrollProgressRef, historyIndexRef, onReady]);

  return (
    <div
      className="fixed inset-x-0 top-0 h-[100lvh] z-0 pointer-events-none select-none"
      style={{
        backgroundColor: '#04000d',
        backgroundImage: [
          'radial-gradient(ellipse 65% 50% at 22% 28%, rgba(92, 56, 143, 0.36) 0%, transparent 70%)',
          'radial-gradient(ellipse 55% 45% at 78% 68%, rgba(60, 32, 106, 0.44) 0%, transparent 72%)',
          'radial-gradient(ellipse 40% 30% at 52% 20%, rgba(203, 248, 56, 0.07) 0%, transparent 70%)',
          'radial-gradient(circle at 50% 50%, #0b0020 0%, #04000d 72%, #020006 100%)',
        ].join(', '),
      }}
    >
      <canvas
        ref={backdropCanvasRef}
        className="absolute inset-0 w-full h-full pointer-events-none"
        aria-hidden="true"
      />
      <div ref={containerRef} className="relative w-full h-full" aria-hidden="true" />
      {contextLost && (
        <div
          className="absolute inset-0 technora-grid-bg flex items-center justify-center"
          style={{
            background:
              'radial-gradient(circle at 50% 35%, rgba(92, 56, 143, 0.55) 0%, rgba(23, 0, 58, 0.96) 70%)',
          }}
        >
          <div className="w-64 h-64 rounded-full border border-[#cbf838]/40 opacity-50" />
        </div>
      )}
    </div>
  );
}
