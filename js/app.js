/**
 * Main Orchestrator for ANNEYYYYY ❤️'s Birthday Surprise Journey
 */
(function (global) {
  'use strict';

  document.addEventListener('DOMContentLoaded', () => {
    const doorStage = document.getElementById('doorStage');
    const openSurpriseBtn = document.getElementById('openSurpriseBtn');
    const doorBurstLayer = document.getElementById('doorBurstLayer');
    const journeyMain = document.getElementById('journey');
    const celebrationSection = document.getElementById('celebration');

    const musicPlayPauseBtn = document.getElementById('musicPlayPauseBtn');
    const musicPlayPauseLabel = document.getElementById('musicPlayPauseLabel');
    const musicToggleBtn = document.getElementById('musicToggleBtn');
    const musicToggleLabel = document.getElementById('musicToggleLabel');
    const motionToggleBtn = document.getElementById('motionToggleBtn');
    const motionToggleLabel = document.getElementById('motionToggleLabel');

    const cakeShowcase = document.getElementById('cakeShowcase');
    const candleToggleBtn = document.getElementById('candleToggleBtn');

    const makeWishBtn = document.getElementById('makeWishBtn');
    const wishFeedback = document.getElementById('wishFeedback');
    const replayDoorBtn = document.getElementById('replayDoorBtn');

    const lightboxModal = document.getElementById('lightboxModal');
    const lightboxImg = document.getElementById('lightboxImg');
    const lightboxCaption = document.getElementById('lightboxCaption');
    const lightboxCounter = document.getElementById('lightboxCounter');
    const lightboxCloseBtn = document.getElementById('lightboxCloseBtn');
    const lightboxPrevBtn = document.getElementById('lightboxPrevBtn');
    const lightboxNextBtn = document.getElementById('lightboxNextBtn');

    // Initialize Particle & Celebration Engines
    const doorParticles = new global.GoldenParticlesField(document.getElementById('doorParticlesCanvas'), 55);
    doorParticles.init();

    const finaleParticles = new global.GoldenParticlesField(document.getElementById('finaleParticlesCanvas'), 65);
    finaleParticles.init();
    finaleParticles.setActive(false);

    const fireworks = new global.FireworksSystem(document.getElementById('fireworksCanvas'));
    fireworks.init();

    global.populateStarfield(document.getElementById('celebrationStars'), 38);
    global.populateStarfield(document.getElementById('finaleStars'), 44);
    global.populateBalloons(document.getElementById('celebrationBalloons'), 13);
    global.populateFloatingHearts(document.getElementById('floatingHeartsLayer'), 14);

    // Pause heavy offscreen canvas loops when not near viewport
    if ('IntersectionObserver' in global) {
      const finaleSection = document.getElementById('finale');
      const perfObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.target === celebrationSection) {
              fireworks.setVisible(entry.isIntersecting);
            } else if (entry.target === finaleSection) {
              finaleParticles.setActive(entry.isIntersecting);
            }
          });
        },
        { rootMargin: '150px 0px' }
      );
      if (celebrationSection) perfObserver.observe(celebrationSection);
      if (finaleSection) perfObserver.observe(finaleSection);
    }

    if (typeof global.initScrollEffects === 'function') {
      global.initScrollEffects();
    }

    // Audio UI synchronization
    function syncAudioUI(state) {
      const playingAudible = state.isPlaying && !state.isMuted;

      if (musicPlayPauseBtn && musicPlayPauseLabel) {
        musicPlayPauseBtn.classList.toggle('is-playing', playingAudible);
        musicPlayPauseBtn.setAttribute(
          'aria-label',
          state.isPlaying ? 'Pause background music' : 'Play background music'
        );
        musicPlayPauseLabel.textContent = state.isPlaying ? 'Pause' : 'Play';
      }

      if (musicToggleBtn && musicToggleLabel) {
        musicToggleBtn.classList.toggle('is-muted', state.isMuted);
        musicToggleBtn.setAttribute(
          'aria-label',
          state.isMuted ? 'Unmute background music' : 'Mute background music'
        );
        musicToggleLabel.textContent = state.isMuted ? 'Unmute' : 'Mute';
      }
    }

    global.BirthdayAudio.onChange(syncAudioUI);
    if (musicPlayPauseBtn) {
      musicPlayPauseBtn.addEventListener('click', () => {
        global.BirthdayAudio.togglePlayPause();
      });
    }
    if (musicToggleBtn) {
      musicToggleBtn.addEventListener('click', () => {
        global.BirthdayAudio.toggleMute();
      });
    }

    // Ambient Motion Pause / Resume (WCAG 2.2.2)
    if (motionToggleBtn && motionToggleLabel) {
      const reduced = global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reduced) {
        document.body.classList.add('motion-paused');
        motionToggleLabel.textContent = 'Resume Motion';
      }

      motionToggleBtn.addEventListener('click', () => {
        const paused = document.body.classList.toggle('motion-paused');
        motionToggleLabel.textContent = paused ? 'Resume Motion' : 'Pause Motion';
      });
    }

    // Door Opening Sequence (Page 1 -> Page 2)
    let hasOpened = false;
    function openMagicalDoor() {
      if (hasOpened) return;
      hasOpened = true;
      openSurpriseBtn.disabled = true;

      // Start music only after user interaction (continues without restart if already playing)
      global.BirthdayAudio.start();

      // Trigger 2D doors swing outward + golden light bloom
      doorStage.classList.add('is-opening');

      // Burst balloons outward from doorway center
      global.setTimeout(() => {
        global.burstBalloonsFromDoor(doorBurstLayer);
      }, 360);

      // Reveal Page 2 & unlock smooth scrolling
      global.setTimeout(() => {
        document.body.classList.remove('scroll-locked');
        document.body.classList.add('journey-unlocked');
        journeyMain.removeAttribute('aria-hidden');
        global.scrollTo(0, 0);

        doorStage.classList.add('is-entered');
        doorParticles.setActive(false);
        celebrationSection.classList.add('is-active');

        fireworks.start();
      }, 1750);
    }

    if (openSurpriseBtn) {
      openSurpriseBtn.addEventListener('click', openMagicalDoor);
    }

    // Replay the Door Entrance from the Finale
    if (replayDoorBtn) {
      replayDoorBtn.addEventListener('click', () => {
        hasOpened = false;
        openSurpriseBtn.disabled = false;
        global.scrollTo({ top: 0, behavior: 'auto' });
        document.body.classList.add('scroll-locked');
        document.body.classList.remove('journey-unlocked');
        journeyMain.setAttribute('aria-hidden', 'true');
        celebrationSection.classList.remove('is-active');
        doorStage.classList.remove('is-entered', 'is-opening');
        doorParticles.setActive(true);
        if (doorBurstLayer) doorBurstLayer.innerHTML = '';
      });
    }

    // Birthday Cake Candle Blow-out / Relight Interaction
    if (cakeShowcase && candleToggleBtn) {
      candleToggleBtn.addEventListener('click', () => {
        const isOut = cakeShowcase.classList.toggle('candles-out');
        if (isOut) {
          candleToggleBtn.textContent = 'Relight Birthday Candles ✨';
          fireworks.launchBurst(global.innerWidth * 0.5, global.innerHeight * 0.3);
        } else {
          candleToggleBtn.textContent = 'Make a Wish & Blow Out Candles ✨';
        }
      });
    }

    // Page 6: MAKE ANOTHER WISH ✨ golden light dot sparkle celebration
    const WISH_NOTES = [
      'Your wish has been sent to the stars for ANNEYYYYY ❤️ ✨',
      'May this year bring endless joy and proud moments ❤️',
      'Another golden wish glowing brightly in the night sky ✨'
    ];
    let wishCount = 0;

    if (makeWishBtn) {
      makeWishBtn.addEventListener('click', () => {
        finaleParticles.addGlowBurst(42);

        if (wishFeedback) {
          wishFeedback.textContent = WISH_NOTES[wishCount % WISH_NOTES.length];
          wishFeedback.classList.add('is-shown');
        }
        wishCount += 1;
      });
    }

    // Detect each memory photo's natural dimensions & preserve original aspect ratio
    const memoryFrames = Array.from(document.querySelectorAll('.memory-frame'));

    function registerImageDimensions(frame, img) {
      if (!img || !img.naturalWidth || !img.naturalHeight) return;
      const w = img.naturalWidth;
      const h = img.naturalHeight;
      const ratio = w / h;
      let orientation = 'square';
      if (ratio > 1.08) orientation = 'landscape';
      else if (ratio < 0.92) orientation = 'portrait';

      frame.dataset.orientation = orientation;
      frame.dataset.naturalWidth = String(w);
      frame.dataset.naturalHeight = String(h);
      const wrap = frame.querySelector('.memory-photo-wrap');
      if (wrap) {
        wrap.style.aspectRatio = `${w} / ${h}`;
      }
    }

    memoryFrames.forEach((frame) => {
      const img = frame.querySelector('.memory-photo');
      if (!img) return;
      if (img.complete && img.naturalWidth > 0) {
        registerImageDimensions(frame, img);
      } else {
        img.addEventListener('load', () => registerImageDimensions(frame, img), { once: true });
      }
    });

    // Memory Photo Gallery Full-Screen Lightbox with Prev / Next & Keyboard Navigation
    let lastFocusedFrame = null;
    let currentLightboxIndex = 0;

    function showLightboxAt(index) {
      if (!memoryFrames.length || !lightboxModal) return;
      const total = memoryFrames.length;
      currentLightboxIndex = ((index % total) + total) % total;

      const frame = memoryFrames[currentLightboxIndex];
      const img = frame.querySelector('img');
      const caption = frame.querySelector('.memory-caption-title');
      if (!img) return;

      lightboxImg.src = img.src;
      lightboxImg.alt = img.alt;
      lightboxCaption.textContent = caption ? caption.textContent : '';
      if (lightboxCounter) {
        lightboxCounter.textContent = `${currentLightboxIndex + 1} / ${total}`;
      }
    }

    function openLightbox(index) {
      if (!lightboxModal) return;
      lastFocusedFrame = memoryFrames[index] || null;
      showLightboxAt(index);
      lightboxModal.hidden = false;
      global.requestAnimationFrame(() => {
        lightboxModal.classList.add('is-open');
      });
      if (lightboxCloseBtn) lightboxCloseBtn.focus();
    }

    function closeLightbox() {
      if (!lightboxModal) return;
      lightboxModal.classList.remove('is-open');
      global.setTimeout(() => {
        lightboxModal.hidden = true;
        if (lastFocusedFrame) lastFocusedFrame.focus();
      }, 320);
    }

    memoryFrames.forEach((frame, idx) => {
      frame.addEventListener('click', () => openLightbox(idx));
      frame.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openLightbox(idx);
        }
      });
    });

    if (lightboxPrevBtn) {
      lightboxPrevBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        showLightboxAt(currentLightboxIndex - 1);
      });
    }
    if (lightboxNextBtn) {
      lightboxNextBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        showLightboxAt(currentLightboxIndex + 1);
      });
    }
    if (lightboxCloseBtn) {
      lightboxCloseBtn.addEventListener('click', closeLightbox);
    }
    if (lightboxModal) {
      lightboxModal.addEventListener('click', (e) => {
        if (e.target === lightboxModal) closeLightbox();
      });
    }
    document.addEventListener('keydown', (e) => {
      if (!lightboxModal || lightboxModal.hidden) return;
      if (e.key === 'Escape') {
        closeLightbox();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        showLightboxAt(currentLightboxIndex - 1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        showLightboxAt(currentLightboxIndex + 1);
      }
    });
  });
})(window);
