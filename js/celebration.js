/**
 * Page 2 & Ambient Celebration Generators
 * - Elegant 2D Fireworks Canvas (with viewport & visibility gating)
 * - Twinkling Starfields
 * - Continuously Recycled Floating 2D Balloons (varied speed, sway & rotation)
 * - Floating Hearts in Memories
 */
(function (global) {
  'use strict';

  const FIREWORK_COLORS = ['#F6E4B8', '#E5C585', '#F4B8C4', '#FFF5E1', '#DDA19F'];
  const BALLOON_PALETTE = [
    ['#F6E4B8', '#BA8F42'],
    ['#F9D4DC', '#C97B8C'],
    ['#FFF6E8', '#D6B785'],
    ['#E8B4BE', '#9B5868'],
    ['#D9C3F7', '#7F68A8'],
    ['#BFD6FF', '#6283C4']
  ];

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
   * Soft, Elegant 2D Canvas Fireworks (No rapid strobing)
   */
  class FireworksSystem {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas ? canvas.getContext('2d') : null;
      this.sparks = [];
      this.active = false;
      this.visible = true;
      this.running = false;
      this.rafId = null;
      this.initialized = false;
      this.lastLaunch = 0;
      this.resize = this.resize.bind(this);
      this.tick = this.tick.bind(this);
    }

    init() {
      if (!this.canvas || !this.ctx || this.initialized) return;
      this.initialized = true;
      this.resize();
      global.addEventListener('resize', this.resize, { passive: true });
    }

    start() {
      this.active = true;
      if (!this.running) {
        this.running = true;
        this.tick(0);
      }
      this.launchBurst(this.width * 0.25, this.height * 0.28);
      global.setTimeout(() => this.launchBurst(this.width * 0.76, this.height * 0.24), 450);
    }

    setVisible(isVisible) {
      this.visible = Boolean(isVisible);
      if (this.active && this.visible && !this.running) {
        this.running = true;
        this.tick(0);
      }
    }

    resize() {
      if (!this.canvas) return;
      const dpr = Math.min(global.devicePixelRatio || 1, 2);
      this.width = this.canvas.clientWidth || global.innerWidth;
      this.height = this.canvas.clientHeight || global.innerHeight;
      this.canvas.width = this.width * dpr;
      this.canvas.height = this.height * dpr;
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    launchBurst(cx, cy) {
      if (isMotionPaused() || !this.visible) return;
      const x = cx !== undefined ? cx : this.width * (0.16 + Math.random() * 0.68);
      const y = cy !== undefined ? cy : this.height * (0.14 + Math.random() * 0.36);
      const color = FIREWORK_COLORS[Math.floor(Math.random() * FIREWORK_COLORS.length)];
      const count = isMobileViewport() ? 22 : 34;

      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.15;
        const speed = 1.4 + Math.random() * 2.8;
        this.sparks.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          radius: 1.5 + Math.random() * 1.8,
          alpha: 0.95,
          decay: 0.011 + Math.random() * 0.008,
          color
        });
      }
    }

    tick(timestamp) {
      if (!this.visible && this.sparks.length === 0) {
        this.running = false;
        this.rafId = null;
        return;
      }

      this.ctx.clearRect(0, 0, this.width, this.height);
      const paused = isMotionPaused();

      if (this.active && this.visible && !paused && timestamp - this.lastLaunch > 1900) {
        this.lastLaunch = timestamp;
        this.launchBurst();
      }

      for (let i = this.sparks.length - 1; i >= 0; i--) {
        const s = this.sparks[i];
        if (!paused) {
          s.vx *= 0.975;
          s.vy = s.vy * 0.975 + 0.028;
          s.x += s.vx;
          s.y += s.vy;
          s.alpha -= s.decay;
        }

        if (s.alpha <= 0) {
          this.sparks.splice(i, 1);
          continue;
        }

        this.ctx.globalAlpha = s.alpha;
        this.ctx.fillStyle = s.color;
        this.ctx.beginPath();
        this.ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
        this.ctx.fill();
      }

      this.ctx.globalAlpha = 1;
      this.rafId = global.requestAnimationFrame(this.tick);
    }
  }

  /**
   * Populate Twinkling Stars (scaled smoothly for mobile vs desktop)
   */
  function populateStarfield(container, count) {
    if (!container) return;
    container.innerHTML = '';
    const base = count || 34;
    const total = isMobileViewport() ? Math.max(18, Math.round(base * 0.58)) : base;
    for (let i = 0; i < total; i++) {
      const star = document.createElement('span');
      const isCross = i % 5 === 0;
      star.className = isCross ? 'star-twinkle star-twinkle--cross' : 'star-twinkle';
      star.style.left = `${Math.random() * 96 + 1}%`;
      star.style.top = `${Math.random() * 92 + 2}%`;
      star.style.setProperty('--star-size', isCross ? `${8 + Math.random() * 8}px` : `${2.5 + Math.random() * 3.5}px`);
      star.style.setProperty('--twinkle-dur', `${2.6 + Math.random() * 3.4}s`);
      star.style.setProperty('--twinkle-delay', `${Math.random() * 3.5}s`);
      container.appendChild(star);
    }
  }

  function randomizeBalloonProps(balloon, index, total, initialLoad) {
    const [main, shade] = BALLOON_PALETTE[Math.floor(Math.random() * BALLOON_PALETTE.length)];
    const mobile = isMobileViewport();
    const minLeft = 4;
    const maxLeft = mobile ? 84 : 92;
    const slice = (maxLeft - minLeft) / total;
    const leftPos = initialLoad
      ? minLeft + index * slice + Math.random() * slice * 0.75
      : minLeft + Math.random() * (maxLeft - minLeft);

    const size = (mobile ? 32 : 38) + Math.random() * (mobile ? 18 : 26);
    const dur = 10 + Math.random() * 8.5;
    const drift = (Math.random() - 0.5) * (mobile ? 48 : 88);
    const sway = (mobile ? 8 : 12) + Math.random() * 14;
    const swayDur = 2.6 + Math.random() * 2.2;
    const rot = 4 + Math.random() * 9;

    balloon.style.setProperty('--b-left', `${leftPos.toFixed(2)}%`);
    balloon.style.setProperty('--b-size', `${size.toFixed(1)}px`);
    balloon.style.setProperty('--b-dur', `${dur.toFixed(2)}s`);
    balloon.style.setProperty('--b-drift', `${drift.toFixed(1)}px`);
    balloon.style.setProperty('--b-sway', `${sway.toFixed(1)}px`);
    balloon.style.setProperty('--b-sway-dur', `${swayDur.toFixed(2)}s`);
    balloon.style.setProperty('--b-rot', `${rot.toFixed(1)}deg`);
    balloon.style.setProperty('--b-color', main);
    balloon.style.setProperty('--b-shade', shade);

    if (initialLoad) {
      // Negative delays make balloons already float visibly across the screen immediately
      const negativeDelay = -(Math.random() * dur * 0.85);
      balloon.style.setProperty('--b-delay', `${negativeDelay.toFixed(2)}s`);
    }
  }

  /**
   * Populate Continuous Rising & Dynamically Recycled 2D Balloons
   */
  function populateBalloons(container, count) {
    if (!container) return;
    container.innerHTML = '';

    const base = count || 13;
    const total = isMobileViewport() ? 7 : base;

    for (let i = 0; i < total; i++) {
      const balloon = document.createElement('div');
      balloon.className = 'balloon';
      randomizeBalloonProps(balloon, i, total, true);

      const inner = document.createElement('div');
      inner.className = 'balloon-inner';
      const body = document.createElement('div');
      body.className = 'balloon-body';
      const string = document.createElement('div');
      string.className = 'balloon-string';

      inner.appendChild(body);
      inner.appendChild(string);
      balloon.appendChild(inner);

      // Randomize position, speed, color & drift each time a balloon finishes rising
      balloon.addEventListener('animationiteration', (e) => {
        if (e.target === balloon) {
          randomizeBalloonProps(balloon, i, total, false);
        }
      });

      container.appendChild(balloon);
    }
  }

  /**
   * Populate Floating Blush Hearts in Memories Section
   */
  function populateFloatingHearts(container, count) {
    if (!container) return;
    container.innerHTML = '';
    const base = count || 14;
    const total = isMobileViewport() ? 8 : base;
    for (let i = 0; i < total; i++) {
      const heart = document.createElement('span');
      heart.className = 'floating-heart-bg';
      heart.textContent = i % 3 === 0 ? '♡' : '♥';
      heart.style.setProperty('--h-left', `${4 + Math.random() * 90}%`);
      heart.style.setProperty('--h-size', `${14 + Math.random() * 14}px`);
      heart.style.setProperty('--h-dur', `${10 + Math.random() * 8}s`);
      heart.style.setProperty('--h-delay', `${-(Math.random() * 8)}s`);
      container.appendChild(heart);
    }
  }

  global.FireworksSystem = FireworksSystem;
  global.populateStarfield = populateStarfield;
  global.populateBalloons = populateBalloons;
  global.populateFloatingHearts = populateFloatingHearts;
})(window);
