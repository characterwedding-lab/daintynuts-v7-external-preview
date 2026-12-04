(()=>{'use strict';
const canvas=document.getElementById('electricGlobe');if(!canvas)return;const ctx=canvas.getContext('2d',{alpha:true});if(!ctx)return;const preview=document.currentScript?.dataset.frameworkPreview==='true';const buttons=[...document.querySelectorAll('.palette-picker button')];let theme=preview?'steel-slate':localStorage.getItem('daintynuts-palette')||'steel-slate';if(!['steel-gray','steel-blue','steel-slate','forest','wine','berry','violet'].includes(theme))theme='steel-slate';
function applyTheme(v){theme=v;document.body.dataset.theme=v;buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.theme===v)));localStorage.setItem('daintynuts-palette',v)}buttons.forEach(b=>b.addEventListener('click',()=>applyTheme(b.dataset.theme)));if(!preview)applyTheme(theme);
let W=0,H=0,DPR=1,raf=0,inView=true;const reduce=matchMedia('(prefers-reduced-motion: reduce)');const PI=Math.PI;const toRad=v=>v*PI/180;const centerLat=14;let centerLon=30;const spinDegreesPerSecond=1.8;let lastFrame=0;const globe={x:0,y:0,r:0};
function resize(){DPR=Math.min(devicePixelRatio||1,2);W=canvas.clientWidth;H=canvas.clientHeight;canvas.width=Math.round(W*DPR);canvas.height=Math.round(H*DPR);ctx.setTransform(DPR,0,0,DPR,0,0);globe.x=W*(W<850?.71:.78);globe.y=H*.49;globe.r=Math.min(H*.53,W*(W<850?.56:.37));}window.addEventListener('resize',()=>{resize();if(preview&&reduce.matches)draw(performance.now())},{passive:true});resize();
function project(lon,lat){let L=toRad(lon-centerLon),B=toRad(lat),B0=toRad(centerLat);let depth=Math.sin(B0)*Math.sin(B)+Math.cos(B0)*Math.cos(B)*Math.cos(L);return{x:globe.x+globe.r*Math.cos(B)*Math.sin(L),y:globe.y-globe.r*(Math.cos(B0)*Math.sin(B)-Math.sin(B0)*Math.cos(B)*Math.cos(L)),visible:depth>=-.015,depth};}
function path(points,stroke,width,alpha,dash=[]){ctx.beginPath();let started=false;for(const [lon,lat] of points){let p=project(lon,lat);if(!p.visible){started=false;continue;}if(!started){ctx.moveTo(p.x,p.y);started=true}else ctx.lineTo(p.x,p.y)}ctx.globalAlpha=alpha;ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.setLineDash(dash);ctx.stroke();ctx.setLineDash([]);ctx.globalAlpha=1;}
function series(fn,n){return Array.from({length:n+1},(_,i)=>fn(i/n));}
// Coastline geometry from Natural Earth geographic data. No hand-drawn continent silhouettes.
const continents=window.DAINTYNUTS_COASTLINES||[];
const routes=[[[ -120,36],[ -85,46],[ -50,55],[ -15,48],[ 20,42],[ 55,40],[ 90,33],[ 118,30]],[[ -70,-22],[-35,-8],[ 0,8],[ 31,18],[ 63,23],[ 100,19]],[[ -10,52],[ 14,49],[ 37,43],[ 64,38],[ 88,33],[ 119,29]],[[ 20,-35],[ 35,-17],[ 44,0],[ 57,15],[ 75,25],[ 102,30]],[[ -5,10],[ 25,19],[ 55,26],[ 84,30],[ 116,32]],[[ 12,62],[ 28,53],[ 48,43],[ 68,35],[ 94,27]]];
const wires=[];for(let i=0;i<92;i++){const lat=-65+(i*19.71)%135;const isLat=i%3!==0;const lon=-170+(i*41.3)%340;const points=isLat?series(t=>[-180+360*t,lat+1.6*Math.sin(t*PI*4+i)],180):series(t=>[lon+2.4*Math.sin(t*PI*5+i),-88+176*t],150);wires.push({points,offset:(i*.173)%1,speed:.010+(i%13)*.004,length:.018+(i%7)*.008,gold:i%11===0});}
function animate(now){
  if(preview&&now-lastFrame<1000/30){
    raf=requestAnimationFrame(animate);
    return;
  }
  draw(now);
}
function draw(now){if(!lastFrame)lastFrame=now;const elapsed=Math.min(Math.max(now-lastFrame,0),100);lastFrame=now;if(!reduce.matches)centerLon=(centerLon+elapsed*spinDegreesPerSecond/1000)%360;ctx.clearRect(0,0,W,H);const time=now/1000;const blue=theme==='steel-gray'?'#b5c7d2':theme==='forest'?'#9ccdc0':theme==='wine'||theme==='berry'?'#d2bdcc':'#9ac5df';const coast=theme==='steel-gray'?'#a4bdcc':theme==='forest'?'#9abfaf':theme==='wine'||theme==='berry'?'#cbb3bf':'#9ab9d0';const gold='#F5A623';
// Restrained outer atmosphere: no solid cartoon sphere.
ctx.save();const atmosphere=ctx.createRadialGradient(globe.x,globe.y,globe.r*.78,globe.x,globe.y,globe.r*1.13);atmosphere.addColorStop(0,'rgba(120,173,196,0)');atmosphere.addColorStop(.68,'rgba(120,173,196,.022)');atmosphere.addColorStop(.90,'rgba(120,173,196,.045)');atmosphere.addColorStop(1,'rgba(120,173,196,0)');ctx.fillStyle=atmosphere;ctx.beginPath();ctx.arc(globe.x,globe.y,globe.r*1.13,0,PI*2);ctx.fill();ctx.restore();
ctx.save();ctx.beginPath();ctx.arc(globe.x,globe.y,globe.r,0,PI*2);ctx.clip();
// Sphere and graticule remain subtle so copy stays legible.
const glow=ctx.createRadialGradient(globe.x-globe.r*.23,globe.y-globe.r*.2,globe.r*.08,globe.x,globe.y,globe.r);glow.addColorStop(0,'rgba(90,160,190,.095)');glow.addColorStop(.72,'rgba(45,105,145,.075)');glow.addColorStop(1,'rgba(45,105,145,.025)');ctx.fillStyle=glow;ctx.fillRect(globe.x-globe.r,globe.y-globe.r,globe.r*2,globe.r*2);
for(let lat=-85;lat<=85;lat+=7.5)path(series(t=>[-180+360*t,lat],320),blue,.35,.10);
for(let lon=-180;lon<=180;lon+=7.5)path(series(t=>[lon,-90+180*t],220),blue,.35,.10);
// Fine geography with discontinuity protection at the antimeridian.
continents.forEach(c=>{ctx.beginPath();let last=null;for(const pair of c){const p=project(pair[0],pair[1]);if(!p.visible){last=null;continue;}if(!last||Math.hypot(p.x-last.x,p.y-last.y)>globe.r*.20){ctx.moveTo(p.x,p.y)}else{ctx.lineTo(p.x,p.y)}last=p;}ctx.strokeStyle=coast;ctx.globalAlpha=.085;ctx.lineWidth=1.6;ctx.shadowBlur=2;ctx.shadowColor=coast;ctx.stroke();ctx.shadowBlur=0;ctx.globalAlpha=.75;ctx.lineWidth=.48;ctx.stroke();ctx.globalAlpha=1;});
// Sparse micro points lend precision without making the sphere look like a toy.
for(let lat=-70;lat<=70;lat+=10){for(let lon=-180;lon<180;lon+=10){const p=project(lon,lat);if(!p.visible)continue;ctx.fillStyle=blue;ctx.globalAlpha=.14;ctx.fillRect(p.x-.5,p.y-.5,1,1);}}ctx.globalAlpha=1;
routes.forEach((r,i)=>{let smooth=[];for(let j=0;j<r.length-1;j++){let a=r[j],b=r[j+1];for(let k=0;k<16;k++){let t=k/16;smooth.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t+3*Math.sin(t*PI)])}}path(smooth,gold,1,.20);});
wires.forEach((wire,i)=>{path(wire.points,wire.gold?gold:blue,.6,.09);let pos=reduce.matches?wire.offset:(wire.offset+time*wire.speed)%1;let from=Math.floor(pos*(wire.points.length-1)),count=Math.max(5,Math.floor(wire.length*wire.points.length));let pts=wire.points.slice(from,Math.min(from+count,wire.points.length));ctx.save();ctx.shadowBlur=6;ctx.shadowColor=wire.gold?gold:blue;path(pts,wire.gold?gold:blue,wire.gold?1.15:.8,reduce.matches?.32:.64);ctx.restore();const tip=project(...pts[pts.length-1]);if(tip.visible){ctx.beginPath();ctx.arc(tip.x,tip.y,wire.gold?1.3:.95,0,PI*2);ctx.fillStyle=wire.gold?gold:blue;ctx.globalAlpha=.8;ctx.fill();ctx.globalAlpha=1;}});
// Delicate light falloff gives a glass instrument appearance.
const falloff=ctx.createLinearGradient(globe.x-globe.r,globe.y,globe.x+globe.r,globe.y);falloff.addColorStop(0,'rgba(3,12,18,.24)');falloff.addColorStop(.38,'rgba(3,12,18,0)');falloff.addColorStop(.8,'rgba(3,12,18,.02)');falloff.addColorStop(1,'rgba(3,12,18,.31)');ctx.fillStyle=falloff;ctx.fillRect(globe.x-globe.r,globe.y-globe.r,globe.r*2,globe.r*2);
ctx.restore();const rim=ctx.createLinearGradient(globe.x-globe.r,globe.y,globe.x+globe.r,globe.y);rim.addColorStop(0,'rgba(153,205,231,.025)');rim.addColorStop(.58,'rgba(153,205,231,.12)');rim.addColorStop(1,'rgba(153,205,231,.27)');ctx.beginPath();ctx.arc(globe.x,globe.y,globe.r,0,PI*2);ctx.strokeStyle=rim;ctx.lineWidth=.8;ctx.stroke();
if(!reduce.matches&&inView&&!document.hidden)raf=requestAnimationFrame(animate);}
if(preview&&'IntersectionObserver' in window){
  new IntersectionObserver(([entry])=>{
    inView=entry.isIntersecting;
    cancelAnimationFrame(raf);
    if(inView){lastFrame=performance.now();draw(lastFrame)}
  }).observe(canvas);
}
resize();draw(0);reduce.addEventListener?.('change',()=>{cancelAnimationFrame(raf);draw(performance.now())});document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelAnimationFrame(raf);else{cancelAnimationFrame(raf);lastFrame=performance.now();draw(lastFrame)}});
})();