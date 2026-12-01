/**
 * BirthdayAudio
 * Plays the local background music file from the `music/` folder using a single
 * shared HTMLAudioElement instance so it never overlaps or restarts on scroll.
 */
(function (global) {
  'use strict';

  const MUSIC_FILE_PATH = 'music/Koodappirannor song.mp3';
  const COMFORTABLE_VOLUME = 0.38;

  class BirthdayAudio {
    constructor() {
      this.audio = null;
      this.hasError = false;
      this.isPlaying = false;
      this.isMuted = false;
      this.listeners = [];
    }

    onChange(fn) {
      this.listeners.push(fn);
    }

    emitState() {
      const state = {
        isPlaying: this.isPlaying,
        isMuted: this.isMuted,
        hasError: this.hasError
      };
      this.listeners.forEach((fn) => fn(state));
    }

    initAudio() {
      if (this.audio) return this.audio;

      const audio = new Audio();
      audio.src = encodeURI(MUSIC_FILE_PATH);
      audio.loop = true;
      audio.preload = 'auto';
      audio.volume = COMFORTABLE_VOLUME;
      audio.muted = this.isMuted;

      audio.addEventListener('play', () => {
        this.isPlaying = true;
        this.emitState();
      });

      audio.addEventListener('pause', () => {
        this.isPlaying = false;
        this.emitState();
      });

      audio.addEventListener('volumechange', () => {
        this.isMuted = audio.muted;
        this.emitState();
      });

      audio.addEventListener('error', () => {
        this.hasError = true;
        this.isPlaying = false;
        console.warn(
          `[BirthdayAudio] Could not load background music at "${MUSIC_FILE_PATH}". Continuing without background audio.`
        );
        this.emitState();
      });

      this.audio = audio;
      return audio;
    }

    /**
     * Starts playback on first user interaction.
     * If already playing, does nothing (prevents overlap or restart).
     */
    start() {
      const audio = this.initAudio();
      if (this.hasError) return;
      if (!audio.paused) return;

      const playPromise = audio.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch((err) => {
          console.warn(
            `[BirthdayAudio] Unable to start "${MUSIC_FILE_PATH}":`,
            err && err.message ? err.message : err
          );
          this.isPlaying = false;
          this.emitState();
        });
      }
    }

    togglePlayPause() {
      const audio = this.initAudio();
      if (this.hasError) {
        console.warn(`[BirthdayAudio] Music file unavailable: "${MUSIC_FILE_PATH}".`);
        return;
      }

      if (audio.paused) {
        this.start();
      } else {
        audio.pause();
      }
    }

    toggleMute() {
      const audio = this.initAudio();
      if (this.hasError) {
        console.warn(`[BirthdayAudio] Music file unavailable: "${MUSIC_FILE_PATH}".`);
        return;
      }

      audio.muted = !audio.muted;
      this.isMuted = audio.muted;

      // If unmuted before playback started, start playing cleanly
      if (!this.isMuted && audio.paused) {
        this.start();
      } else {
        this.emitState();
      }
    }
  }

  global.BirthdayAudio = new BirthdayAudio();
})(window);
