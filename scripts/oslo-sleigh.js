// A single blue-hour flyby above the headland and Rådhusplassen.
// Cel poses and both depths of reindeer share one transparent texture.
window.LR_OSLO_SLEIGH = (() => {
  const texture = new Image();
  const enter = 25, leave = 37, span = 204;
  let loading, lamp;

  function load() {
    if (!loading) {
      texture.decoding = "async";
      texture.src = "assets/oslo/sleigh-flight.webp";
      loading = texture.decode().catch(error => { loading = null; throw error; });
    }
    return loading;
  }

  function ready() {
    return texture.complete && texture.naturalWidth > 0;
  }

  // Cut the flight out behind the painted castle roof and City Hall towers.
  // These are panorama coordinates; every viewport uses the skyline's projection.
  const roofs = [
    [[2098,282],[2192,218],[2213,208],[2249,244],[2328,252],[2328,229],[2341,222],[2356,167],[2369,220],[2384,231],[2381,288],[2415,300]],
    [[3199,174],[3211,173],[3211,165],[3317,160],[3326,164],[3386,193]],
    [[3569,132],[3597,130],[3597,124],[3666,119],[3666,92],[3687,92],[3687,99],[3709,100],[3774,156]],
  ];
  function clipSky(c, w, h, distance) {
    const view = LR_OSLO.projection(distance, w, h);
    c.beginPath();
    c.rect(0,0,w,h);
    for (const roof of roofs) {
      const left=view.x+roof[0][0]*view.scale, right=view.x+roof.at(-1)[0]*view.scale;
      if (right<=0 || left>=w) continue;
      c.moveTo(left,h);
      for (const [x,y] of roof) c.lineTo(view.x+x*view.scale,view.y+y*view.scale);
      c.lineTo(right,h);
      c.closePath();
    }
    c.clip("evenodd");
  }

  function trace(c, y, endX, endY, sag, rear) {
    const x=70.6, mid=(x+endX)*.5;
    c.beginPath();
    c.moveTo(x,y);
    c.quadraticCurveTo(mid,Math.max(y,endY)+sag,endX,endY);
    c.lineWidth=rear ? .70 : .93;
    c.strokeStyle=rear ? "#594555" : "#614239";
    c.stroke();
    c.lineWidth=.26;
    c.strokeStyle=rear ? "#bba487" : "#f0cb8e";
    c.stroke();
  }

  function teamMember(c, x, y, w, phase, rear) {
    const cel=Math.floor(phase*12)%12, h=w*184/256;
    c.drawImage(texture,(cel%6)*256,Math.floor(cel/6)*184+(rear?368:0),256,184,x,y,w,h);
  }

  function lantern(c, x, y, strength) {
    if (!lamp) {
      lamp=document.createElement("canvas");
      lamp.width=lamp.height=40;
      const ctx=lamp.getContext("2d"), light=ctx.createRadialGradient(20,20,1,20,20,20);
      light.addColorStop(0,"#ffed9e");light.addColorStop(.18,"rgba(255,187,68,.55)");
      light.addColorStop(.5,"rgba(255,170,54,.17)");light.addColorStop(1,"rgba(255,168,50,0)");
      ctx.fillStyle=light;ctx.fillRect(0,0,40,40);
    }
    c.save();c.globalAlpha*=strength;c.drawImage(lamp,x-6,y-6,12,12);c.restore();
  }

  function draw(c, w, h, time, reduced, distance = time * 320) {
    if (time < enter || time >= leave || !ready()) return;
    const p=(time-enter)/(leave-enter);
    const size=Math.min(1.17, h/530, w/660);
    const width=span*size, x=reduced ? w*.43-width*.5 : (w+width+64)*p-width-32;
    const beat=reduced ? 0 : (time-enter)*.88, angle=beat*2*Math.PI;
    const y=h*(reduced ? .11 : .128-.042*p-.035*Math.sin(Math.PI*p));
    c.save();
    clipSky(c,w,h,distance);
    c.translate(x,y);
    c.scale(size,size);
    // The team climbs on staggered strokes. The heavier sleigh responds
    // slightly later and follows a shallower arc; the leather traces sag.
    const carY=13 + (reduced ? 0 : 1.4*Math.sin(angle-.7));
    const farY=-3 + (reduced ? 0 : 2.4*Math.sin(angle+.88));
    const nearY=4 + (reduced ? 0 : 2.8*Math.sin(angle));
    trace(c,carY+19.1,103+70*.433,farY+50.3*.527,4.4,true);
    teamMember(c,103,farY,70,beat+.17,true);
    trace(c,carY+19.1,122+81*.433,nearY+58.2*.527,2.8,false);
    teamMember(c,122,nearY,81,beat,false);
    c.drawImage(texture,2,739,512,261,0,carY,80,40.78);
    lantern(c,65.8,carY+26.8,reduced ? .45 : .51+.11*Math.sin(angle*.63));
    c.restore();
  }

  return {load,ready,draw};
})();
