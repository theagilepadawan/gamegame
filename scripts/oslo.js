/* Christmas in Oslo shares the district runner's fixed-step movement. Everything
   on the promenade is placed in metres of travel (320 game units per second);
   the distant skyline has its own continuous horizontal projection. */
(() => {
  "use strict";
  const speed = 320, duration = 60;
  const district = {
    id: "oslo", name: "CHRISTMAS IN OSLO", title: "’Twas the Night Before Christmas Earnings",
    place: "OSLO", duration, highRoute: "QUAYSIDE WALK", lowRoute: "HARBOUR ROAD",
    finish: "Bankplassen 2.",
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
    board: "assets/oslo-christmas/santa-board.webp",
    entrance: "assets/oslo/bank-entrance.webp",
    vestibule: "assets/oslo/bank-vestibule.webp"
  };
  const images = {}, panels = [];
  let loading;
  function load() {
    if (loading) return loading;
    const sources = [...Object.entries(paths), ...panelPaths.map((src, i) => [i, src])];
    const decoding = sources.map(([key, src]) => {
      const image = new Image(); image.decoding = "async";
      if (typeof key === "number") panels[key] = image; else images[key] = image;
      image.src = src;
      return image.decode();
    });
    loading = Promise.all([...decoding, LR_OSLO_PROPS.load(), LR_OSLO_PEDESTRIANS.load(), LR_OSLO_SLEIGH.load()]).catch(error => { loading = null; throw error; });
    return loading;
  }
  function ready() {
    return LR_OSLO_PROPS.ready() && LR_OSLO_PEDESTRIANS.ready() && LR_OSLO_SLEIGH.ready() && [...Object.keys(paths).map(k => images[k]), ...panelPaths.map((_,i) => panels[i])]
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
  // Grete sends the note after the runner clears its parcel or sign.
  const deliveryNotes = {
    "UNREALISED GIFTS": "We value these at cost until someone opens them.",
    "LOW OVERHEADS": "Facilities said they could lower our overheads.",
    "SOCK OPTIONS": "The staff sock options vest in pairs.",
    "GIFT EXCHANGE": "Keep the receipt. Even good presents have returns.",
    "SANTA RALLY": "One sleigh is a very small sample for a rally.",
    "FINAL AUDIT": "The gingerbread audit is one biscuit short. Again."
  };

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
      Object.assign(h,{label,style,deliveryNote:deliveryNotes[label],artDistrict:"oslo",h:type === "low" ? 49 : 36,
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
      [5.2,"low","UNREALISED GIFTS","trolley"], [9.4,"high","LOW OVERHEADS","garland"],
      [13,"low","EXPRESS DELIVERY","trolley"], [18.9,"low","SOCK OPTIONS","trolley"],
      [23.8,"high","LOW CLEARANCE","garland",true], [31.2,"low","GIFT EXCHANGE","trolley"],
      [35.1,"high","RIBBON CUTTING","garland"], [43.6,"low","SANTA RALLY","trolley"],
      [47.2,"high","LAST POST","garland",true], [51.7,"low","FINAL AUDIT","trolley"],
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
  function bootPrint(run,y,landing) {
    run.snowLandings ||= [];
    run.snowLandings=run.snowLandings.filter(p=>run.time-p.time<.52);
    run.snowLandings.push({time:run.time,x:run.distance,y,landing});
  }
  function powder(c,run) {
    if (!run.snowLandings?.length) return;
    const atlas = snowAtlas();
    c.save();
    for (const step of run.snowLandings) {
      const age = run.time-step.time, life = 1-age/.52;
      if (life<=0) continue;
      const foot = run.x+step.x-run.distance-7;
      // The little fan of loose grains leaves the *contact point* behind as
      // the runner departs. Each grain settles back onto the same surface.
      for (let i=0;i<(step.landing?14:7);i++) {
        const seed=flakes[i+29], spread=(i%2===0?1:-1)*(24+seed.u*94);
        const x=foot+(step.landing?spread:-(28+Math.abs(spread)))*age;
        const y=Math.min(step.y-1,step.y-1.6-(28+seed.v*69)*age+153*age*age);
        const size=(3+seed.v*5)*(life*.35+.65);
        c.globalAlpha=.87*life;
        c.drawImage(atlas,(i%2)*cell,((i+Math.floor(age*10))%angles)*cell,cell,cell,x-size*.5,y-size*.5,size,size);
      }
      // A softer plume below the flying crystals gives weight to the landing.
      const size=(step.landing?19:12)+age*38;
      c.globalAlpha=.54*life*life;
      c.drawImage(atlas,4*cell,0,cell,cell,foot-size*.55-7*age,step.y-size*.4,size,size*.43);
    }
    c.restore();
  }

  function props(c,run,w) {
    for(const p of run.platforms) if(p.active && p.x<w+40 && p.x+p.w>-40) LR_OSLO_PROPS.platform(c,p,run);
    for(const h of run.obstacles) if(h.x<w+50 && h.x+h.w>-50) LR_OSLO_PROPS.obstacle(c,h,run);
  }

  // Three focal planes in the same cold light. The far and middle planes
  // fall behind the runner and are occluded by the quay. The occasional
  // close aggregate crosses the lens with a little more wind and tumble.
  const snowLimit = 264, cell = 48, angles = 12;
  const flakes = Array.from({length:snowLimit},(_,i)=>{
    const noise=k=>{const n=Math.sin((i+1)*127.17+k*71.7)*43758.545;return n-Math.floor(n);};
    const layer=i%9 < 4 ? 0 : i%9 < 7 ? 1 : 2;
    const shape=layer === 0 ? i%2 : layer === 1 ? (i%4===1 ? 2 : i%2) : 2+(i%3);
    return {layer,shape,u:noise(1),v:noise(2),phase:noise(3)*Math.PI*2,
      fall: [24,44,76][layer]*(.82+.45*noise(4)), drift:[.077,.17,.31][layer],
      size:[2.3,4.7,8.4][layer]*(.68+.77*noise(5)),
      alpha:[.79,.94,.89][layer]*(.72+.28*noise(6)),
      flutter:.7+noise(7)*.85, spin:.25+noise(8)*.6};
  });
  let atlas;
  function snowAtlas() {
    if (atlas) return atlas;
    const sheet=document.createElement("canvas");
    sheet.width=5*cell;sheet.height=angles*cell;
    const c=sheet.getContext("2d");
    // Grains, an ice plate, two broken dendrites, and an out-of-focus
    // aggregate. Cache their tumbling poses together in one GPU texture.
    for (let pose=0;pose<angles;pose++) for(let kind=0;kind<5;kind++) {
      c.save();c.translate((kind+.5)*cell,(pose+.5)*cell);c.rotate(pose*Math.PI*2/angles);
      c.lineJoin=c.lineCap="round";
      if(kind===4) {
        for(const [x,y,r] of [[-4,-1,16],[4,4,12],[6,-5,9],[-6,5,10]]) {
          const haze=c.createRadialGradient(x,y,1,x,y,r);
          haze.addColorStop(0,"#fdfdfff0");haze.addColorStop(.45,"#edf5ffc2");haze.addColorStop(1,"#c9e4ff00");
          c.fillStyle=haze;c.fillRect(x-r,y-r,r*2,r*2);
        }
      } else if (kind<2) {
        c.beginPath();
        const points=kind===0 ? [[-15,-1],[-6,-13],[3,-15],[13,-6],[11,8],[-1,15],[-12,10]]
          : [[-15,-3],[-7,-10],[5,-14],[15,-4],[10,5],[-1,14],[-12,11]];
        for(const [j,[x,y]] of points.entries()) {if(j===0)c.moveTo(x,y);else c.lineTo(x,y);}
        c.closePath();c.fillStyle="#f3f7ff";c.fill();c.strokeStyle="#c3dfed";c.lineWidth=1.6;c.stroke();
        c.beginPath();c.moveTo(-10,-3);c.lineTo(1,-11);c.lineTo(7,-4);c.lineTo(-1,3);
        c.closePath();c.fillStyle="#fff";c.fill();
      } else {
        // Unequal branches keep the silhouette natural. At game scale the
        // arms read as fine broken light around a brighter opaque core.
        for(let arm=0;arm<6;arm++) {
          c.save();c.rotate(arm*Math.PI/3+(kind===3?.2:0));
          const radius=[17,14,18,15,18,13][(arm+kind)%6];
          c.strokeStyle=arm%3===0?"#d7eaf8":"#fcfdff";
          c.lineWidth=kind===2?3:3.8;
          c.beginPath();c.moveTo(0,1);c.lineTo(0,-radius);
          const fork=radius*.62;
          c.moveTo(0,-fork);c.lineTo(-5,-fork-4);c.moveTo(0,-fork);c.lineTo(4,-fork-4);
          c.stroke();c.restore();
        }
        c.fillStyle="#fff";c.beginPath();c.arc(0,0,kind===2?4.5:5.5,0,Math.PI*2);c.fill();
      }
      c.restore();
    }
    atlas=sheet;
    return atlas;
  }
  const flakePoint={x:0,y:0,size:0,alpha:0,pose:0,shape:0,depth:0};
  const wrap=(n,m)=>n-Math.floor(n/m)*m;
  function flake(i,w,h,time,distance) {
    const f=flakes[i], layer=f.layer, span=w+36, fall=h+36;
    const y=wrap(f.v*fall+time*f.fall,fall)-18;
    // The whole field leans in a gust, with small local eddies that change
    // sign over height and time. All displacements are continuous at play speed.
    const gust=Math.sin(time*.46+y*.0048)+(Math.sin(time*.83+y*.009+f.phase)*.32);
    const swirl=Math.sin(time*f.flutter+f.phase);
    const x=f.u*span-distance*f.drift+time*(9+7*layer)+gust*(10+layer*9)+swirl*(2+3*layer);
    const pose=wrap(f.phase+time*f.spin,Math.PI*2)/(Math.PI*2)*angles;
    flakePoint.x=wrap(x,span)-18;flakePoint.y=y;
    flakePoint.size=f.size*(.89+.11*Math.sin(time*.74+f.phase));
    flakePoint.alpha=f.alpha;flakePoint.pose=Math.floor(pose);flakePoint.shape=f.shape;
    flakePoint.depth=layer;
    return flakePoint;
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
    timing.slow=compositing && mean>.027 ? timing.slow+1 : 0;
    if(timing.slow>=2) timing.canvas=true;
    timing.frames=0;timing.elapsed=0;
  }
  function count(w,quality,reduced) {
    return reduced ? 0 : Math.min(snowLimit,Math.max(48,Math.round(w*.266*(.54+.46*quality))));
  }
  function snow2d(c,w,h,time,distance,quality,reduced,foreground) {
    const total=count(w,quality,reduced);
    if(!total) return;
    const sheet=snowAtlas();
    c.save();
    for(let i=0;i<total;i++) {
      if ((flakes[i].layer===2)!==foreground) continue;
      const p=flake(i,w,h,time,distance),radius=p.size/2;
      c.globalAlpha=p.alpha;
      c.drawImage(sheet,p.shape*cell,p.pose*cell,cell,cell,p.x-radius,p.y-radius,p.size,p.size);
    }
    c.restore();
  }
  // Width is derived from the master mural. The visible source rectangle
  // traverses it exactly once regardless of screen width. No repeat or zoom.
  // Fit the four bays inside the original granite block, retaining its roof,
  // pavement and exterior outline. The left bronze pair is the arrival gate.
  const entrance = {x:5182,y:314,width:447,height:306};
  const door = {left:5310,right:5384,x:5347,y:615,top:521};
  function projection(distance,w,h) {
    const scale=Math.max(h/724,w/6144), total=6144*scale;
    const clampLeft=x=>Math.min(0,Math.max(w-total,x));
    const start=clampLeft(w*.6-950*scale), end=clampLeft(w*.74-5442*scale);
    const progress=Math.min(1,Math.max(0,distance/(speed*duration)));
    return {x:start+(end-start)*progress,y:422-39-619*scale,scale};
  }
  function layout(distance,w,h) {
    const {x,y,scale}=projection(distance,w,h),width=1024*scale;
    return panels.map((image,i)=>({image,x:x+i*width,y,width:width+.32,height:724*scale}))
      .filter(p=>p.image.complete && p.image.naturalWidth && p.x<w && p.x+p.width>0);
  }
  function venue(c,w,h,distance) {
    const progress=(distance/speed-49)/2;
    if(progress<=0 || !images.entrance?.naturalWidth) return;
    const view=projection(distance,w,h),left=view.x+entrance.x*view.scale;
    const width=entrance.width*view.scale;
    if(left>=w || left+width<=0) return;
    c.save();c.globalAlpha*=smooth(Math.min(1,progress));
    c.drawImage(images.entrance,left,view.y+entrance.y*view.scale,width,entrance.height*view.scale);
    c.restore();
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
    return {x:x+door.x*scale,y:y+door.y*scale,width:(door.right-door.left)*scale,height:(door.y-door.top)*scale};
  }
  const arrivals = new WeakMap();
  const turnTime=.32, stepDuration=.40, sillStep=4, lastStep=6, fullHeight=128;
  const smooth=t=>t*t*(3-2*t);
  const limited=t=>Math.max(0,Math.min(1,t));
  // Each row describes the actual seasonal atlas in its 362 px cells: crown,
  // low sole, coat centre, then the contact point on the weight-bearing boot.
  const walkPoses=[
    [38,356,204,255,355],[39,355,178,214,355],[39,355,171,208,355],[39,355,180,209,355],
    [35,348,186,174,340],[35,346,186,175,340],[35,344,190,181,344],[35,346,190,181,339],
    [37,344,177,187,339],[37,343,177,185,343],[36,342,176,182,342],[36,333,177,185,324]
  ];
  function beginArrival(run) {
    const gravity=1950, gate=entry(run), floor=run.floorY, vy=run.grounded ? 0 : run.vy;
    const land=run.grounded ? 0 : (Math.sqrt(vy*vy+2*gravity*Math.max(0,floor-run.y))-vy)/gravity;
    const landingX=Math.max(run.x,Math.min(gate.x-50,run.x+run.speed*land*.75));
    // Preserve approach velocity, brake down to the first turning pose, then
    // finish the pivot directly in line with the door's central bronze seam.
    const turnSpeed=34, carry=turnSpeed*turnTime/2;
    const brakeDistance=Math.max(0,Math.min((speed+turnSpeed)*.12,gate.x-carry-landingX));
    const brakeTime=2*brakeDistance/(speed+turnSpeed);
    const cruise=Math.max(0,(gate.x-carry-brakeDistance-landingX)/speed);
    const turnAt=land+cruise+brakeTime, walkAt=turnAt+turnTime;
    const sillAt=walkAt+sillStep*stepDuration, plantedAt=walkAt+(lastStep-.25)*stepDuration;
    const closeAt=plantedAt+.055, closedAt=closeAt+.54;
    arrivals.set(run,{land,landingX,vy,floor,startY:run.y,turnSpeed,carry,cruise,brakeTime,
      turnAt,walkAt,sillAt,plantedAt,closeAt,closedAt,duration:closedAt+.10});
  }
  function arrivalDuration(run) { return arrivals.get(run)?.duration || 3; }
  function actor(run,age) {
    const m=arrivals.get(run);
    if(!m || !run.won) return null;
    const gate=entry(run);
    if(age<m.land) {
      return {x:run.x+(m.landingX-run.x)*age/m.land,y:Math.min(m.floor,m.startY+m.vy*age+975*age*age),
        action:m.vy+1950*age<0?"jump":"fall",frame:0,shadowY:m.floor};
    }
    if(age<m.turnAt) {
      const elapsed=age-m.land, brake=Math.max(0,elapsed-m.cruise);
      const x=m.landingX+speed*elapsed+(m.brakeTime ? (m.turnSpeed-speed)*brake*brake/(2*m.brakeTime) : 0);
      return {x,y:m.floor,shadowY:m.floor,action:"run",frame:Math.floor((run.distance+x-run.x)/28)%6};
    }
    if(age<m.walkAt) {
      const t=limited((age-m.turnAt)/turnTime);
      const x=gate.x-m.carry*(1-t)*(1-t), frame=Math.min(3,Math.floor(t*4));
      const [crown,sole,centre,boot]=walkPoses[frame];
      return {x,y:m.floor,action:"walk",phase:"turn",frame,scale:1,depth:0,opacity:1,
        shadowX:x+(boot-centre)*fullHeight/(sole-crown),shadowY:m.floor,bendX:0,bendY:0};
    }
    const stride=Math.max(0,Math.min(lastStep,(age-m.walkAt)/stepDuration));
    const step=Math.min(lastStep-1,Math.floor(stride)), beat=stride-step;
    const frame=4+(step%2)*4+Math.min(3,Math.floor(beat*4));
    // Walk a straight line in depth. Equal physical steps shorten on screen
    // as the ground recedes. The fourth contact lands on the painted sill.
    const sillScale=Math.min(.94,(gate.height-5)/fullHeight);
    const exterior=s=>s/(sillScale*sillStep+(1-sillScale)*s);
    // The entry mat is immediately behind the sill. Shorten the two last
    // steps as he arrives on it, keeping him nearly life-size in the doorway.
    const mat=s=>1-(1-limited((s-sillStep)/(lastStep-sillStep)))**2;
    const at=s=>s<=sillStep ? m.floor+(gate.y-m.floor)*exterior(s) : gate.y-gate.height*.065*mat(s);
    const size=s=>s<=sillStep ? 1-(1-sillScale)*exterior(s) : sillScale*(1-.061*mat(s));
    const distance=step+.5*(beat+smooth(beat)), scale=size(distance), x=gate.x, y=at(distance);
    const depth=(m.floor-y)/(m.floor-at(lastStep)), indoor=limited(distance-sillStep+.18);
    if(age>=m.plantedAt) {
      // Complete the last step with both soles down. His weight settles
      // through his knees while the returning door leaves pass in front.
      const [crown,sole,centre]=walkPoses[3], scale=size(lastStep), px=fullHeight*scale/(sole-crown);
      const y=at(lastStep);
      return {x,y,action:"walk",phase:"settled",frame:3,scale,depth:1,opacity:1,crossed:true,gate,indoor:1,
        settle:Math.sin(Math.PI*limited((age-m.plantedAt)/.21)),bendX:0,bendY:0,
        shadowX:x+(149-centre)*px,shadowY:y,otherBootX:x+(207-centre)*px,otherBootY:y-px};
    }
    const [crown,sole,centre,bootX,bootY]=walkPoses[frame], px=fullHeight*scale/(sole-crown);
    const ankleX=x+(bootX-centre)*px, ankleY=y+(bootY-sole)*px;
    // Through mid-stance the supporting boot stays on one paving stone. A
    // slight bend below the coat lets the torso continue over that foot.
    const pin=smooth(limited(Math.min(beat,1-beat)/.30));
    const plantScale=size(step+.5);
    const bendX=(x+(step%2 ? 3 : -3)*plantScale-ankleX)*pin;
    const bendY=(at(step+.5)-plantScale-ankleY)*pin;
    return {x,y,action:"walk",phase:"inside",frame,scale,depth,opacity:1,indoor,
      crossed:age>=m.sillAt,gate,shadowX:ankleX+bendX,shadowY:ankleY+bendY,bendX,bendY};
  }

  function clipDoor(c,pose) {
    if(!pose.crossed) return;
    const g=pose.gate;
    c.beginPath();c.rect(g.x-g.width/2,g.y-g.height,g.width,g.height+.3);c.clip();
  }
  let litPose,litFrame=-1,litLevel=-1;
  function lobbyPose(frame,light) {
    const cell=362,level=Math.round(light*10);
    if(!litPose) {
      litPose=document.createElement("canvas");litPose.width=litPose.height=cell;
    }
    if(frame===litFrame && level===litLevel) return litPose;
    const c=litPose.getContext("2d");
    c.clearRect(0,0,cell,cell);
    c.drawImage(images.board,(frame%4)*cell,Math.floor(frame/4)*cell,cell,cell,0,0,cell,cell);
    // The overhead lobby light warms the shoulders; the boots pick up the
    // cooler stone. Source-atop keeps the painted silhouette fully opaque.
    const lamp=c.createLinearGradient(225,35,136,345);
    lamp.addColorStop(0,"rgba(254,210,147,.24)");lamp.addColorStop(.45,"rgba(213,156,95,.12)");
    lamp.addColorStop(1,"rgba(42,47,53,.21)");
    c.save();c.globalCompositeOperation="source-atop";c.globalAlpha=level/10;
    c.fillStyle=lamp;c.fillRect(0,0,cell,cell);c.restore();
    litFrame=frame;litLevel=level;return litPose;
  }
  function drawWalk(c,run,age) {
    const pose=actor(run,age);
    if(!pose || pose.action!=="walk" || !images.board?.naturalWidth) return false;
    const f=pose.frame, [crown,sole,centre,,bootY]=walkPoses[f];
    const k=fullHeight*pose.scale/(sole-crown);
    const cell=362, texture=pose.indoor>0 ? lobbyPose(f,pose.indoor) : images.board;
    const u=texture===images.board?(f%4)*cell:0, v=texture===images.board?Math.floor(f/4)*cell:0;
    const ky=k*(1-.009*(pose.settle||0));
    c.save();clipDoor(c,pose);
    c.translate(pose.x-centre*k,pose.y-sole*ky);c.scale(k,ky);
    if(!pose.bendX && !pose.bendY) c.drawImage(texture,u,v,cell,cell,0,0,cell,cell);
    else {
      // The upper body keeps its proportions. The lower legs flex about the
      // knee, meeting the weight-bearing sole and its small contact shadow.
      const knee=251, reach=(bootY-knee)*k;
      c.drawImage(texture,u,v,cell,knee,0,0,cell,knee);
      c.translate(0,knee);c.transform(1,0,pose.bendX/reach,1+pose.bendY/reach,0,0);
      c.drawImage(texture,u,v+knee,cell,cell-knee,0,0,cell,cell-knee);
    }
    c.restore();return true;
  }
  let footShadow;
  function drawContact(c,pose) {
    if(!footShadow) {
      footShadow=document.createElement("canvas");footShadow.width=footShadow.height=64;
      const brush=footShadow.getContext("2d"), fade=brush.createRadialGradient(32,32,3,32,32,32);
      fade.addColorStop(0,"#15212cdc");fade.addColorStop(.48,"#1f2c3b9c");fade.addColorStop(1,"#32445400");
      brush.fillStyle=fade;brush.fillRect(0,0,64,64);
    }
    const scale=pose.scale??1;
    const stamp=(x,y,rx,ry)=>c.drawImage(footShadow,x-rx*scale,y-ry*scale,rx*scale*2,ry*scale*2);
    c.save();clipDoor(c,pose);
    const opacity=c.globalAlpha, ground=pose.shadowY??pose.y;
    if(pose.crossed) {
      // Warm overhead light behind him casts a short, soft shadow forward
      // across the mat. The denser marks start at each supporting sole.
      c.globalAlpha=opacity*.83;
      stamp(pose.x+3*scale,ground+3*scale,26,6.3);
    } else {
      c.globalAlpha=opacity*.44;stamp(pose.x,ground,pose.action==="walk"?19:24,3.5);
    }
    const sole=(x,y)=>{
      if(x===undefined) return;
      if(pose.crossed) {
        c.globalAlpha=opacity*.78;stamp(x+1.7*scale,y+1.65*scale,10,3.6);
        c.globalAlpha=opacity;c.fillStyle="#171b22b0";c.beginPath();
        c.ellipse(x,y+.40*scale,6.5*scale,1.15*scale,0,0,Math.PI*2);c.fill();
      } else {
        c.globalAlpha=opacity;stamp(x,y,7.8,2.35);
      }
    };
    sole(pose.shadowX,pose.shadowY);sole(pose.otherBootX,pose.otherBootY);
    c.restore();
  }

  function leaves(c,gate,open) {
    const nativeHalf=(door.right-door.left)/2, sourceHeight=door.y-door.top;
    const half=gate.width/2, squeeze=Math.cos(open*1.29), recess=Math.sin(open*1.29);
    const texture=images.entrance, texels=texture.naturalWidth/entrance.width, strips=8;
    // Paint each original bronze leaf on its hinge. Narrow strips project the
    // free edge into the recess while both outer hinges remain on their piers.
    for(const side of [-1,1]) {
      const hinge=gate.x+side*half;
      for(let i=0;i<strips;i++) {
        const fraction=(i+.5)/strips;
        const sourceLeft=side<0 ? door.left+nativeHalf*i/strips : door.right-nativeHalf*(i+1)/strips;
        const inner=side<0 ? i : i+1;
        const x=hinge-side*half*squeeze*inner/strips;
        const inset=gate.height*.065*fraction*recess;
        c.drawImage(texture,(sourceLeft-entrance.x)*texels,(door.top-entrance.y)*texels,nativeHalf/strips*texels,sourceHeight*texels,
          x,gate.y-gate.height+inset*.42,half*squeeze/strips+.18,gate.height-inset*1.42);
      }
    }
  }

  function opening(run,age) {
    const m=arrivals.get(run);
    if(!m || !run.won) return 0;
    const outward=smooth(limited((age-m.turnAt+.38)/.85));
    return outward*(1-smooth(limited((age-m.closeAt)/(m.closedAt-m.closeAt))));
  }
  function doorLight(c,run,age) {
    const open=opening(run,age);
    if(!open) return;
    const gate=entry(run),x=gate.x-gate.width/2,top=gate.y-gate.height;
    c.save();
    c.drawImage(images.vestibule,x,top,gate.width,gate.height);
    const shade=c.createLinearGradient(x,0,x+gate.width,0);
    shade.addColorStop(0,"#231e24aa"); shade.addColorStop(.34,"#36292414");
    shade.addColorStop(.7,"#36292418");shade.addColorStop(1,"#201b23ac");
    c.fillStyle=shade;c.fillRect(x,top,gate.width,gate.height);
    leaves(c,gate,open);
    c.globalAlpha=.23*open;
    const spill=c.createLinearGradient(0,gate.y,0,gate.y+30);
    spill.addColorStop(0,"#ffe9b5");spill.addColorStop(1,"#ffe9b500");
    c.fillStyle=spill;c.beginPath();c.moveTo(x+gate.width*.14,gate.y);c.lineTo(x+gate.width*.86,gate.y);
    c.lineTo(x+gate.width*1.07,gate.y+30);c.lineTo(x-gate.width*.15,gate.y+30);c.closePath();c.fill();c.restore();
  }
  function doorFront(c,run,age) {
    const m=arrivals.get(run);
    // Once both feet pass the sill, the bronze leaves are the near surface.
    // The opaque closing texture fully hides the person behind it.
    if(m && age>=m.sillAt) leaves(c,entry(run),opening(run,age));
  }
  function inspectArrival(run) {
    const p=entry(run),m=arrivals.get(run);
    return {id:"oslo",active:!!m,boarding:!!m,ready:ready(),walkReady:!!images.board?.naturalWidth,
      threshold:p.x,floor:run.floorY,boardingFloor:p.y,landAt:m?.land??null,turnAt:m?.turnAt??null,
      walkAt:m?.walkAt??null,sillAt:m?.sillAt??null,plantedAt:m?.plantedAt??null,
      closeAt:m?.closeAt??null,closedAt:m?.closedAt??null,
      stepDuration,duration:arrivalDuration(run)};
  }
  function backdrop2d(c,w,h,distance){
    c.fillStyle="#22354b";c.fillRect(0,0,w,h);
    for(const p of layout(distance,w,h)) c.drawImage(p.image,p.x,p.y,p.width,p.height);
  }

  const panelPaths = ["assets/oslo/backdrop-01.webp","assets/oslo/backdrop-02.webp",
    "assets/oslo/backdrop-03.webp","assets/oslo/backdrop-04.webp",
    "assets/oslo/backdrop-05.webp","assets/oslo/backdrop-06.webp"];
  window.LR_OSLO={district,load,ready,images,terrain,prepare,drawTerrain,props,
    harbour,sampleFrame,bootPrint,powder,projection,venue,entry,beginArrival,arrivalDuration,actor,drawWalk,drawContact,doorLight,doorFront,inspectArrival,layout,backdrop2d,flake,count,snowLimit,snowAtlas,snowCell:cell,snowAngles:angles,snow2d};
})();
