(() => {
  "use strict";
  const {translate:t, storageKey} = window.dnV7Language;
  const key = storageKey("dn_v7_home_copy_v1");
  const defaults = [
    {
      eyebrow: "品牌形象",
      title: "优质坚果，全球产区直供",
      subtitle: "Directly Sourcing Premium Nuts from Global Origins",
      body: "连接全球优质坚果与果干产区，融合国际贸易、专业加工与供应链管理，为全球食品产业客户提供专业的原料采购与商业合作服务。\n从产地到市场，从原料到产品，让每一份优质坚果实现更大价值。",
      buttons: ["探索全球产品", "联系我们"],
    },
    {
      eyebrow: "企业定位与使命",
      title: "共育全球绿色丰收",
      subtitle: "Cultivating Global Green Harvest Together",
      body: "DaintyNuts 以云南坚果生产基地为产业基础，连接坚果种植、加工与国际贸易。云南生产团队专注加工与品质管理，国际贸易团队连接全球产地与食品产业客户。\n自2021年起，持续深化与优质农场和产地伙伴的合作，共同探索具有长期价值的产业合作模式。",
      buttons: ["了解云南生产基地"],
    },
    {
      eyebrow: "核心产品",
      title: "源自全球产区的优质坚果与果干",
      body: "从美国加州、伊朗到中国云南，从澳大利亚、智利到越南，不同的地理环境、气候条件与农业生产体系，孕育出各具特色的坚果与果干产品。\n我们关注产品的产地、品种、规格、品质及商业应用，为不同类型的食品产业客户提供采购选择。",
      listTitle: "产品类别：",
      list: "开心果\n巴旦木\n核桃\n夏威夷果\n腰果\n果干",
      buttons: ["探索产品中心"],
    },
    {
      eyebrow: "全球产区直采版图",
      title: "连接产地，连接全球市场",
      subtitle: "Global Origin Sourcing",
      body: "以全球产地合作为基础，持续深化对不同产区、不同品种及不同产季的专业理解。\n通过国际产销合作，连接农业生产者、加工企业、食品品牌及商业采购客户，促进优质农产品在国际市场中的高效流通。",
      closing: "美国｜伊朗｜中国｜澳大利亚｜智利｜越南｜俄罗斯｜土耳其",
    },
    {
      eyebrow: "企业核心能力",
      title: "以产业专业能力创造长期合作价值",
      body: "我们的业务理念建立在产地采购、品质管理、专业加工、国际贸易与市场研究之间的协同基础上。",
      list: "全球产地直采\n专业生产加工\n食品品质管理\n国际贸易服务\n产品与包装研发\n产业市场研究",
      closing: "以客户的实际采购需求为起点，探索适合不同市场及商业应用的产品供应方案。",
      buttons: ["查看坚果加工流程"],
    },
    {
      eyebrow: "全球市场动态及研究报告",
      title: "洞察产业变化，理解全球市场",
      subtitle: "Global Market Intelligence",
      body: "全球坚果与果干产业受到农业产季、气候环境、国际贸易政策、消费趋势及物流条件等多重因素影响。\n我们持续关注主要产区的生产、供应、价格与国际贸易动态，通过产业资讯与专业研究，为商业客户提供更多了解市场的参考信息。",
      buttons: ["产业新闻", "市场分析", "数据报告"],
    },
    {
      eyebrow: "国际展会及企业动态",
      title: "在全球产业交流中建立长期连接",
      body: "通过参与国际食品展会、专业产业大会、产地参访及行业交流活动，持续深化与全球农场、加工企业、行业协会及商业合作伙伴之间的互动。\n从产品展示到专业交流，从市场观察到产销合作，我们重视每一次有价值的产业连接。",
      buttons: ["国际展会", "企业动态"],
    },
    {
      eyebrow: "商业合作与询盘",
      title: "携手探索新的商业机会",
      subtitle: "Let's Grow Together",
      body: "无论您正在寻找优质坚果原料、评估新的产地供应资源，还是探索国际贸易、食品加工及品牌产品合作，我们期待与您建立专业的商业交流。\n请告诉我们您的产品需求、采购规格及目标市场，共同探索适合的合作方案。",
      buttons: ["提交采购需求", "索取产品规格与报价"],
    },
  ];
  const labels = {eyebrow:"区块名称",title:"标题",subtitle:"英文副标题",body:"正文",listTitle:"列表标题",list:"列表",closing:"结尾文字"};
  function read() {
    return defaults.map(section=>Object.fromEntries(Object.entries(section).map(([field,value])=>
      [field, Array.isArray(value)?value.map(t):t(value)])));
  }
  window.dnV7HomeCopy = {read};
})();
