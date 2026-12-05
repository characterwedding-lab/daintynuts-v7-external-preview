(() => {
  "use strict";
  const {english}=window.dnV7Language;
  const copy=[
    ["green-pistachios","绿开心果仁","Green Peeled Pistachio Kernels","绿色果仁适用于巧克力、烘焙、甜点及坚果酱。","Green kernels for chocolate, baking, desserts and nut pastes.","pistachios"],
    ["pistachios","带壳开心果","In-Shell Pistachios","带壳产品可用于休闲坚果及坚果混合产品。","In-shell pistachios for snacks and nut mixes.","pistachios"],
    ["chilean-walnuts","智利核桃","Chilean Walnuts","南半球产季为核桃采购提供不同季节的选择。","A Southern Hemisphere sourcing option for a different walnut harvest season.","walnuts"],
    ["yunnan-walnuts","云南核桃","Yunnan Walnuts","来自云南山地产区，可用于休闲食品和食品加工。","Walnuts from the Yunnan highlands for snacks and food manufacturing.","walnuts"],
    ["cashews","腰果","Cashews","口感柔和，适用于休闲食品、烘焙及植物基食品。","Mild cashews for snacks, baking and plant-based foods.","cashews"],
    ["red-walnuts","红衣核桃","Red Walnuts","红色种皮适用于特色坚果及创新食品应用。","A distinctive red skin for specialty nut products and food innovation.","walnuts"],
    ["macadamia","夏威夷果","Macadamia Nuts","口感柔和，可用于休闲食品、巧克力及烘焙。","Mild macadamias for snacks, chocolate and baking.","macadamia"]
  ];
  function render(esc){
    const label=english?"Product details":"查看产品详情";
    const heading=english?"Core product selection":"核心产品精选";
    return '<div class="product-panels" role="group" aria-label="'+heading+'">'+copy.map(([id,cn,en,cnIntro,enIntro,anchor])=>{
      const name=english?en:cn, intro=english?enIntro:cnIntro;
      const image='assets/product-panels/'+id;
      return '<article class="product-panel product-panel--'+id+'"><img class="product-panel-image" src="'+image+
        '-small.webp" alt="" loading="lazy" decoding="async" data-full="'+image+'.webp">'+
        '<button class="product-panel-toggle" type="button" aria-expanded="false" aria-controls="product-'+id+'">'+esc(name)+'</button>'+
        '<div class="product-panel-content" id="product-'+id+'" inert><p>'+esc(intro)+'</p><a href="?page=products#'+anchor+'">'+label+' →</a></div></article>';
    }).join("")+'</div>';
  }
  function activate(root){
    const panels=[...root.querySelectorAll(".product-panel")];
    let active=null;
    const fine=matchMedia("(hover:hover) and (pointer:fine)");
    function select(panel){
      if(panel===active)return;
      active=panel;
      root.classList.toggle("has-active",Boolean(panel));
      panels.forEach(item=>{
        const selected=item===panel;
        item.classList.toggle("is-active",selected);
        item.querySelector("button").setAttribute("aria-expanded",selected);
        item.querySelector(".product-panel-content").inert=!selected;
        if(selected){
          const image=item.querySelector("img");
          if(image.dataset.full){image.src=image.dataset.full;delete image.dataset.full;}
        }
      });
      root.dispatchEvent(new Event("product-panel-change",{bubbles:true}));
    }
    panels.forEach(panel=>{
      // A slide change can move a panel under a stationary pointer.
      panel.addEventListener("pointermove",event=>{
        if(fine.matches&&event.pointerType==="mouse")select(panel);
      });
      panel.querySelector("button").addEventListener("click",event=>{
        if(fine.matches&&event.detail>0&&event.pointerType==="mouse")select(panel);
        else select(active===panel?null:panel);
      });
    });
    root.addEventListener("pointerleave",event=>{
      if(fine.matches&&event.pointerType==="mouse"&&!active?.querySelector(".product-panel-content").contains(document.activeElement))select(null);
    });
    root.addEventListener("focusout",()=>queueMicrotask(()=>{
      if(!root.contains(document.activeElement))select(null);
    }));
    root.addEventListener("keydown",event=>{
      if(event.key==="Escape"&&active){
        active.querySelector("button").focus();
        select(null);
      }
    });
  }
  window.dnV7ProductPanels={render,activate};
})();
