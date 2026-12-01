/**
 * Scroll Effects & Journey Progress Tracking
 * - Staggered paragraph-by-paragraph & card-by-card IntersectionObserver reveals
 * - Top hairline scroll progress bar
 * - Active chapter indicator on the subtle right-side rail
 */
(function (global) {
  'use strict';

  function initScrollEffects() {
    const revealEls = Array.from(document.querySelectorAll('.reveal-on-scroll'));
    const chapters = Array.from(document.querySelectorAll('[data-chapter]'));
    const railDots = Array.from(document.querySelectorAll('.rail-dot'));
    const progressFill = document.getElementById('topProgressFill');

    // Reduced motion: show everything immediately
    const reduced = global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || !('IntersectionObserver' in global)) {
      revealEls.forEach((el) => el.classList.add('is-visible'));
    } else {
      const revealObserver = new IntersectionObserver(
        (entries) => {
          // Stagger items entering in the same viewport batch
          let batchIndex = 0;
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            const target = entry.target;
            const delay = Math.min(batchIndex * 110, 440);
            batchIndex += 1;
            target.style.transitionDelay = `${delay}ms`;
            target.classList.add('is-visible');
            revealObserver.unobserve(target);
          });
        },
        {
          root: null,
          rootMargin: '0px 0px -10% 0px',
          threshold: 0.14
        }
      );

      revealEls.forEach((el) => revealObserver.observe(el));
    }

    // Chapter tracking for the subtle progress rail
    if ('IntersectionObserver' in global && chapters.length && railDots.length) {
      const chapterObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            const name = entry.target.getAttribute('data-chapter');
            railDots.forEach((dot) => {
              dot.classList.toggle('is-current', dot.getAttribute('data-target') === name);
            });
          });
        },
        {
          root: null,
          rootMargin: '-35% 0px -45% 0px',
          threshold: 0.01
        }
      );

      chapters.forEach((ch) => chapterObserver.observe(ch));
    }

    // Smooth chapter navigation on rail dot click
    railDots.forEach((dot) => {
      dot.addEventListener('click', () => {
        const id = dot.getAttribute('data-target');
        const target = id ? document.getElementById(id) : null;
        if (target) {
          target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
        }
      });
    });

    // Top scroll progress bar
    function updateScrollProgress() {
      if (!progressFill) return;
      const maxScroll = document.documentElement.scrollHeight - global.innerHeight;
      const pct = maxScroll > 0 ? Math.min(100, Math.max(0, (global.scrollY / maxScroll) * 100)) : 0;
      progressFill.style.width = `${pct.toFixed(2)}%`;
    }

    global.addEventListener('scroll', updateScrollProgress, { passive: true });
    global.addEventListener('resize', updateScrollProgress, { passive: true });
    updateScrollProgress();
  }

  global.initScrollEffects = initScrollEffects;
})(window);
