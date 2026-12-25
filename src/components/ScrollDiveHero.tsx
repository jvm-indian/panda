import { type CSSProperties, useEffect, useRef } from 'react';
import Lenis from 'lenis';
import { ArrowUpRight } from 'lucide-react';
import { RESUME, SCENE_LAYERS } from '../data/resume';
import { MountainMark } from './MountainMark';
import { Scroll3DScene } from './Scroll3DScene';

const B_POS = 0.42;

function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function beatEnvelope(p: number, a: number, b: number, c: number, d: number): number {
  if (p <= a || p >= d) return 0;
  if (p < b) return smoothstep(a, b, p);
  if (p > c) return 1 - smoothstep(c, d, p);
  return 1;
}

/**
 * Monotone cubic Hermite spline through (0, a), (0.42, b), (1, c)
 * with zero tangents at endpoints and weighted harmonic mean tangent at B.
 */
function spline(a: number, b: number, c: number, u: number): number {
  const t = clamp(u, 0, 1);
  const h0 = B_POS;
  const h1 = 1 - B_POS;
  const d0 = (b - a) / h0;
  const d1 = (c - b) / h1;
  const mB = d0 * d1 > 0 ? (h0 + h1) / (h0 / d0 + h1 / d1) : 0;

  if (t <= B_POS) {
    const s = t / h0;
    const s2 = s * s;
    const s3 = s2 * s;
    return (2 * s3 - 3 * s2 + 1) * a + (-2 * s3 + 3 * s2) * b + (s3 - s2) * h0 * mB;
  }

  const s = (t - B_POS) / h1;
  const s2 = s * s;
  const s3 = s2 * s;
  return (2 * s3 - 3 * s2 + 1) * b + (s3 - 2 * s2 + s) * h1 * mB + (-2 * s3 + 3 * s2) * c;
}

function setMask(el: HTMLElement | null, value: string): void {
  if (!el) return;
  el.style.maskImage = value;
  el.style.webkitMaskImage = value;
}

function bottomFadeMask(fade: number, y: number, speed = 6, bandTop?: number): string {
  const f = fade * Math.min(1, -y * speed);
  if (bandTop !== undefined) {
    const topEnd = bandTop + 1.2;
    if (f <= 0) {
      return `linear-gradient(to bottom, transparent ${bandTop}%, #000 ${topEnd}%)`;
    }
    return `linear-gradient(to bottom, transparent ${bandTop}%, #000 ${topEnd}%, #000 ${100 - f}%, transparent 100%)`;
  }
  if (f <= 0) return 'none';
  return `linear-gradient(to bottom, #000 0%, #000 ${100 - f}%, transparent 100%)`;
}

function setLayerTransform(el: HTMLElement | null, dxPercent: number, yFrames: number): void {
  if (!el) return;
  el.style.transform = `translate3d(${dxPercent}%, ${yFrames * 100}%, 0)`;
}

function applyPanelState(
  el: HTMLElement | null,
  p: number,
  a: number,
  b: number,
  c: number,
  d: number
): void {
  if (!el) return;
  const env = beatEnvelope(p, a, b, c, d);
  const enterOffset = (1 - smoothstep(a, b, p)) * 28;
  const exitOffset = -smoothstep(c, d, p) * 24;
  el.style.opacity = String(env);
  el.style.setProperty('--panel-y', `${(enterOffset + exitOffset).toFixed(2)}px`);
  el.style.pointerEvents = env > 0.35 ? 'auto' : 'none';
}

const PROJECT_BEATS: Array<[number, number, number, number]> = [
  [0.37, 0.42, 0.5, 0.55], // 01 Health Drift AI
  [0.51, 0.56, 0.64, 0.69], // 02 CivicQ
  [0.65, 0.7, 0.78, 0.83], // 03 Temple to Ayurveda
  [0.79, 0.84, 0.92, 0.97], // 04 Nayantara
];

const NAV_LEFT = [
  { label: 'Projects', href: '#projects-dive', index: 0 },
  { label: 'Skills', href: '#skills-dive', index: 1 },
  { label: 'Education', href: '#education', index: 2 },
] as const;

const NAV_RIGHT = [
  { label: 'Honors', href: '#achievements', index: 4 },
  { label: 'Certs', href: '#certifications', index: 5 },
  { label: 'Contact', href: '#contact', index: 6 },
] as const;

interface ScrollDiveHeroProps {
  onNavigate?: (target: string) => void;
  onLenisReady?: (lenis: Lenis | null) => void;
}

export function ScrollDiveHero({ onNavigate, onLenisReady }: ScrollDiveHeroProps) {
  const diveRef = useRef<HTMLElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<number>(0);

  // Layer refs
  const skyRef = useRef<HTMLImageElement>(null);
  const sideRef = useRef<HTMLImageElement>(null);
  const stairsBaseRef = useRef<HTMLImageElement>(null);
  const hallRef = useRef<HTMLImageElement>(null);
  const stairsB2Ref = useRef<HTMLImageElement>(null);
  const peopleB2Ref = useRef<HTMLImageElement>(null);
  const stairsB3Ref = useRef<HTMLImageElement>(null);
  const peopleB3Ref = useRef<HTMLImageElement>(null);
  const larchLRef = useRef<HTMLImageElement>(null);
  const larchRRef = useRef<HTMLImageElement>(null);
  const pavRef = useRef<HTMLImageElement>(null);
  const midLRef = useRef<HTMLImageElement>(null);
  const midRRef = useRef<HTMLImageElement>(null);
  const nearLRef = useRef<HTMLImageElement>(null);
  const nearRRef = useRef<HTMLImageElement>(null);
  const caveRef = useRef<HTMLDivElement>(null);
  const caveInRef = useRef<HTMLDivElement>(null);
  const archRef = useRef<HTMLImageElement>(null);
  const flagsRef = useRef<HTMLImageElement>(null);

  // Scroll-synced editorial overlay refs
  const titleRef = useRef<HTMLDivElement>(null);
  const skillsPanelRef = useRef<HTMLElement>(null);
  const projectPanelRefs = useRef<Array<HTMLElement | null>>([]);

  useEffect(() => {
    const root = document.documentElement;
    const dive = diveRef.current;
    const frame = frameRef.current;
    if (!dive || !frame) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const render = (p: number) => {
      progressRef.current = p;
      const u = clamp((p - 0.03) / 0.94, 0, 1);

      // Frame pan for tall viewports where 16:9 frame is taller than viewport
      const frameH = frame.offsetHeight || (frame.offsetWidth * 9) / 16;
      const spare = Math.min(0, window.innerHeight - frameH);
      const panY = spare * 0.6 * spline(0, 1, 1, u);
      frame.style.transform = `translate3d(-50%, ${panY}px, 0)`;

      // Sky
      const ySky = spline(0, 0, -0.12, u);
      setLayerTransform(skyRef.current, 0, ySky);

      // Side halls
      const ySide = spline(0, -0.15, -0.6, u);
      setLayerTransform(sideRef.current, 0, ySide);
      setMask(sideRef.current, bottomFadeMask(10, ySide, 6));

      // Stairs base & main hall
      const yBase = spline(0, -0.1, -0.6, u);
      setLayerTransform(stairsBaseRef.current, 0, yBase);
      setLayerTransform(hallRef.current, 0, yBase);

      // Stairs band 2 + people band 2
      const yB2 = spline(0, -0.15, -0.63, u);
      setLayerTransform(stairsB2Ref.current, 0, yB2);
      setMask(stairsB2Ref.current, bottomFadeMask(5, yB2, 40, 66));
      setLayerTransform(peopleB2Ref.current, 0, yB2);

      // Stairs band 3 + people band 3
      const yB3 = spline(0, -0.2, -0.66, u);
      setLayerTransform(stairsB3Ref.current, 0, yB3);
      setMask(stairsB3Ref.current, bottomFadeMask(7, yB3, 30, 72));
      setLayerTransform(peopleB3Ref.current, 0, yB3);

      // Larches (left & right halves pushed out ±7%)
      const yLarch = spline(0, -0.2, -0.8, u);
      const larchMask = bottomFadeMask(30, yLarch, 6);
      setLayerTransform(larchLRef.current, -7, yLarch);
      setLayerTransform(larchRRef.current, 7, yLarch);
      setMask(larchLRef.current, larchMask);
      setMask(larchRRef.current, larchMask);

      // Pavilions
      const yPav = spline(0, -0.2, -0.85, u);
      setLayerTransform(pavRef.current, 0, yPav);
      setMask(pavRef.current, bottomFadeMask(14, yPav, 6));

      // Mid pines (left & right halves pushed out ±5%)
      const yMid = spline(0, -0.27, -0.95, u);
      const midMask = bottomFadeMask(18, yMid, 6);
      setLayerTransform(midLRef.current, -5, yMid);
      setLayerTransform(midRRef.current, 5, yMid);
      setMask(midLRef.current, midMask);
      setMask(midRRef.current, midMask);

      // Near pines (left & right halves pushed out ±6%)
      const yNear = spline(0, -0.36, -1.2, u);
      const nearMask = bottomFadeMask(34, yNear, 6);
      setLayerTransform(nearLRef.current, -6, yNear);
      setLayerTransform(nearRRef.current, 6, yNear);
      setMask(nearLRef.current, nearMask);
      setMask(nearRRef.current, nearMask);

      // Arch
      const ay = spline(1.0, 0.16, -0.07, u);
      const as = spline(1, 1, 1.75, u);
      if (archRef.current) {
        archRef.current.style.transform = `translate3d(0, ${ay * 100}%, 0) scale(${as})`;
        if (u > B_POS) {
          const tC = clamp((u - B_POS) / (1 - B_POS), 0, 1);
          const fb = 26 * clamp(tC / 0.35, 0, 1);
          setMask(
            archRef.current,
            `linear-gradient(to bottom, #000 0%, #000 ${100 - fb}%, transparent 100%)`
          );
        } else {
          setMask(archRef.current, 'none');
        }
      }

      // Cave interior zoom & pan
      const caveY = spline(0.22, 0.2, 0, u);
      const caveS = spline(0.8, 0.8, 1, u);
      if (caveInRef.current) {
        caveInRef.current.style.transform = `translate3d(0, ${caveY * 100}%, 0) scale(${caveS})`;
      }

      // Cave moving seal mask synchronized to the arch's opening
      const seal = (1 + (0.6 - 1) * as + ay) * 100;
      const feather = 11 * as;
      if (caveRef.current) {
        if (seal - feather >= 100) {
          caveRef.current.style.visibility = 'hidden';
        } else {
          caveRef.current.style.visibility = 'visible';
          setMask(
            caveRef.current,
            `linear-gradient(to bottom, transparent ${seal - feather}%, #000 ${seal}%, #000 100%)`
          );
        }
      }

      // Prayer flags
      const yFlags = spline(0.14, 0.14, 0, u);
      const flagOpacity = clamp((u - 0.55) / (0.9 - 0.55), 0, 1);
      setLayerTransform(flagsRef.current, 0, yFlags);
      if (flagsRef.current) {
        flagsRef.current.style.opacity = String(flagOpacity);
      }

      // Scroll-synced editorial overlays
      if (titleRef.current) {
        if (prefersReducedMotion) {
          titleRef.current.style.opacity = '1';
          titleRef.current.style.transform = 'translate3d(0, 0, 0)';
        } else {
          const titleFade = 1 - smoothstep(0.04, 0.14, p);
          const titleLift = -smoothstep(0.0, 0.14, p) * 34;
          titleRef.current.style.opacity = String(titleFade);
          titleRef.current.style.transform = `translate3d(0, ${titleLift.toFixed(2)}px, 0)`;
        }
      }

      if (prefersReducedMotion) {
        applyPanelState(skillsPanelRef.current, -1, 0, 1, 2, 3);
        projectPanelRefs.current.forEach((el) => applyPanelState(el, -1, 0, 1, 2, 3));
      } else {
        applyPanelState(skillsPanelRef.current, p, 0.14, 0.2, 0.34, 0.4);
        PROJECT_BEATS.forEach(([a, b, c, d], idx) => {
          applyPanelState(projectPanelRefs.current[idx] ?? null, p, a, b, c, d);
        });
      }
    };

    // Wait for all 19 layer images to decode (or 5s failsafe), then add .ready
    let readyFired = false;
    const triggerReady = () => {
      if (readyFired) return;
      readyFired = true;
      root.classList.add('ready');
    };

    if (prefersReducedMotion) {
      triggerReady();
      render(0.42);
      const handleResize = () => render(0.42);
      window.addEventListener('resize', handleResize);
      onLenisReady?.(null);
      return () => {
        window.removeEventListener('resize', handleResize);
      };
    }

    const imgs = Array.from(frame.querySelectorAll<HTMLImageElement>('img.layer'));
    const decodePromises = imgs.map((img) =>
      typeof img.decode === 'function'
        ? img.decode().catch(() => undefined)
        : Promise.resolve()
    );
    const failsafe = window.setTimeout(triggerReady, 5000);
    Promise.allSettled(decodePromises).then(() => {
      window.clearTimeout(failsafe);
      triggerReady();
    });

    // Initial render at p = 0 before first frame
    render(0);

    // Lenis smooth scroll driven manually inside our own requestAnimationFrame loop
    const lenis = new Lenis({
      lerp: 0.085,
      wheelMultiplier: 0.9,
      smoothWheel: true,
    });
    onLenisReady?.(lenis);

    let lastP = -1;
    let rafId = 0;

    const getProgress = (scrollY: number): number => {
      const range = Math.max(1, dive.offsetHeight - window.innerHeight);
      return clamp((scrollY - dive.offsetTop) / range, 0, 1);
    };

    const tick = (now: number) => {
      lenis.raf(now);
      const p = getProgress(lenis.scroll);
      if (Math.abs(p - lastP) > 0.00001) {
        lastP = p;
        render(p);
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    const handleResize = () => {
      lastP = -1;
      render(getProgress(lenis.scroll));
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(failsafe);
      window.removeEventListener('resize', handleResize);
      lenis.destroy();
      onLenisReady?.(null);
    };
  }, [onLenisReady]);

  const handleNavClick = (event: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (!onNavigate) return;
    event.preventDefault();
    onNavigate(href);
  };

  return (
    <main className="dive" id="dive" ref={diveRef}>
      <div className="stage">
        <div className="card" id="card">
          <div className="frame" id="frame" ref={frameRef}>
            {/* 1. Sky */}
            <img
              ref={skyRef}
              src={SCENE_LAYERS.sky}
              alt=""
              decoding="async"
              draggable={false}
              referrerPolicy="no-referrer"
              className="layer"
            />
            {/* 2. Side halls */}
            <img
              ref={sideRef}
              src={SCENE_LAYERS.side}
              alt=""
              decoding="async"
              draggable={false}
              referrerPolicy="no-referrer"
              className="layer"
            />
            {/* 3. Stairs base */}
            <img
              ref={stairsBaseRef}
              src={SCENE_LAYERS.stairs}
              alt=""
              decoding="async"
              draggable={false}
              referrerPolicy="no-referrer"
              className="layer"
            />
            {/* 4. Main hall */}
            <img
              ref={hallRef}
              src={SCENE_LAYERS.hall}
              alt=""
              decoding="async"
              draggable={false}
              referrerPolicy="no-referrer"
              className="layer"
            />
            {/* 5. Stairs band 2 */}
            <img
              ref={stairsB2Ref}
              src={SCENE_LAYERS.stairs}
              alt=""
              decoding="async"
              draggable={false}
              referrerPolicy="no-referrer"
              className="layer"
              style={{
                maskImage: 'linear-gradient(to bottom, transparent 66%, #000 67.2%)',
                WebkitMaskImage: 'linear-gradient(to bottom, transparent 66%, #000 67.2%)',
              }}
            />
            {/* 6. People band 2 */}
            <img
              ref={peopleB2Ref}
              src={SCENE_LAYERS.people}
              alt=""
              decoding="async"
              draggable={false}
              referrerPolicy="no-referrer"
              className="layer"
              style={{
                maskImage:
                  'linear-gradient(to bottom, transparent 66.8%, #000 66.95%, #000 67.85%, transparent 68%)',
                WebkitMaskImage:
                  'linear-gradient(to bottom, transparent 66.8%, #000 66.95%, #000 67.85%, transparent 68%)',
              }}
            />
            {/* 7. Stairs band 3 */}
            <img
              ref={stairsB3Ref}
              src={SCENE_LAYERS.stairs}
              alt=""
              decoding="async"
              draggable={false}
              referrerPolicy="no-referrer"
              className="layer"
              style={{
                maskImage: 'linear-gradient(to bottom, transparent 72%, #000 73.2%)',
                WebkitMaskImage: 'linear-gradient(to bottom, transparent 72%, #000 73.2%)',
              }}
            />
            {/* 8. People band 3 */}
            <img
              ref={peopleB3Ref}
              src={SCENE_LAYERS.people}
              alt=""
              decoding="async"
              draggable={false}
              referrerPolicy="no-referrer"
              className="layer"
              style={{
                maskImage: 'linear-gradient(to bottom, transparent 67.5%, #000 68%, #000 100%)',
                WebkitMaskImage:
                  'linear-gradient(to bottom, transparent 67.5%, #000 68%, #000 100%)',
              }}
            />
            {/* 9–10. Larch (left & right halves) */}
            <img
              ref={larchLRef}
              src={SCENE_LAYERS.larch}
              alt=""
              decoding="async"
              draggable={false}
              referrerPolicy="no-referrer"
              className="layer"
              style={{ clipPath: 'inset(0 50% 0 0)' }}
            />
            <img
              ref={larchRRef}
              src={SCENE_LAYERS.larch}
              alt=""
              decoding="async"
              draggable={false}
              referrerPolicy="no-referrer"
              className="layer"
              style={{ clipPath: 'inset(0 0 0 50%)' }}
            />
            {/* 11. Pavilions */}
            <img
              ref={pavRef}
              src={SCENE_LAYERS.pav}
              alt=""
              decoding="async"
              draggable={false}
              referrerPolicy="no-referrer"
              className="layer"
            />
            {/* 12–13. Mid pines (left & right halves) */}
            <img
              ref={midLRef}
              src={SCENE_LAYERS.mid}
              alt=""
              decoding="async"
              draggable={false}
              referrerPolicy="no-referrer"
              className="layer"
              style={{ clipPath: 'inset(0 50% 0 0)' }}
            />
            <img
              ref={midRRef}
              src={SCENE_LAYERS.mid}
              alt=""
              decoding="async"
              draggable={false}
              referrerPolicy="no-referrer"
              className="layer"
              style={{ clipPath: 'inset(0 0 0 50%)' }}
            />
            {/* 14–15. Near pines (left & right halves) */}
            <img
              ref={nearLRef}
              src={SCENE_LAYERS.near}
              alt=""
              decoding="async"
              draggable={false}
              referrerPolicy="no-referrer"
              className="layer"
              style={{ clipPath: 'inset(0 50% 0 0)' }}
            />
            <img
              ref={nearRRef}
              src={SCENE_LAYERS.near}
              alt=""
              decoding="async"
              draggable={false}
              referrerPolicy="no-referrer"
              className="layer"
              style={{ clipPath: 'inset(0 0 0 50%)' }}
            />
            {/* 16–17. Cave (lake inside cave-in, walls pinned outside) */}
            <div className="cave" ref={caveRef} style={{ visibility: 'hidden' }}>
              <div className="cave-in" ref={caveInRef}>
                <img
                  src={SCENE_LAYERS.lake}
                  alt=""
                  decoding="async"
                  draggable={false}
                  referrerPolicy="no-referrer"
                  className="layer"
                />
              </div>
              <img
                src={SCENE_LAYERS.walls}
                alt=""
                decoding="async"
                draggable={false}
                referrerPolicy="no-referrer"
                className="layer"
              />
            </div>
            {/* 18. Ice-rock arch */}
            <img
              ref={archRef}
              src={SCENE_LAYERS.arch}
              alt=""
              decoding="async"
              draggable={false}
              referrerPolicy="no-referrer"
              className="layer layer-arch"
            />
            {/* 19. Prayer flags */}
            <img
              ref={flagsRef}
              src={SCENE_LAYERS.flags}
              alt=""
              decoding="async"
              draggable={false}
              referrerPolicy="no-referrer"
              className="layer"
              style={{
                opacity: 0,
                maskImage: 'linear-gradient(to bottom, transparent 1%, #000 13%, #000 100%)',
                WebkitMaskImage:
                  'linear-gradient(to bottom, transparent 1%, #000 13%, #000 100%)',
              }}
            />
          </div>

          {/* Transparent scroll-choreographed Three.js 3D sculpture layer */}
          <Scroll3DScene progressRef={progressRef} />

          {/* Beat 0: Opening Name over the lilac sky */}
          <div className="dive-title" ref={titleRef}>
            <h1 className="dive-title-name">{RESUME.name}</h1>
            <p className="dive-title-sub">
              Information Science &amp; Engineering · Bengaluru
            </p>
          </div>

          {/* Beat 1: Technical Skills (paired with floating 3D Ice-Crystal Astrolabe) */}
          <section
            ref={skillsPanelRef}
            aria-label="Technical Skills"
            className="dive-panel dive-panel-left"
          >
            <p className="dive-panel-kicker">Technical Skills</p>
            <h2 className="dive-panel-title">Engineering Stack</h2>
            <dl className="mt-4 divide-y divide-[rgba(20,24,42,0.12)]">
              {RESUME.skills.map((group) => (
                <div key={group.category} className="py-2 first:pt-1 last:pb-0">
                  <dt className="text-[12px] font-medium text-[#14182a]">{group.category}</dt>
                  <dd className="mt-0.5 text-[13px] leading-snug text-[#3b445e]">{group.items}</dd>
                </div>
              ))}
            </dl>
          </section>

          {/* Beat 2: Projects 01–04 (alternating opposite their 3D sculptural artifacts) */}
          {RESUME.projects.map((project, idx) => (
            <article
              key={project.title}
              ref={(el) => {
                projectPanelRefs.current[idx] = el;
              }}
              className={`dive-panel ${idx % 2 === 0 ? 'dive-panel-left' : 'dive-panel-right'}`}
            >
              <div className="flex items-baseline justify-between gap-4">
                <p className="dive-panel-kicker tabular-nums">
                  Project {project.index} / 04
                </p>
                <a
                  href={project.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[12.5px] font-medium text-[#14182a] underline-offset-4 hover:underline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-[#14182a] whitespace-nowrap shrink-0"
                >
                  GitHub
                  <ArrowUpRight className="w-3.5 h-3.5 opacity-75" aria-hidden="true" />
                </a>
              </div>
              <h2 className="dive-panel-title">{project.title}</h2>
              <ul className="mt-3.5 space-y-2 text-[14px] leading-relaxed text-[#3b445e]">
                {project.points.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
            </article>
          ))}

          {/* Centred bottom navigation row */}
          <nav className="nav" aria-label="Main">
            {NAV_LEFT.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="nav-link"
                style={{ '--i': item.index } as CSSProperties}
                onClick={(e) => handleNavClick(e, item.href)}
              >
                {item.label}
              </a>
            ))}
            <a
              href="#top"
              className="nav-logo"
              aria-label="Pravallika M home"
              style={{ '--i': 3 } as CSSProperties}
              onClick={(e) => handleNavClick(e, '#top')}
            >
              <MountainMark />
            </a>
            {NAV_RIGHT.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="nav-link"
                style={{ '--i': item.index } as CSSProperties}
                onClick={(e) => handleNavClick(e, item.href)}
              >
                {item.label}
              </a>
            ))}
          </nav>
        </div>
      </div>
    </main>
  );
}
