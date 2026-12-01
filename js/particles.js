/**
 * 2D Golden Light Dot Particles & Door-Burst Balloon Systems
 * Pure 2D HTML5 Canvas + DOM (zero 3D or Three.js, no paper confetti).
 */
(function (global) {
  'use strict';

  function prefersReducedMotion() {
    return global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  function isMotionPaused() {
    return document.body.classList.contains('motion-paused') || prefersReducedMotion() || document.hidden;
  }

  function isMobileViewport() {
    return global.innerWidth <= 640;
  }

  /**
   * Subtle Floating Golden Dust Field (small glowing round dots only)
   */
  class GoldenParticlesField {
    constructor(canvas, count) {
      this.canvas = canvas;
      this.ctx = canvas ? canvas.getContext('2d') : null;
      this.baseCount = count || 48;
      this.particles = [];
      this.burstDots = [];
      this.running = false;
      this.active = true;
      this.rafId = null;
      this.initialized = false;
      this.resize = this.resize.bind(this);
      this.tick = this.tick.bind(this);
    }

    init() {
      if (!this.canvas || !this.ctx || this.initialized) return;
      this.initialized = true;
      this.resize();
      global.addEventListener('resize', this.resize, { passive: true });
      this.spawn();
      this.setActive(true);
    }

    setActive(shouldRun) {
      this.active = Boolean(shouldRun);
      if (this.active && !this.running) {
        this.running = true;
        this.tick();
      } else if (!this.active && this.running) {
        this.running = false;
        if (this.rafId) {
          global.cancelAnimationFrame(this.rafId);
          this.rafId = null;
        }
      }
    }

    resize() {
      if (!this.canvas) return;
      const dpr = Math.min(global.devicePixelRatio || 1, 2);
      const w = this.canvas.clientWidth || global.innerWidth;
      const h = this.canvas.clientHeight || global.innerHeight;
      this.width = w;
      this.height = h;
      this.canvas.width = w * dpr;
      this.canvas.height = h * dpr;
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    spawn() {
      const targetCount = isMobileViewport()
        ? Math.max(18, Math.round(this.baseCount * 0.5))
        : this.baseCount;
      this.particles = [];
      for (let i = 0; i < targetCount; i++) {
        this.particles.push({
          x: Math.random() * this.width,
          y: Math.random() * this.height,
          r: 1 + Math.random() * 2.2,
          vy: -(0.18 + Math.random() * 0.45),
          vx: (Math.random() - 0.5) * 0.25,
          alpha: 0.25 + Math.random() * 0.65,
          phase: Math.random() * Math.PI * 2,
          color: Math.random() > 0.22 ? '#F3DEB2' : '#F4B8C4'
        });
      }
    }

    /**
     * Gentle glowing light-dot shimmer burst (small round dots only)
     */
    addGlowBurst(count) {
      if (isMotionPaused()) return;
      const total = isMobileViewport() ? Math.min(count || 28, 22) : (count || 38);
      const cx = this.width / 2;
      const cy = this.height * 0.48;
      for (let i = 0; i < total; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 0.9 + Math.random() * 2.6;
        this.burstDots.push({
          x: cx,
          y: cy,
          r: 1.4 + Math.random() * 2.4,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.35,
          alpha: 0.95,
          decay: 0.012 + Math.random() * 0.008,
          color: Math.random() > 0.25 ? '#F6E4B8' : '#F9D4DC'
        });
      }
    }

    tick() {
      if (!this.running) return;
      this.ctx.clearRect(0, 0, this.width, this.height);

      const paused = isMotionPaused();
      for (let i = 0; i < this.particles.length; i++) {
        const p = this.particles[i];
        if (!paused) {
          p.x += p.vx + Math.sin(p.phase) * 0.14;
          p.y += p.vy;
          p.phase += 0.018;

          if (p.y < -12) {
            p.y = this.height + 12;
            p.x = Math.random() * this.width;
          }
          if (p.x < -12) p.x = this.width + 12;
          if (p.x > this.width + 12) p.x = -12;
        }

        const pulse = 0.65 + 0.35 * Math.sin(p.phase * 1.4);
        this.ctx.globalAlpha = p.alpha * pulse;
        this.ctx.fillStyle = p.color;
        this.ctx.beginPath();
        this.ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        this.ctx.fill();
      }

      for (let i = this.burstDots.length - 1; i >= 0; i--) {
        const d = this.burstDots[i];
        if (!paused) {
          d.vx *= 0.98;
          d.vy *= 0.98;
          d.x += d.vx;
          d.y += d.vy;
          d.alpha -= d.decay;
        }
        if (d.alpha <= 0) {
          this.burstDots.splice(i, 1);
          continue;
        }
        this.ctx.globalAlpha = d.alpha;
        this.ctx.fillStyle = d.color;
        this.ctx.beginPath();
        this.ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        this.ctx.fill();
      }

      this.ctx.globalAlpha = 1;
      this.rafId = global.requestAnimationFrame(this.tick);
    }
  }

  /**
   * 2D Balloons bursting outward from the doorway center when opened
   */
  function burstBalloonsFromDoor(container) {
    if (!container || prefersReducedMotion()) return;
    container.innerHTML = '';

    const colors = [
      ['#F6E4B8', '#CCA35A'],
      ['#F9D4DC', '#C7837E'],
      ['#FFF8ED', '#E5C585'],
      ['#F4B8C4', '#A85C6E'],
      ['#BBD2FF', '#5878B8']
    ];

    const count = isMobileViewport() ? 10 : 16;
    for (let i = 0; i < count; i++) {
      const [main, shade] = colors[i % colors.length];
      const el = document.createElement('div');
      el.style.position = 'absolute';
      el.style.left = '50%';
      el.style.top = '44%';
      const size = (isMobileViewport() ? 28 : 34) + Math.random() * 22;
      el.style.width = `${size}px`;
      el.style.height = `${size * 1.22}px`;
      el.style.borderRadius = '50% 50% 46% 46% / 44% 44% 56% 56%';
      el.style.background = `radial-gradient(circle at 32% 28%, rgba(255,255,255,0.75) 0%, ${main} 40%, ${shade} 100%)`;
      el.style.boxShadow = '0 10px 24px rgba(0,0,0,0.3)';
      el.style.transform = 'translate(-50%, -50%) scale(0.3)';
      el.style.opacity = '0';

      const spreadX = (Math.random() - 0.5) * (isMobileViewport() ? 76 : 86);
      const riseY = -(48 + Math.random() * 55);
      const rot = (Math.random() - 0.5) * 38;

      container.appendChild(el);

      if (typeof el.animate === 'function') {
        el.animate(
          [
            { transform: 'translate(-50%, -50%) scale(0.25) rotate(0deg)', opacity: 0 },
            { transform: `translate(calc(-50% + ${spreadX * 0.45}vw), calc(-50% + ${riseY * 0.35}vh)) scale(1) rotate(${rot * 0.5}deg)`, opacity: 0.95, offset: 0.25 },
            { transform: `translate(calc(-50% + ${spreadX}vw), calc(-50% + ${riseY}vh)) scale(1.06) rotate(${rot}deg)`, opacity: 0 }
          ],
          {
            duration: 1850 + Math.random() * 750,
            delay: Math.random() * 260,
            easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
            fill: 'forwards'
          }
        );
      }
    }
  }

  global.GoldenParticlesField = GoldenParticlesField;
  global.burstBalloonsFromDoor = burstBalloonsFromDoor;
})(window);
