// Drifting fine snow between the painted skyline and the promenade.
window.LR_OSLO_SKY = (() => {
  function noise(seed) {
    return () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
  }
  const random = noise(0x6b18d2);
  const wrap = (x, span) => x - Math.floor(x / span) * span;
  const dust = Array.from({length: 168}, () => {
    const depth = random();
    return {
      u: random(), v: random(), phase: random() * Math.PI * 2, depth,
      size: 1.7 + depth * depth * 4.4,
      opacity: 0.55 + random() * 0.43,
      speed: 21 + depth * 41 + random() * 9,
      cell: depth < 0.70 ? Math.floor(random() * 2) : 4,
      angle: Math.floor(random() * 12),
    };
  });

  // Snow carried in shallow sheets above the harbour. Each texture is made
  // of feathered, inclined wisps; transparent margins let sheets overlap.
  const veils = [];
  function veil(index) {
    if (veils[index]) return veils[index];
    const tile = document.createElement("canvas");
    tile.width = 460;
    tile.height = 130;
    const g = tile.getContext("2d");
    const random = noise(0xb23ad9 + index * 234503);
    for (let i = 0; i < 64; i++) {
      const x = random() * tile.width;
      const y = 27 + 27 * Math.sin(x / 116 + index * 2.9) + random() * 55;
      g.save();
      g.translate(x, y);
      g.rotate(-0.12 - random() * 0.21);
      g.scale(24 + random() * 50, 3 + random() * 12);
      const wash = g.createRadialGradient(0, 0, 0, 0, 0, 1);
      wash.addColorStop(0, i % 3 ? "rgba(219,228,247,.22)" : "rgba(255,235,228,.24)");
      wash.addColorStop(0.48, "rgba(215,227,244,.12)");
      wash.addColorStop(1, "rgba(202,221,244,0)");
      g.fillStyle = wash;
      g.fillRect(-1, -1, 2, 2);
      g.restore();
    }
    g.globalCompositeOperation = "destination-in";
    const fadeX = g.createLinearGradient(0, 0, tile.width, 0);
    for (const [offset, alpha] of [[0,0], [.14,1], [.86,1], [1,0]])
      fadeX.addColorStop(offset, `rgba(255,255,255,${alpha})`);
    g.fillStyle = fadeX;
    g.fillRect(0, 0, tile.width, tile.height);
    const fadeY = g.createLinearGradient(0, 0, 0, tile.height);
    for (const [offset, alpha] of [[0,0], [.22,1], [.68,1], [1,0]])
      fadeY.addColorStop(offset, `rgba(255,255,255,${alpha})`);
    g.fillStyle = fadeY;
    g.fillRect(0, 0, tile.width, tile.height);
    veils[index] = tile;
    return tile;
  }

  function draw(c, w, h, time, distance, reduced) {
    if (reduced || w <= 0 || h <= 0) return;
    const unit = h / 540;
    const gust = Math.sin(time * 0.43);
    const sheetWidth = 520 * unit, stride = sheetWidth * 0.81;
    const drift = distance * 0.041 + time * 6;
    const first = Math.floor(drift / stride) - 1;
    const last = Math.ceil((drift + w) / stride);
    const inheritedAlpha = c.globalAlpha;
    c.save();
    for (let i = first; i <= last; i++) {
      const kind = wrap(i, 3);
      c.globalAlpha = inheritedAlpha * (0.30 + 0.08 * Math.sin(time * 0.30 + i));
      const altitude = 0.112 + 0.033 * Math.sin(i * 1.9 + time * 0.18);
      c.drawImage(veil(kind), i * stride - drift, h * altitude, sheetWidth, 124 * unit);
    }

    // Grains drift through the veil at different depths. Continuous downward
    // travel, differential parallax and low-frequency eddies keep the snow
    // moving across the scene even in the still air between gusts.
    const atlas = LR_OSLO.snowAtlas(), cell = LR_OSLO.snowCell;
    const span = w + 28 * unit, band = h * 0.61, shell = band + 14 * unit;
    const count = Math.min(dust.length, Math.ceil((w / unit) / 5.9));
    for (let i = 0; i < count; i++) {
      const p = dust[i];
      const y = wrap(p.v * shell + time * p.speed * unit, shell) - 9 * unit;
      const eddy = Math.sin(time * (0.76 + p.depth * 0.4) + p.phase + y / (105 * unit));
      const x = wrap(p.u * span - distance * (0.059 + p.depth * 0.104)
        + unit * (time * (4 + p.depth * 8) + (gust + eddy) * (5 + p.depth * 5)), span) - 14 * unit;
      const edge = Math.min(1, Math.max(0, (band - y) / (h * 0.16)));
      const size = p.size * unit * (1 + 0.075 * eddy);
      c.globalAlpha = inheritedAlpha * p.opacity * edge;
      c.drawImage(atlas, p.cell * cell, p.angle * cell, cell, cell, x, y, size, size);
    }
    c.restore();
  }

  return {draw};
})();
