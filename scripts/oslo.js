/* Christmas in Oslo shares the district runner's fixed-step movement. Everything
   on the promenade is placed in metres of travel (320 game units per second);
   the distant skyline has its own continuous horizontal projection. */
(() => {
  "use strict";
  const speed = 320, duration = 60;
  const district = {
    id: "oslo", name: "CHRISTMAS IN OSLO", title: "THE LAST DELIVERY",
    place: "OSLO", duration, highRoute: "QUAYSIDE WALK", lowRoute: "HARBOUR ROAD",
    finish: "Delivery received.",
    phases: [
      {id:"bjorvika", name:"BJØRVIKA", start:0, end:14},
      {id:"akershus", name:"AKERSHUSSTRANDA", start:14, end:28},
      {id:"cityhall", name:"RÅDHUSPLASSEN", start:28, end:40},
      {id:"santa-rally", name:"SANTA RALLY", start:40, end:49},
      {id:"bankplassen", name:"BANKPLASSEN", start:49, end:60}
    ]
  };

  const paths = {
    runner: "assets/oslo-christmas/santa-run.webp",
    flip: "assets/oslo-christmas/santa-flip.webp",
    board: "assets/oslo-christmas/santa-board.webp"
  };
  const images = {}, panels = [];
  let loading;
  function load() {
    if (loading) return loading;
    const sources = [...Object.entries(paths), ...panelPaths.map((src, i) => [i, src])];
    loading = Promise.all(sources.map(([key, src]) => {
      const image = new Image(); image.decoding = "async";
      if (typeof key === "number") panels[key] = image; else images[key] = image;
      image.src = src;
      return image.decode();
    })).catch(error => { loading = null; throw error; });
    return loading;
  }
  function ready() {
    return [...Object.keys(paths).map(k => images[k]), ...panelPaths.map((_,i) => panels[i])]
      .every(image => image?.complete && image.naturalWidth);
  }

  // Cosine-shaped drifts have level tangents at both ends and no sharp
  // transitions for the runner's feet or the existing terrain-follow camera.
  const drifts = [[7.5,12.5,24], [16.8,22.4,18], [30,34,18], [37,41.5,22], [48.7,52.8,25]];
  function terrain(distance) {
    const seconds = distance / speed;
    for (const [start,end,height] of drifts) if (seconds > start && seconds < end)
      return 422 - height * (1 - Math.cos(2 * Math.PI * (seconds - start) / (end-start))) / 2;
    return 422;
  }
  function prepare(run) {
    const at = s => run.x + s * speed;
    const ground = x => terrain(x - run.x);
    function parcelTrail(second, heights, kind = "dividend") {
      heights.forEach((height, i) => {
        const x = at(second + i * .22);
        run.pickups.push({x, y: ground(x) - height, kind, taken:false});
      });
    }
    function obstacle(second, type, label, style, motion = false) {
      const w = type === "low" ? 77 : 134, x = at(second);
      const base = Math.min(ground(x), ground(x + w));
      const h = run.hazard(type,x,w,base);
      Object.assign(h,{label,style,artDistrict:"oslo",h:type === "low" ? 49 : 36,
        groundSlope: type === "low" ? (ground(x+w)-ground(x))/w : 0});
      if (motion) h.guidance = {base, phase:.45, period:3.5, travel:8, shape:"sine"};
    }
    function ledge(second, height, width, kind = "snow", options = {}) {
      const x = at(second), p = run.platform(x, ground(x) - height, width, kind, {flex:0, ...options});
      run.trail(x+40,p.y-42,width-80,Math.max(2,Math.round(width/100)),"opportunity",p);
    }
    // The first sightline gives the Opera roof time to resolve before the
    // first input. The recurring high arches leave a reliable slide corridor.
    for (const [second,type,label,style,motion] of [
      [5.2,"low","UNREALISED PRESENTS","trolley"], [9.4,"high","DEFERRED WRAPPING","garland"],
      [13,"low","EXPRESS DELIVERY","trolley"], [18.9,"low","LAST COLLECTION","trolley"],
      [23.8,"high","LOW CLEARANCE","garland",true], [31.2,"low","GIFT EXCHANGE","trolley"],
      [35.1,"high","RIBBON CUTTING","garland"], [43.6,"low","WRAPPING QUEUE","trolley"],
      [47.2,"high","LAST POST","garland",true], [51.7,"low","SIGNED FOR","trolley"],
      [55.3,"high","JULEPOST","garland"]
    ]) {
      obstacle(second,type,label,style,motion);
      if(second !== 18.9 && second !== 43.6)
        parcelTrail(second-.3, type==="low" ? [105,147,152,117] : [33,33,33]);
    }
    // A player can leave either balcony at any time. Both lanes remain
    // physically present. The gap between ledges takes one ordinary jump.
    ledge(15.3,75,355,"snow",{entry:true}); ledge(16.75,111,435);
    ledge(18.45,131,540); ledge(20.5,95,438);
    ledge(39.8,67,353); ledge(41.2,107,365,"crane",{amp:8,phase:1.1,frequency:1.3});
    ledge(42.7,142,510); ledge(44.7,94,405);
    parcelTrail(2.65,[58,60,62]); parcelTrail(26.35,[71,85,91,84,69]);
    parcelTrail(57.3,[59,59,59],"opportunity");
    run.setPiece = {id:"santa-rally",name:"SANTA RALLY",start:40,end:49,active:false,progress:0};
  }

  // The ground texture is sampled in world coordinates and laid along the
  // same height function as collisions. Its engraved kerbs have a lit upper
  // plane, an ice-blue edge and darker courses below the play surface.
  let paving;
  function surface() {
    if (paving) return paving;
    const tile = document.createElement("canvas"); tile.width=1536; tile.height=400;
    const c=tile.getContext("2d"); c.scale(2,2);
    let seed=93041;
    const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    const fill=c.createLinearGradient(0,0,0,200);
    [[0,"#eef6ff"],[.018,"#d8e7f6"],[.055,"#a9bed4"],[.095,"#cfdfeb"],[.113,"#9cb2c8"],[.135,"#637d98"],[.18,"#9baec2"],[.50,"#718ba3"],[1,"#39516b"]].forEach(([p,v])=>fill.addColorStop(p,v));
    c.fillStyle=fill;c.fillRect(0,0,768,200);
    for(let row=0;row<6;row++) {
      const y=28+row*31;
      for(let col=-1;col<8;col++) {
        const x=col*96+(row%2)*48;
        const wash=c.createLinearGradient(x,y,x+50,y+28);
        wash.addColorStop(0,`rgba(225,232,233,${.04+rand()*.14})`);
        wash.addColorStop(1,`rgba(33,50,77,${.07+rand()*.14})`);
        c.fillStyle=wash;c.fillRect(x,y,95,31);
        c.fillStyle='rgba(18,39,62,.32)';c.fillRect(x,y,95,1.5);c.fillRect(x,y+1,1.4,30);
        c.fillStyle='rgba(228,242,255,.34)';c.fillRect(x+2,y+2,92,.8);
        for(let n=0;n<18;n++) {
          const bx=x+rand()*87,by=y+2+rand()*24;
          c.beginPath();c.moveTo(bx,by);c.lineTo(bx+4+rand()*8,by+.7);
          c.lineTo(bx+rand()*5,by+1.4+rand()*1.2);
          c.fillStyle=n%3?'#e0e2cf22':'#32485d31';c.fill();
        }
      }
    }
    for(let i=0;i<8500;i++) {
      const x=rand()*768, y=rand()*200, light=rand()>.44;
      c.fillStyle=light?'rgba(245,250,255,.16)':'rgba(41,65,89,.13)';
      c.fillRect(x,y,rand()*(y<22?9:3)+.25,rand()*.9+.35);
    }
    for(let i=0;i<42;i++) {
      const x=rand()*768,y=rand()*12;c.strokeStyle='rgba(132,162,191,.38)';c.lineWidth=.7;
      c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+8,y+.5,x+27,y-.7);c.stroke();
    }
    return paving=tile;
  }
  const banks=new Map(), bankWidth=384, bankTop=392;
  function snowBank(index) {
    if(banks.has(index)) return banks.get(index);
    const tile=surface(), bank=document.createElement("canvas");
    bank.width=bankWidth*2;bank.height=472;
    const ctx=bank.getContext("2d");ctx.scale(2,2);
    // Create only the nearby world-space chunks. Detail follows the slope
    // once and costs a few blits per frame while running.
    for(let x=0;x<bankWidth;x+=12) {
      const world=index*bankWidth+x,y=terrain(world);
      const sx=((world%768+768)%768)*2;
      ctx.save();ctx.transform(1,(terrain(world+12)-y)/12,0,1,x,y-bankTop);
      ctx.drawImage(tile,sx,0,24,400,0,0,12.6,200);ctx.restore();
    }
    banks.set(index,bank);
    if(banks.size>14) banks.delete(banks.keys().next().value);
    return bank;
  }
  function drawTerrain(c,run,w) {
    const world=run.distance-run.x;
    c.fillStyle="#354d68";c.fillRect(-3,480,w+6,640);
    for(let i=Math.floor(world/bankWidth); i<=Math.floor((world+w)/bankWidth);i++) {
      c.drawImage(snowBank(i),i*bankWidth-world,bankTop,bankWidth+.35,236);
    }
  }
  function land(run,y) {
    run.snowLandings ||= [];
    run.snowLandings=run.snowLandings.filter(p=>run.time-p.time<.4);
    run.snowLandings.push({time:run.time,x:run.distance,y});
  }
  function powder(c,run) {
    if(!run.snowLandings) return;
    c.save();
    for(const p of run.snowLandings) {
      const age=run.time-p.time,life=1-age/.4;
      if(life<=0) continue;
      const x=run.x+p.x-run.distance;
      for(let i=0;i<7;i++) {
        const v=(i-3)*16,r=(1.4+(i%3)*.8)*(1+age*3);
        c.globalAlpha=life*.62;
        c.drawImage(snowflakeTexture(),x-6+v*(age+.08)-r,p.y-4-(52+8*(i%3))*age+135*age*age-r,r*2,r*1.5);
      }
    }
    c.restore();
  }

  function props(c,run,w) {
    for(const p of run.platforms) if(p.active && p.x<w+40 && p.x+p.w>-40) LR_OSLO_PROPS.platform(c,p,run);
    for(const h of run.obstacles) if(h.x<w+50 && h.x+h.w>-50) LR_OSLO_PROPS.obstacle(c,h,run);
  }

  // Seeded phases keep every flake on a continuous trajectory. The same
  // positions are fed to batched Pixi sprites and the 2D fallback.
  const flakes=Array.from({length:72},(_,i)=>{
    const noise=k=>{const v=Math.sin(i*101.1+k*43.7)*47853.163;return v-Math.floor(v);};
    const layer=i%6<3?0:i%6<5?1:2;
    return {u:noise(1),v:noise(2),phase:noise(3)*Math.PI*2,layer,
      radius:[.7,1.25,2.1][layer]*(.7+noise(4)*.6),
      alpha:[.42,.64,.57][layer]*(.65+noise(5)*.35)};
  });
  const flakePoint={x:0,y:0,r:0,a:0};
  function flake(i,w,h,time,distance) {
    const f=flakes[i],layer=f.layer,span=w+18,fall=h+18;
    const breeze=12*Math.sin(time*.22)+Math.sin(time*.84+f.phase)*4;
    const px=f.u*span+(time*(5+6*layer)+breeze)*(1+layer*.4)-distance*[.025,.055,.14][layer];
    flakePoint.x=((px%span+span)%span)-9;
    flakePoint.y=((f.v*fall+time*(17+14*layer+6*f.u))%fall)-9;
    flakePoint.r=f.radius;flakePoint.a=f.alpha;return flakePoint;
  }
  // A sustained miss matters more than a single texture upload or a tab
  // switch. Software WebGL can make copying the gameplay canvas every frame
  // considerably slower than rendering this painted scene directly in 2D.
  function sampleFrame(run,dt,compositing) {
    if(dt<=0 || dt>.4) return;
    const timing=run.osloTiming ||= {frames:0,elapsed:0,slow:0,density:1,canvas:false};
    timing.elapsed+=dt;
    if(++timing.frames<18) return;
    const mean=timing.elapsed/timing.frames;
    timing.density=mean>.031 ? Math.max(.5,timing.density-.25) :
      mean<.021 ? Math.min(1,timing.density+.1) : timing.density;
    timing.slow=compositing && mean>.033 ? timing.slow+1 : 0;
    if(timing.slow>=2) timing.canvas=true;
    timing.frames=0;timing.elapsed=0;
  }
  function count(w,quality,reduced) {return reduced ? 0 : Math.max(16,Math.round(Math.min(72,w*.105)*quality));}
  let snowTexture;
  function snowflakeTexture() {
    if(snowTexture) return snowTexture;
    const img=document.createElement("canvas");img.width=img.height=32;
    const c=img.getContext("2d"),g=c.createRadialGradient(16,16,2,16,16,15);
    g.addColorStop(0,"#ffffff");g.addColorStop(.48,"#f3f8ff");g.addColorStop(.75,"#e3f0ffb8");g.addColorStop(1,"#d4eaff00");
    c.fillStyle=g;c.fillRect(0,0,32,32);return snowTexture=img;
  }
  function snow2d(c,w,h,time,distance,quality,reduced) {
    const total=count(w,quality,reduced);c.save();c.fillStyle="#f2f6ff";
    for(let i=0;i<total;i++) {const p=flake(i,w,h,time,distance);
      c.globalAlpha=p.a;c.beginPath();c.arc(p.x,p.y,p.r,0,Math.PI*2);c.fill();}
    c.restore();
  }
  // Width is derived from the master mural. The visible source rectangle
  // traverses it exactly once regardless of screen width. No repeat or zoom.
  const door = {x:5442,y:619,top:556}; // hot spot in the continuous painting
  function projection(distance,w,h) {
    const scale=Math.max(h/724,w/6144), total=6144*scale;
    const clampLeft=x=>Math.min(0,Math.max(w-total,x));
    const start=clampLeft(w*.6-950*scale), end=clampLeft(w*.74-door.x*scale);
    const progress=Math.min(1,Math.max(0,distance/(speed*duration)));
    return {x:start+(end-start)*progress,y:422-39-door.y*scale,scale};
  }
  function layout(distance,w,h) {
    const {x,y,scale}=projection(distance,w,h),width=1024*scale;
    return panels.map((image,i)=>({image,x:x+i*width,y,width:width+.32,height:724*scale}))
      .filter(p=>p.image.complete && p.image.naturalWidth && p.x<w && p.x+p.width>0);
  }
  function harbour(c,w,h,distance,time) {
    const view=projection(distance,w,h);
    if (view.x+1850*view.scale<0) return;
    // Borrow the painted reflections themselves. Thin bands shift a few
    // native pixels at the waterline; the quay, roof and runner stay fixed.
    c.save();
    c.translate(view.x,view.y);c.scale(view.scale,view.scale);
    for(let i=0;i<18;i++) {
      const x=80+i*97,y=502+(i*37)%72, tile=Math.floor(x/1024), u=x-tile*1024;
      if(view.x+(x+116)*view.scale<0 || view.x+x*view.scale>w) continue;
      const source=panels[tile],width=Math.min(116,1024-u);
      if(!source?.naturalWidth) continue;
      const ripple=Math.sin(time*(.76+i*.013)+i);
      c.globalAlpha=.16+.09*(1+Math.sin(time*1.23+i));
      c.drawImage(source,u,y,width,4,x+ripple*2.9,y+.65*ripple,width,4.4);
    }
    c.restore();
  }
  function entry(run) {
    const {x,y,scale}=projection(run.distance,run.width,run.osloViewHeight || 540);
    return {x:x+door.x*scale,y:y+door.y*scale, height:(door.y-door.top)*scale};
  }
  const arrivals = new WeakMap();
  function beginArrival(run) {
    const gravity=1950, end=entry(run), floor=run.floorY, vy=run.grounded ? 0 : run.vy;
    const land=run.grounded ? 0 : (Math.sqrt(vy*vy+2*gravity*Math.max(0,floor-run.y))-vy)/gravity;
    const landingX=Math.min(end.x-22,run.x+run.speed*land*.72);
    const turnX=Math.max(landingX,end.x-46);
    const approach=Math.max(0,(turnX-landingX)/speed);
    arrivals.set(run,{land, landingX, turnX, approach, vy, floor, startY:run.y,
      duration:land+approach+2.85});
  }
  function arrivalDuration(run) { return arrivals.get(run)?.duration || 2.85; }
  const smooth=t=>t*t*(3-2*t);
  function actor(run,age) {
    const m=arrivals.get(run);
    if(!m || !run.won) return null;
    const portal=entry(run);
    if(age<m.land) {
      return {x:run.x+(m.landingX-run.x)*age/m.land,y:Math.min(m.floor,m.startY+m.vy*age+975*age*age),
        action:m.vy+1950*age<0?"jump":"fall",frame:0,shadowY:m.floor};
    }
    const elapsed=age-m.land;
    if(elapsed<m.approach) return {x:m.landingX+elapsed*speed,y:m.floor,shadowY:m.floor,
      action:"run",frame:Math.floor((run.distance+elapsed*speed)/28)%6};
    const walkTime=elapsed-m.approach, turn=Math.min(1,walkTime/.42);
    const steps=Math.max(0,Math.min(1,(walkTime-.42)/2.15)), depth=smooth(steps);
    const startX=Math.min(portal.x,m.turnX+14), endY=portal.y-2;
    const y=m.floor+(endY-m.floor)*depth;
    const x=m.turnX+(startX-m.turnX)*smooth(turn)+(portal.x-startX)*depth;
    const scale=1-depth*(1-Math.min(.7,(portal.height-5)/100));
    return {x,y,shadowY:y,action:"walk",frame:turn<1?Math.min(3,Math.floor(turn*4)):4+Math.floor(steps*16)%8,
      phase:turn<1?"turn":"inside",depth,scale,opacity:1-.25*depth-.75*smooth(Math.max(0,(depth-.88)/.12))};
  }
  function doorLight(c,run,age) {
    const arrival=arrivals.get(run);
    if(!run.won || !arrival) return;
    const a=actor(run,age), gate=entry(run);
    const open=Math.min(1,Math.max(0,(age-arrival.land-arrival.approach+.4)/.9));
    if(!open) return;
    const w=gate.height*.65*open,h=gate.height*.93;
    c.save();
    const inside=c.createLinearGradient(0,gate.y-h,0,gate.y);
    inside.addColorStop(0,"#613f32");inside.addColorStop(.45,"#b38955");inside.addColorStop(1,"#ffdc8c");
    c.fillStyle=inside;c.fillRect(gate.x-w/2,gate.y-h,w,h);
    c.fillStyle="#ffe9bc";c.fillRect(gate.x-w/2,gate.y-h,.8,h);
    c.fillStyle="#9b6d43";c.fillRect(gate.x+w/2-1,gate.y-h,1,h);
    c.globalAlpha=.18*(1-(a.depth||0)*.25);
    const spill=c.createLinearGradient(0,gate.y,0,gate.y+30);
    spill.addColorStop(0,"#ffe9b5");spill.addColorStop(1,"#ffe9b500");
    c.fillStyle=spill;c.beginPath();c.moveTo(gate.x-w/2,gate.y);c.lineTo(gate.x+w/2,gate.y);
    c.lineTo(gate.x+w,gate.y+30);c.lineTo(gate.x-w,gate.y+30);c.closePath();c.fill();c.restore();
  }
  function inspectArrival(run) {
    const p=entry(run),m=arrivals.get(run);
    return {id:"oslo",active:!!m,boarding:!!m,ready:ready(),walkReady:!!images.board?.naturalWidth,
      threshold:p.x,floor:run.floorY,boardingFloor:p.y,turnAt:m?m.land+m.approach:null,
      walkAt:m?m.land+m.approach+.42:null,duration:arrivalDuration(run)};
  }
  function backdrop2d(c,w,h,distance){
    c.fillStyle="#22354b";c.fillRect(0,0,w,h);
    for(const p of layout(distance,w,h)) c.drawImage(p.image,p.x,p.y,p.width,p.height);
  }

  const panelPaths = ["assets/oslo/backdrop-01.webp","assets/oslo/backdrop-02.webp",
    "assets/oslo/backdrop-03.webp","assets/oslo/backdrop-04.webp",
    "assets/oslo/backdrop-05.webp","assets/oslo/backdrop-06.webp"];
  window.LR_OSLO={district,load,ready,images,terrain,prepare,drawTerrain,props,
    harbour,sampleFrame,land,powder,entry,beginArrival,arrivalDuration,actor,doorLight,inspectArrival,layout,backdrop2d,flake,count,snowflakeTexture,snow2d};
})();
