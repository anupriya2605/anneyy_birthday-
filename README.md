# Birthday Surprise Website for ANNEYYYYY ❤️

A cinematic, 100% 2D interactive birthday surprise website built with pure HTML, CSS, and JavaScript (no 3D models or Three.js).

## Project Structure

- `index.html` — All 6 chapters of the surprise journey (Door Entrance → Celebration → Special Message → Memories → Future Wishes → Final Surprise)
- `css/tokens.css` — Color palette (midnight navy, champagne gold, warm cream, blush pink, rose gold), typography, and accessibility rules
- `css/door.css` — Page 1 ornate double-door 2D opening animation, golden rays, and CTA
- `css/celebration.css` — Page 2 balloons, starfield, fireworks, and bespoke 2D SVG cake
- `css/sections.css` — Pages 3–6, subtle chapter progress rail, floating controls, and photo lightbox
- `js/audio.js` — Local background music player playing `music/Koodappirannor song.mp3` (starts on `"OPEN YOUR SURPRISE"`, with Play/Pause and Mute/Unmute controls)
- `js/particles.js` — 2D Canvas golden sparkling dots and doorway balloon burst
- `js/celebration.js` — 2D Canvas fireworks, twinkling starfields, floating balloons, and floating hearts
- `js/scroll-effects.js` — Scroll-triggered paragraph/card reveals and chapter progress tracking
- `js/app.js` — Main journey orchestrator
- `assets/images/1.jpeg` ... `6.jpeg` — Personal memory photographs displayed in their original aspect ratios

## Customizing Captions

Update each photo's caption in `index.html` inside `<p class="memory-caption-title">...</p>`.

## Background Music

The website plays your local track at `music/Koodappirannor song.mp3` in a seamless loop once the visitor clicks **OPEN YOUR SURPRISE**, with floating **Play/Pause** and **Mute/Unmute** controls. To swap tracks later, update `MUSIC_FILE_PATH` in `js/audio.js`.

## Running Locally or Deploying Online

- **Locally:** Double-click `index.html` to open directly in any modern browser, or run `npx serve .` in this folder.
- **Online:** Upload the entire folder to Netlify, Vercel, GitHub Pages, or Cloudflare Pages as a static site.
