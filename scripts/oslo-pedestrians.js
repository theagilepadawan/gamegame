/* The Oslo matte has its own slow-moving camera. These three small groups
   stand on actual patches of its painted pavement throughout the journey. */
(() => {
  "use strict";
  const figures = [
    {x:1355, foot:629, height:79, cell:0}, // Snowy lip of the Opera quay, with a terrier
    {x:3390, foot:604, height:62, cell:1}, // Two friends with hot drinks outside the City Hall steps
    {x:4760, foot:635, height:67, cell:2}  // A commuter on the pavement outside the Bankplassen shops
  ];
  const cellWidth=256, cellHeight=320, footRow=304, paintedHeight=288;
  let atlas, loading, vapour;

  function load() {
    if (loading) return loading;
    atlas=new Image();
    atlas.decoding="async";
    atlas.src="assets/oslo/promenade-people.webp";
    loading=atlas.decode().catch(error=>{ loading=null; throw error; });
    return loading;
  }

  function ready() { return !!atlas?.complete && atlas.naturalWidth===cellWidth*figures.length; }

  function mist() {
    if (vapour) return vapour;
    const stamp=document.createElement("canvas");
    stamp.width=stamp.height=24;
    const ctx=stamp.getContext("2d"), soft=ctx.createRadialGradient(12,12,1,12,12,12);
    soft.addColorStop(0,"rgba(240,242,235,.87)");
    soft.addColorStop(.42,"rgba(233,237,236,.53)");
    soft.addColorStop(1,"rgba(232,235,239,0)");
    ctx.fillStyle=soft; ctx.fillRect(0,0,24,24);
    return vapour=stamp;
  }

  // Small irregular wisps curl off the warm cup and dissipate above the rim.
  // The feet and shadows stay planted on the same individual paving stones.
  function hotCup(ctx,left,top,k,time) {
    for (let i=0;i<3;i++) {
      const p=((time*.42+i*.31)%1+1)%1;
      const diameter=(9+22*p)*k;
      const x=left+(116+Math.sin(p*4.5+i)*4*p+7*p)*k;
      const y=top+(82-33*p)*k;
      ctx.globalAlpha=.44*Math.sin(Math.PI*p);
      ctx.drawImage(mist(),x-diameter/2,y-diameter*.8,diameter,diameter*1.5);
    }
  }

  function draw(ctx,w,h,distance,time,reduced) {
    if (!ready()) return;
    const view=window.LR_OSLO.projection(distance,w,h);
    for (const figure of figures) {
      const k=figure.height*view.scale/paintedHeight;
      const left=view.x+figure.x*view.scale-cellWidth*k/2;
      if (left>w || left+cellWidth*k<0) continue;
      const top=view.y+figure.foot*view.scale-footRow*k;
      ctx.save();
      ctx.drawImage(atlas,figure.cell*cellWidth,0,cellWidth,cellHeight,
        left,top,cellWidth*k,cellHeight*k);
      if (figure.cell===1 && !reduced) hotCup(ctx,left,top,k,time);
      ctx.restore();
    }
  }

  window.LR_OSLO_PEDESTRIANS={load,ready,draw};
})();
