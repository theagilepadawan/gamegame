// Oslo's postal cargo and suspended clearance signs share one filtered texture.
// All coordinates below are local to their physical obstacle or pickup.
window.LR_OSLO_PROPS = (() => {
  const texture = new Image();
  const cells = {
    postal: [2, 2, 512, 326],
    hamper: [518, 2, 512, 326],
    garland: [2, 332, 1024, 228],
    gift: [2, 564, 226, 256],
  };
  const hamperLoads = new Set(["SOCK OPTIONS", "GIFT EXCHANGE", "FINAL AUDIT"]);
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  // Centre points of five actual fairy lights in the atlas, after plaque fitting.
  const bulbs = [[.177,.546],[.331,.564],[.496,.569],[.629,.579],[.845,.503]];
  let loading, halo;

  function load() {
    if (!loading) {
      texture.decoding = "async";
      texture.src = "assets/oslo/delivery-props.webp";
      loading = texture.decode().catch(error => {
        loading = null;
        throw error;
      });
    }
    return loading;
  }

  function ready() {
    return texture.complete && texture.naturalWidth > 0;
  }

  function sprite(c, name, x, y, w, h) {
    c.drawImage(texture, ...cells[name], x, y, w, h);
  }

  function dot(c, x, y, radius, fill) {
    c.fillStyle = fill;
    c.beginPath();
    c.arc(x, y, radius, 0, 2 * Math.PI);
    c.fill();
  }

  function gradient(c, x1, y1, x2, y2, stops) {
    const fill = c.createLinearGradient(x1, y1, x2, y2);
    stops.forEach(([at, color]) => fill.addColorStop(at, color));
    return fill;
  }

  function cart(c, h) {
    const w = h.w, height = h.h, hamper = hamperLoads.has(h.label);
    // Match the two wheel contacts to the runner's sloping collision surface.
    const slope = h.groundSlope || 0;
    c.transform(1, slope, 0, 1, h.x, h.base - slope * w / 2);
    c.fillStyle = "rgba(31,42,65,.19)";
    c.beginPath();
    c.ellipse(w * .46, -.3, w * .46, 1.35, 0, 0, Math.PI * 2);
    c.fill();
    sprite(c, hamper ? "hamper" : "postal", 0, -height, w, height);

    // Enamel consignment plate attached to the load, above the wooden deck.
    c.translate(w * (hamper ? .56 : .42), -height * .385);
    c.rotate(hamper ? .012 : -.018);
    const pw = w * .64, ph = height * .181;
    c.fillStyle = "#302620";
    c.fillRect(-pw/2, -ph/2 + .65, pw, ph);
    c.fillStyle = "#d6b476";
    c.fillRect(-pw/2, -ph/2, pw, ph);
    c.fillStyle = hamper ? "#4c3030" : "#24443e";
    c.fillRect(-pw/2 + .6, -ph/2 + .6, pw - 1.2, ph - 1.2);
    for (const side of [-1, 1]) dot(c, side * (pw/2 - 1.65), 0, .43, "#ecd699");
    c.fillStyle = "#fff1c7";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.font = "bold " + height * .132 + "px Georgia, serif";
    c.fillText(h.label, 0, .3, pw - 6);
  }

  function lights(c, w, height, time) {
    if (!halo) {
      halo = document.createElement("canvas");
      halo.width = halo.height = 32;
      const ctx = halo.getContext("2d");
      const glow = ctx.createRadialGradient(16,16,0,16,16,16);
      glow.addColorStop(0, "#fff2b8");
      glow.addColorStop(.19, "rgba(255,218,113,.8)");
      glow.addColorStop(.48, "rgba(255,195,80,.3)");
      glow.addColorStop(1, "rgba(255,180,60,0)");
      ctx.fillStyle = glow;
      ctx.fillRect(0,0,32,32);
    }
    c.save();
    const strength = motion.matches ? .48 : .46 + .19 * Math.sin(time * 2.1);
    c.globalAlpha *= strength;
    const size = height * .205;
    for (const [x,y] of bulbs)
      c.drawImage(halo, x*w-size/2, y*height-size/2, size, size);
    c.restore();
  }

  function overhead(c, h, time) {
    const w = h.w, height = h.h, top = h.base - 96 - height;
    c.translate(h.x, top);
    // Two tension lines depart upwards from the brass eyes. Nothing reaches
    // into the slide corridor below y=height, even on the moving signs.
    c.beginPath();
    c.moveTo(-88, -760);
    c.lineTo(w * .018, height * .045);
    c.moveTo(w + 88, -760);
    c.lineTo(w * .982, height * .045);
    c.lineWidth = .83;
    c.strokeStyle = "rgba(46,50,64,.75)";
    c.stroke();
    sprite(c, "garland", 0, 0, w, height);
    lights(c, w, height, time);

    const centreY = height * .797, chevronX = w * .268;
    c.strokeStyle = "#f5dba1";
    c.lineWidth = 1.1;
    c.lineJoin = "round";
    c.beginPath();
    c.moveTo(chevronX - 2.1, centreY - 1.1);
    c.lineTo(chevronX, centreY + 1.15);
    c.lineTo(chevronX + 2.1, centreY - 1.1);
    c.stroke();
    c.fillStyle = "#fff0c9";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.font = "bold " + height * .225 + "px Georgia, serif";
    c.fillText(h.label, w * .521, centreY + .4, w * .419);
  }

  function obstacle(c, h, run) {
    c.save();
    if (h.type === "high") overhead(c, h, run?.time || 0);
    else cart(c, h);
    c.restore();
  }

  function platform(c, p, run) {
    const x = p.x, y = p.y, w = p.w;
    c.save();
    const side = gradient(c, 0, y, 0, y + 17, [[0,"#d6e3e8"],[0.25,"#748493"],[0.36,"#536776"],[0.82,"#374c5d"],[1,"#233d4b"]]);
    // Wharf piles extend into the snow beneath this elevated dock.
    const inset = Math.min(15, w / 6);
    for (const local of [inset, w - inset - 4]) {
      const dx = x + local, floor = run.floorAt(dx);
      if (!Number.isFinite(floor) || floor < y + 15) continue;
      c.fillStyle = "#405968";
      c.fillRect(dx, y + 8, 4.8, Math.min(floor - y - 8, 420));
      c.fillStyle = "#70848c";
      c.fillRect(dx, y + 9, 1.1, Math.min(floor - y - 9, 419));
    }
    c.fillStyle = side;
    c.fillRect(x, y + 1, w, 13);
    c.strokeStyle = "#a3adb0";
    c.lineWidth = 0.8;
    for (let off = 7; off < w - 2; off += 25) {
      c.fillStyle = "#637786";
      c.fillRect(x + off, y + 7, 1, 6);
      dot(c, x + off + 3, y + 9, 0.8, "#a69a85");
    }
    c.beginPath();
    c.moveTo(x, y + 1);
    for (let off = 0; off < w; off += 8) {
      c.lineTo(x + off, y + 0.65 * Math.cos(off * 0.7));
    }
    c.lineTo(x + w, y);
    c.lineTo(x + w, y + 3);
    for (let off = w; off > 0; off -= 6) {
      c.lineTo(x + off, y + 3.7 + Math.cos(off * 1.72) * 1.3);
    }
    c.lineTo(x, y + 4);
    c.closePath();
    c.fillStyle = "#e4edf0";
    c.fill();
    c.restore();
  }

  function pickup(c, p, time) {
    const y = p.y + Math.sin((time || 0) * 2 + p.x * .016) * 1.5;
    sprite(c, "gift", p.x - 12.5, y - 14, 25, 28);
  }

  return {load, ready, obstacle, platform, pickup, get texture() { return texture; }};
})();
