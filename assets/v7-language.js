(() => {
  "use strict";
  const params = new URLSearchParams(location.search);
  const supported = ["en", "zh-CN", "tr"];
  let remembered;
  try { remembered = localStorage.getItem("dn_v7_language"); } catch {}
  const locale = [params.get("lang"), remembered, "en"].find(value => supported.includes(value));
  const english = locale === "en";
  const turkish = locale === "tr";
  const containsHan = /\p{Script=Han}/u;
  const catalog = window.dnV7English;
  const turkishCatalog = window.dnV7Turkish ?? {};
  const missing = new Set();
  const turkishMissing = new Set();
  document.documentElement.lang = locale;
  if (params.has("lang")) {
    try { localStorage.setItem("dn_v7_language", locale); } catch {}
  }
  function translateEnglish(value) {
    if (typeof value !== "string" || !containsHan.test(value)) return value;
    const normalized = value.trim();
    if (Object.hasOwn(catalog, normalized)) return value.replace(normalized, () => catalog[normalized]);
    if (normalized.includes("\n")) return value.split("\n").map(translateEnglish).join("\n");
    if (normalized.endsWith(" →")) return translateEnglish(normalized.slice(0, -2)) + " →";
    const source = normalized.match(/^企业简报 (P\d+)$/);
    if (source) return "Company brochure " + source[1];
    const disclosure = normalized.match(/^(展开|收起)(.+)$/);
    if (disclosure && catalog[disclosure[2]]) return (disclosure[1] === "展开" ? "Open " : "Close ") + catalog[disclosure[2]];
    const label = normalized.match(/^(.+?) (\d+)$/);
    if (label && catalog[label[1]]) return catalog[label[1]] + " " + label[2];
    const save = normalized.match(/^保存(.+)$/);
    if (save && !containsHan.test(save[1])) return "Save " + save[1];
    const status = normalized.match(/^(.+)已保存。$/);
    if (status && !containsHan.test(status[1])) return status[1] + " saved.";
    missing.add(normalized);
    return "Translation unavailable";
  }
  function translateTurkish(value) {
    if(typeof value!=="string"||!value.trim())return value;
    const entry=value.trim();
    if(Object.hasOwn(turkishCatalog,entry))return value.replace(entry,()=>turkishCatalog[entry]);
    if(containsHan.test(entry)){
      const en=translateEnglish(entry);
      if(en!=="Translation unavailable")return translateTurkish(en);
    }
    if(entry.includes("\n"))return value.split("\n").map(translateTurkish).join("\n");
    if(entry.endsWith(" →"))return translateTurkish(entry.slice(0,-2))+" →";
    if(/[A-Za-z]|\p{Script=Han}/u.test(entry))turkishMissing.add(entry);
    return containsHan.test(entry)?"Çeviri hazırlanıyor":value;
  }
  function translate(value){
    return turkish?translateTurkish(value):english?translateEnglish(value):value;
  }
  function languageURL(target) {
    const url = new URL(location.href);
    url.searchParams.set("lang", target);
    return url.pathname + url.search + url.hash;
  }
  function localize(node) {
    if (node.nodeType === Node.TEXT_NODE) {
      if (!node.parentElement?.closest("script, style, textarea, .language-options")) {
        const value = translate(node.data);
        if (value !== node.data) node.data = value;
      }
      return;
    }
    if (node.nodeType !== Node.ELEMENT_NODE) return;
    if (node.matches("script, style, .language-options")) return;
    const href=node.matches("a")&&node.getAttribute("href");
    if(href&&href.startsWith("?page=")){
      const url=new URL(href,location.href);
      if(!url.searchParams.has("lang")){
        url.searchParams.set("lang",locale);
        node.setAttribute("href",url.search+url.hash);
      }
    }
    for (const name of ["aria-label", "alt", "placeholder", "title"]) {
      const old = node.getAttribute(name);
      const value = translate(old);
      if (old !== value) node.setAttribute(name, value);
    }
    for (const child of node.childNodes) localize(child);
  }
  function mount() {
    const switcher = document.querySelector(".language-switch");
    const chooser=document.createElement("details");
    const summary=document.createElement("summary");
    const names={"zh-CN":"简体中文",en:"English",tr:"Türkçe"};
    summary.textContent={en:"EN","zh-CN":"CN",tr:"TR"}[locale]+" ▾";
    summary.setAttribute("aria-label",{en:"Choose language","zh-CN":"选择语言",tr:"Dil seçin"}[locale]);
    chooser.append(summary);
    chooser.className="language-chooser";
    const options=document.createElement("div");
    options.className="language-options";
    for(const [target,name] of Object.entries(names)){
      const link=document.createElement("a");
      link.textContent=name;
      link.lang=target;
      link.hreflang=target;
      link.href=languageURL(target);
      link.addEventListener("click",()=>{link.href=languageURL(target);});
      if(target===locale)link.setAttribute("aria-current","true");
      options.append(link);
    }
    chooser.append(options);
    switcher.append(chooser);
    document.addEventListener("click",event=>{
      if(!chooser.contains(event.target))chooser.open=false;
    });
    chooser.addEventListener("keydown",event=>{
      if(event.key==="Escape"&&chooser.open){
        event.stopPropagation();
        chooser.open=false;
        summary.focus();
      }
    });
    localize(document.body);
    new MutationObserver(records => {
      for (const record of records) {
        if (record.type === "childList") for (const node of record.addedNodes) localize(node);
        else localize(record.target);
      }
    }).observe(document.body, {subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:["aria-label","alt","placeholder","title"]});
  }
  window.dnV7Language = { locale, english, turkish, translate, missing, turkishMissing, mount, languageURL, storageKey: key => locale === "zh-CN" ? key : key + "_" + locale };
})();
