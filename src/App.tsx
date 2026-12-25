import { useCallback, useRef } from 'react';
import type Lenis from 'lenis';
import { ScrollDiveHero } from './components/ScrollDiveHero';
import { PortfolioSections } from './components/PortfolioSections';

export default function App() {
  const lenisRef = useRef<Lenis | null>(null);

  const handleLenisReady = useCallback((lenis: Lenis | null) => {
    lenisRef.current = lenis;
  }, []);

  const handleNavigate = useCallback((href: string) => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const lenis = lenisRef.current;

    const scrollToY = (y: number) => {
      if (lenis && !prefersReducedMotion) {
        lenis.scrollTo(y, { duration: 1.5 });
      } else {
        window.scrollTo({ top: y, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
      }
    };

    if (href === '#top') {
      scrollToY(0);
      return;
    }

    if (href === '#skills-dive' || href === '#projects-dive') {
      if (prefersReducedMotion) {
        const fallback = document.querySelector<HTMLElement>(
          href === '#skills-dive' ? '#skills' : '#projects'
        );
        fallback?.scrollIntoView({ behavior: 'auto' });
        return;
      }
      const dive = document.querySelector<HTMLElement>('#dive');
      if (dive) {
        const range = Math.max(1, dive.offsetHeight - window.innerHeight);
        const targetProgress = href === '#skills-dive' ? 0.27 : 0.46;
        scrollToY(dive.offsetTop + range * targetProgress);
        return;
      }
    }

    const target = document.querySelector<HTMLElement>(href);
    if (!target) return;

    if (lenis && !prefersReducedMotion) {
      lenis.scrollTo(target, { duration: 1.4 });
    } else {
      target.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    }
  }, []);

  const handleBackToTop = useCallback(() => {
    handleNavigate('#top');
  }, [handleNavigate]);

  return (
    <div id="top">
      <ScrollDiveHero onNavigate={handleNavigate} onLenisReady={handleLenisReady} />
      <PortfolioSections onBackToTop={handleBackToTop} />
    </div>
  );
}
