(() => {
  const key="dn_v7_company_events_v1";
  const {english,turkish,translate:t}=window.dnV7Language;
  const label=(en,cn)=>english||turkish?t(en):cn;
  const defaults=[
    ["2025.04.17–04.19","合肥食品展","Hefei Food Exhibition"],
    ["2025.07.02–07.05","土耳其食品展","Türkiye Food Exhibition"],
    ["2025.08.06–08.08","宁波中国坚果大会","China Nut Conference – Ningbo"],
    ["2026.01.26–01.30","迪拜 Gulfood 食品展","Gulfood – Dubai"],
    ["2026.04.17–04.19","合肥食品展","Hefei Food Exhibition"],
    ["2026.05.12–05.14","澳门 INC 大会","INC Congress – Macao"],
    ["2026.08.06–08.07","义乌中国坚果大会","China Nut Conference – Yiwu"],
    ["2026.08.26–08.29","土耳其食品展","Türkiye Food Exhibition"],
    ["2026.09.13–09.15","深圳食品展","Shenzhen Food Exhibition"],
    ["2026.11.11–11.13","哈萨克斯坦食品展","Kazakhstan Food Exhibition"]
  ];
  function render(esc){
    return '<section class="timeline-module"><div class="timeline-arrows"><button type="button" data-event-step="-1" aria-label="'+
      label("Previous events","向左浏览活动")+'">←</button><button type="button" data-event-step="1" aria-label="'+
      label("Next events","向右浏览活动")+'">→</button></div><div class="story-timeline" tabindex="0" role="region" aria-label="'+
      label("Company events timeline","企业动态时间轴")+'"><div class="timeline-track"><ol>'+defaults.map(([date,cn,en])=>
      '<li><time class="eyebrow">'+esc(date)+'</time><h3>'+esc(label(en,cn))+'</h3></li>').join("")+'</ol></div></div></section>';
  }
  function activate(){
    const viewport=document.querySelector(".story-timeline");
    if(!viewport)return;
    const module=viewport.closest(".timeline-module"),track=viewport.querySelector(".timeline-track"),list=track.querySelector("ol");
    const copy=list.cloneNode(true);
    copy.setAttribute("aria-hidden","true");
    copy.inert=true;
    track.append(copy);
    const motion=matchMedia("(prefers-reduced-motion:reduce)");
    let visible=!('IntersectionObserver' in window);
    let frame=0,previous=0,remainder=0,manualUntil=0;
    const activePointers=new Set();
    const pause=()=>{manualUntil=performance.now()+4000;};
    const cycle=()=>copy.offsetLeft-list.offsetLeft;
    function stop(){
      cancelAnimationFrame(frame);
      frame=0;
      previous=0;
    }
    function tick(now){
      frame=0;
      if(!visible||document.hidden||motion.matches)return;
      if(previous&&now>=manualUntil&&activePointers.size===0){
        remainder+=Math.min(now-previous,50)*.026;
        const delta=Math.floor(remainder);
        if(delta){
          remainder-=delta;
          const span=cycle();
          if(span>0)viewport.scrollLeft=(viewport.scrollLeft+delta)%span;
        }
      }
      previous=now;
      frame=requestAnimationFrame(tick);
    }
    function refresh(){
      copy.hidden=motion.matches;
      if(!visible||document.hidden||motion.matches){
        if(motion.matches&&viewport.scrollLeft>=cycle())viewport.scrollLeft=0;
        stop();
      }else if(!frame)frame=requestAnimationFrame(tick);
    }
    if("IntersectionObserver" in window){
      const observer=new IntersectionObserver(([item])=>{visible=item.isIntersecting;refresh()});
      observer.observe(module);
    }
    document.addEventListener("visibilitychange",refresh);
    motion.addEventListener("change",refresh);
    module.querySelectorAll("[data-event-step]").forEach(button=>button.onclick=()=>{
      pause();
      const direction=Number(button.dataset.eventStep);
      const stride=list.children[1]?.offsetLeft-list.children[0].offsetLeft||viewport.clientWidth;
      const span=cycle();
      if(!motion.matches&&span){
        if(direction<0&&viewport.scrollLeft<1)viewport.scrollLeft+=span;
        else if(direction>0&&viewport.scrollLeft>=span)viewport.scrollLeft-=span;
      }
      viewport.scrollBy({left:direction*stride,behavior:motion.matches?"instant":"smooth"});
    });
    viewport.addEventListener("pointerdown",event=>{
      activePointers.add(event.pointerId);
      pause();
    });
    for(const type of ["pointerup","pointercancel"])window.addEventListener(type,event=>{
      if(activePointers.delete(event.pointerId))pause();
    });
    window.addEventListener("blur",()=>{
      if(activePointers.size){
        activePointers.clear();
        pause();
      }
    });
    module.addEventListener("keydown",pause);
    viewport.addEventListener("wheel",pause,{passive:true});
    refresh();
  }
  window.dnV7Events={render,activate};
})();
