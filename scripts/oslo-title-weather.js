/* Snow on the Christmas title uses the same grains and ice crystals as the
   promenade. Work in the game's 540-unit space at any cover size. */
(() => {
  "use strict";
  let active;
  const height = 540;
  const clamp = n => Math.max(0, Math.min(1, n));
  const smooth = n => n * n * (3 - 2 * n);

  function start(canvas) {
    if (!canvas || active?.canvas === canvas) return;
    stop();
    const ctx = canvas.getContext("2d");
    const weather = window.LR_OSLO;
    if (!ctx || !weather) return;

    const atlas = weather.snowAtlas(), cell = weather.snowCell;
    const menu = document.getElementById("intro");
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let width = 0, clock = 9.7, previous = 0, frame = 0;
    let textArea;
    // Never advance the weather by time spent in a hidden tab or paused frame.
    // A fixed initial phase gives the first paint snow throughout the sky.
    function paint(now) {
      frame = 0;
      if (document.hidden || width <= 0) return;
      if (!motion.matches && previous) clock += Math.min(.055, (now - previous) / 1000);
      previous = now;
      ctx.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
      ctx.clearRect(0, 0, width, height);
      const reduced = motion.matches, time = clock;
      const count = reduced ? 34 : weather.count(width, 1, false);
      const sparkleLight = .5 + .5 * Math.sin(time * .37);

      function drawCrystal(index, span, regionX, extra) {
        // Gentle harbour breeze. Using the same phase field as gameplay keeps
        // the shape and direction of the precipitation consistent on launch.
        const p = weather.flake(index, span, height, time * .88, 0);
        const x = regionX + p.x, y = p.y;
        if (x < -12 || x > width + 12 || y < -12 || y > height + 12) return;
        let opacity = p.alpha * (reduced ? .52 : .95);
        if (extra) {
          // The concentrated near-field stream crosses the figure and boots.
          // Feather its side and upper boundaries to avoid a visible particle emitter.
          opacity *= clamp(p.x / 45) * clamp((span - p.x) / 45);
          opacity *= smooth(clamp((y - height * .40) / (height * .36)));
        }
        if (textArea) {
          const dx = Math.max(textArea.left - x, 0, x - textArea.right);
          const dy = Math.max(textArea.top - y, 0, y - textArea.bottom);
          opacity *= .26 + .74 * smooth(clamp((dx + dy) / 65));
        }
        if (opacity < .03) return;
        const size = p.size * (extra ? 1.3 : p.depth === 2 ? 1.12 : 1);
        ctx.globalAlpha = opacity;
        ctx.drawImage(atlas, p.shape * cell, p.pose * cell, cell, cell,
          x - size / 2, y - size / 2, size, size);
        // A few close ice facets briefly catch a point of light as they turn.
        if (!reduced && p.depth === 2 && index % 7 === 0 && p.shape !== 4) {
          const catchLight = Math.max(0, Math.cos(time * 1.8 + index * 2.37) - .9) * 10;
          if (catchLight > .05) {
            ctx.globalAlpha = opacity * catchLight * (.42 + sparkleLight * .26);
            const arm = size * .55;
            ctx.fillStyle = "#fff8dc";
            ctx.fillRect(x - arm, y - .42, arm * 2, .84);
            ctx.fillRect(x - .42, y - arm, .84, arm * 2);
          }
        }
      }

      for (let i = 0; i < count; i++) drawCrystal(i, width, 0, false);
      if (!reduced) {
        const span = width * .58, startX = width - span;
        for (let i = 0; i < 26; i++) {
          // Indices in the field's nearest two planes have feathered edges
          // and larger silhouettes than the distant harbour snow.
          drawCrystal(i * 9 + 7 + i % 2, span, startX, true);
        }
      }
      ctx.globalAlpha = 1;
      if (!reduced) frame = requestAnimationFrame(paint);
    }

    function refresh() {
      if (frame) cancelAnimationFrame(frame);
      frame = 0; previous = 0;
      if (document.hidden) return;
      const box = canvas.getBoundingClientRect();
      if (box.width <= 0 || box.height <= 0) { width = 0; return; }
      const units = height / box.height;
      width = box.width * units;
      // Semi-transparent crystals need just enough resolution to retain
      // their small branches at phone size. Keep this independent of gameplay DPR.
      const ratio = Math.min(devicePixelRatio || 1, 1.5, 2048 / box.width, 1200 / box.height);
      const pixelsX = Math.max(1, Math.round(box.width * ratio));
      const pixelsY = Math.max(1, Math.round(box.height * ratio));
      if (canvas.width !== pixelsX) canvas.width = pixelsX;
      if (canvas.height !== pixelsY) canvas.height = pixelsY;
      if (menu) {
        const area = menu.getBoundingClientRect();
        textArea = {
          left: (area.left - box.left) * units - 5, right: (area.right - box.left) * units + 5,
          top: (area.top - box.top) * units - 6, bottom: (area.bottom - box.top) * units + 6
        };
      }
      paint(performance.now());
    }

    const observer = new ResizeObserver(refresh);
    active = {canvas, dispose() {
      cancelAnimationFrame(frame);
      observer.disconnect();
      motion.removeEventListener("change", refresh);
      document.removeEventListener("visibilitychange", refresh);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }};
    observer.observe(canvas);
    if (menu) observer.observe(menu);
    motion.addEventListener("change", refresh);
    document.addEventListener("visibilitychange", refresh);
    refresh();
  }

  function stop() {
    active?.dispose();
    active = null;
  }

  window.LR_OSLO_TITLE_WEATHER = {start, stop};
})();
