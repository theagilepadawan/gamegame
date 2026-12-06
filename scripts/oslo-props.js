// Christmas delivery props. The art is drawn in fixed design coordinates and cached
// at 3x. Gameplay supplies the dimensions and the snow/doorway contact points.
window.LR_OSLO_PROPS = (() => {
  const art = new Map();

  function sheet(key, w, h, draw) {
    if (!art.has(key)) {
      const surface = document.createElement("canvas");
      surface.width = w * 3;
      surface.height = h * 3;
      const c = surface.getContext("2d");
      c.scale(3, 3);
      c.lineCap = "round";
      c.lineJoin = "round";
      draw(c);
      art.set(key, surface);
    }
    return art.get(key);
  }

  function paint(c, path, fill, stroke, width = 1) {
    const shape = new Path2D(path);
    if (fill) {
      c.fillStyle = fill;
      c.fill(shape);
    }
    if (stroke) {
      c.strokeStyle = stroke;
      c.lineWidth = width;
      c.stroke(shape);
    }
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

  const papers = {
    spruce: ["#23706a", "#10504d", "#103835", "#d4a855"],
    red: ["#bf5c49", "#973f37", "#622e35", "#ecb960"],
    kraft: ["#dbb47d", "#ba8d60", "#846044", "#a12f36"]
  };

  // A parcel seen from above the left edge. The ribbon crosses two faces,
  // and the label and wax seal sit on the side facing the runner.
  function parcel(c, x, y, w, h, palette, snow) {
    c.save();
    c.translate(x, y);
    c.scale(w / 42, h / 33);
    const [light, mid, shade, ribbon] = papers[palette];
    paint(c, "M1 5 L32 1 41 5 10 10 Z", light, "#584f4e", 0.6);
    paint(c, "M1 5 L10 10 10 32 1 27 Z", shade);
    paint(c, "M10 10 L41 5 41 27 10 32 Z", gradient(c, 0, 3, 37, 30, [[0,light],[0.6,mid],[1,shade]]));
    paint(c, "M5 3.9 L14 8.4 14 31.4 19 30.6 19 7.6 10 3.4 Z", ribbon);
    paint(c, "M26 1.8 L29.5 1.4 38.5 5.5 35 6.2 Z M1 13.2 L10 17.9 41 13 41 15 10 20 1 15 Z", ribbon);
    paint(c, "M10 10 L41 5 M10 31.5 L41 26.6", null, "#fff3d96b", 0.7);
    paint(c, "M26 18 L36 16.3 36 21.4 26 23 Z", "#f3e6cb");
    paint(c, "M28 19 L33 18.1 M28 20.6 L32 20", null, "#826d5d", 0.5);
    if (snow) {
      paint(c, "M0 5 Q3 2.4 8 2.6 Q12 .7 16 2 Q21 .1 26 1 Q32 -1 35 1 L41 4.5 Q37 7.3 30 6.8 Q26 7 23 8 Q17 7.8 13 10 Q10 11.2 7 9 Z", "#d1e2ef", "#9ebed6", 0.5);
      paint(c, "M2 4.8 Q11 1 16 2.6 Q24 -.2 33 1.8", null, "#fff3d8", 0.9);
    }
    c.restore();
  }

  function cart(c) {
    // A postal handcart with steel-rimmed wheels and snow on the topmost boxes.
    const metal = gradient(c, 0, 46, 0, 61, [[0,"#bdc8bf"],[0.2,"#55767a"],[0.55,"#244649"],[1,"#152a39"]]);
    paint(c, "M117 58 L129 29 Q130 27 132 27 L140 27", null, "#152e3a", 4);
    paint(c, "M118 57 L130 29 Q131 28 137 28", null, "#89a1a2", 1.4);
    for (const x of [22, 105]) {
      dot(c, x, 63, 8, "#182735");
      dot(c, x, 63, 5.4, "#677b81");
      dot(c, x, 63, 3.3, "#263f50");
      dot(c, x - 0.7, 62.4, 1.3, "#e8c188");
    }
    parcel(c, 11, 22, 63, 34, "kraft", false);
    parcel(c, 68, 26, 49, 32, "spruce", true);
    parcel(c, 33, 1, 47, 27, "red", true);
    paint(c, "M5 50 L102 50 121 45 123 50 103 57 5 57 Z", "#9d7754", "#433f3e", 1.2);
    paint(c, "M4 56 L104 56 123 50 123 55 104 61 4 61 Z", metal);
    paint(c, "M4 51 L61 51 Q77 48 83 50 L102 50 114 46 Q116 46 117 48 L104 53 Q77 55 70 53 L4 54 Z", "#d4e4e8");
    for (const x of [9, 27, 78, 99]) dot(c, x, 58.5, 0.9, "#c7c1a8");
  }

  function swag(c) {
    const brass = gradient(c, 0, 0, 0, 42, [[0,"#f3d58b"],[0.4,"#846337"],[0.7,"#503d2c"],[1,"#d6af62"]]);
    paint(c, "M1 9 L189 9 183 14 6 14 Z", brass, "#3d3938", 1.1);
    paint(c, "M3 10 Q48 24 93 15 Q141 24 187 10", null, "#152e33", 10);
    for (let i = 0; i < 53; i++) {
      const x = 2 + i * 3.5;
      const y = 11 + 6 * Math.sin(Math.PI * ((i % 26) / 26));
      const tilt = i < 26 ? 1 : -1;
      c.save();
      c.translate(x, y);
      c.scale(tilt, 1);
      paint(c, "M-3 2 Q0 -4 10 -7 Q6 -3 4 -1 L10 -3 4 1 9 1 1 4 Z", ["#274f49","#305c52","#3e695e"][i % 3]);
      if (i % 3 === 0) paint(c, "M0 0 L7 -5", null, "#a9c0bb", 0.7);
      if (i % 8 === 1) {
        dot(c, 0, 1, 1.6, "#a64d47");
        dot(c, 2.6, 1.8, 1.2, "#c66654");
      }
      c.restore();
    }
    paint(c, "M4 10 Q46 28 91 15 Q145 26 187 10", null, "#b09762", 0.7);
    for (let i = 0; i < 12; i++) {
      const x = 6 + i * 16;
      const y = 13 + Math.sin(Math.PI * ((i % 6) / 6)) * 6;
      dot(c, x, y, 3.5, "#ffe19d33");
      dot(c, x, y, 1.3, "#fff2c6");
    }
    paint(c, "M54 18 L136 18 136 35 95 41 54 35 Z", "#335754", "#c59d5b", 1.6);
    paint(c, "M57 20 L133 20 133 33 95 38.2 57 33 Z", null, "#acc4a79c", 0.65);
    c.fillStyle = "#ffeac1";
    c.textAlign = "center";
    c.font = "bold 11px Georgia, serif";
    c.fillText("G O D   J U L", 95, 32);
    for (const x of [12, 178]) {
      paint(c, "M" + x + " 14 l0 10", null, "#bcb296", 0.7);
      dot(c, x, 26, 3.5, "#cd914a");
      dot(c, x - 0.8, 25, 1.2, "#fbe4a1");
    }
  }

  function obstacle(c, h, run) {
    if (h.type === "high") {
      const bottom = h.base - 96;
      const top = bottom - h.h;
      // The decorative posts sit behind the course. Thin feet on the pavement
      // make the open passage apparent all the way down to the runner's lane.
      c.save();
      for (const x of [h.x + 2, h.x + h.w - 4]) {
        const ground = run.floorAt(x);
        c.fillStyle = "#4a6873";
        c.fillRect(x, top + 7, 2.7, ground - top - 7);
        c.fillStyle = "#8b9ea4";
        c.fillRect(x, top + 7, 0.7, ground - top - 7);
        c.fillStyle = "#314d5a";
        c.fillRect(x - 2, ground - 3, 7, 3);
      }
      c.drawImage(sheet("swag", 190, 43, swag), h.x, top, h.w, h.h);
      c.restore();
    } else {
      c.save();
      c.fillStyle = "#24394857";
      c.beginPath();
      c.ellipse(h.x + h.w * 0.46, h.base, h.w * 0.49, 2.2, -0.01, 0, 2 * Math.PI);
      c.fill();
      c.drawImage(sheet("cart", 143, 71, cart), h.x, h.base - h.h, h.w, h.h);
      c.restore();
    }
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

  function gift(c) {
    parcel(c, 4, 10, 30, 25, "red", false);
    paint(c, "M18 13 C9 11 8 6 11 5 C15 4 18 8 19 12 C19 5 22 3 25 4 C29 7 24 10 18 13 Z", null, "#ffdc8b", 1.9);
    paint(c, "M18 13 Q12 15 10 19 M18 13 Q22 13 26 15", null, "#efc875", 1.5);
  }

  function pickup(c, p, time) {
    const y = p.y + Math.sin((time || 0) * 2 + p.x * 0.016) * 1.5;
    c.drawImage(sheet("gift", 38, 38, gift), p.x - 15, y - 15, 30, 30);
  }

  return { obstacle, platform, pickup };
})();
