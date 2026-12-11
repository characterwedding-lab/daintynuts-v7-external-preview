(() => {
  "use strict";
  const {translate:t, storageKey} = window.dnV7Language;
  const key = storageKey("dn_v7_core_team_v1");
  const team = [
    {
      name: "Fiona Zhong",
      role: "GM｜总经理",
      education: "USA Saint Louis University · MBA",
      experience: "阿里巴巴国际站",
      specialties: "International Trade｜国际贸易\nSupply Chain Finance｜供应链金融\nIndustry Research｜行业研究",
      photo: "assets/team/钟楠楠.webp",
    },
    {
      name: "Hugo Yeh",
      role: "SVP｜高级副总裁",
      education: "Taiwan National Central University",
      experience: "国际传媒集团总经理（中国台湾）",
      specialties: "AI Agent｜人工智能\nBrand Communication｜品牌传播\nMarketing Operations｜市场营销\nMedia Operations｜内容运营",
      photo: "assets/team/WechatIMG5291.webp",
    },
  ];
  function render(esc,title="核心团队",intro="") {
    const localized = team.map(person => Object.fromEntries(Object.entries(person).map(([field,value]) => [field,field === "photo" ? value : t(value)])));
    return '<section class="block" id="team" data-source-page="P12"><div class="wrap"><h2>'+esc(title)+'</h2>'+intro+'<div class="grid v7-team-grid">'+localized.map(person =>
      '<article class="card"><img class="v7-team-photo" '+window.dnV7Images.attributes(person.photo,"team")+' loading="lazy" decoding="async" alt="'+esc(person.name)+'" width="800" height="800"><h3>'+esc(person.name)+'</h3><p class="source">'+esc(person.role)+'</p><p>'+esc(person.education)+'</p><p>曾服务于<br>'+esc(person.experience)+'</p><h4>专业领域</h4><ul>'+person.specialties.split("\n").map(line => '<li>'+esc(line)+'</li>').join("")+'</ul></article>'
    ).join("")+'</div></div></section>';
  }
  window.dnV7Team = {render};
})();
