(() => {
  const canvas = document.createElement("canvas");
  canvas.className = "ice-snow";
  canvas.setAttribute("aria-hidden", "true");
  const button = document.createElement("button");
  button.type = "button";
  button.className = "ice-snow-control";
  document.body.append(canvas, button);
  const ctx = canvas.getContext("2d");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let enabled = !reduced.matches, width = 0, height = 0, flakes = [], raf = 0, previous = 0;
  function sprite() {
    const c = document.createElement("canvas"); c.width = c.height = 80;
    const p = c.getContext("2d");
    p.translate(40,40); p.strokeStyle = "#e3f7ff"; p.lineWidth = 2.3;
    p.lineCap = "round"; p.shadowColor = "#9edfff"; p.shadowBlur = 4;
    for (let i=0;i<6;i++) {
      p.save(); p.rotate(i*Math.PI/3);
      p.beginPath(); p.moveTo(0,0); p.lineTo(0,-33);
      p.moveTo(0,-16); p.lineTo(-8,-24);
      p.moveTo(0,-16); p.lineTo(8,-24);
      p.moveTo(0,-25); p.lineTo(-5,-30);
      p.moveTo(0,-25); p.lineTo(5,-30);
      p.stroke(); p.restore();
    }
    return c;
  }
  const crystal = sprite();
  function resize() {
    width=innerWidth; height=innerHeight;
    const dpr=Math.min(devicePixelRatio || 1,2);
    canvas.width=Math.round(width*dpr); canvas.height=Math.round(height*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
    flakes=Array.from({length:Math.min(160,Math.max(38,Math.round(width/11)))},(_,i)=>({
      x:Math.random()*width, y:Math.random()*height, z:Math.random(),
      angle:Math.random()*6.28, phase:Math.random()*6.28, crystal:i%4===0
    }));
  }
  function draw(time) {
    raf=0;
    if(!enabled || document.hidden) { previous=0; return; }
    if(previous && time-previous<30) { raf=requestAnimationFrame(draw); return; }
    const dt=Math.min(2.5,(time-(previous || time-33))/33);
    previous=time;
    ctx.clearRect(0,0,width,height);
    for(const f of flakes) {
      const z=f.z, size=1.2+z*z*4.7;
      f.y+=(.5+z*z*2.9)*dt;
      f.x+=(-.25+Math.sin(time*.0007+f.phase)*(.25+z*.65))*dt;
      f.angle+=.003*dt*z;
      if(f.y>height+18){f.y=-18;f.x=Math.random()*width;}
      if(f.x < -20) f.x=width+12;
      ctx.globalAlpha=.23+z*.62;
      if(f.crystal && z>.32) {
        const r=5+z*z*17;
        ctx.save(); ctx.translate(f.x,f.y); ctx.rotate(f.angle);
        ctx.drawImage(crystal,-r,-r,r*2,r*2); ctx.restore();
      } else {
        ctx.fillStyle="#e0f5ff"; ctx.beginPath();
        ctx.ellipse(f.x,f.y,size*.48,size*.85,-.35,0,Math.PI*2); ctx.fill();
      }
    }
    ctx.globalAlpha=1;
    raf=requestAnimationFrame(draw);
  }
  function sync() {
    button.textContent=enabled ? "❄ Karı durdur" : "❄ Karı aç";
    button.setAttribute("aria-pressed",String(enabled));
    canvas.hidden=!enabled;
    if(!enabled && raf){cancelAnimationFrame(raf);raf=0;previous=0;ctx.clearRect(0,0,width,height);}
    if(enabled && !raf && !document.hidden) raf=requestAnimationFrame(draw);
  }
  button.addEventListener("click",()=>{enabled=!enabled;sync();});
  reduced.addEventListener("change",()=>{enabled=!reduced.matches;sync();});
  document.addEventListener("visibilitychange",sync);
  addEventListener("resize",resize,{passive:true});
  resize();sync();
  document.addEventListener("click",event=>{
    const b=event.target.closest("[data-winter-product]");
    if(!b || typeof tariffs==="undefined" || typeof openDetail!=="function") return;
    const index=tariffs.findIndex(item=>item.title===b.dataset.winterProduct);
    if(index>=0) openDetail(index);
  });
  const offers=document.querySelector("#winter-gifts");
  const side=document.querySelector(".side-promos");
  if(offers && side) offers.after(side);
})();
