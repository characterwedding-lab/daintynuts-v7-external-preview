(() => {
  "use strict";
  const params = new URLSearchParams(location.search);
  const supported = ["en", "zh-CN", "tr", "ru", "fa-IR", "de-DE", "fr-FR", "hi-IN"];
  let remembered;
  try { remembered = localStorage.getItem("dn_v7_language"); } catch {}
  const locale = [params.get("lang"), remembered, "en"].find(value => supported.includes(value));
  const english = locale === "en";
  const turkish = locale === "tr";
  const russian = locale === "ru";
  const persian = locale === "fa-IR";
  const german = locale === "de-DE";
  const french = locale === "fr-FR";
  const hindi = locale === "hi-IN";
  const containsHan = /\p{Script=Han}/u;
  const catalog = window.dnV7English;
  const turkishCatalog = window.dnV7Turkish ?? {};
  const missing = new Set();
  const turkishMissing = new Set();
  const untranslatedTurkish = "Bu içerik henüz Türkçeye çevrilmedi.";
  const turkishValues = new Set(Object.values(turkishCatalog));
  function rememberTurkish(original,value){
    turkishValues.add(value.trim());
    return original.replace(original.trim(),()=>value);
  }
  const sharedNames = new Set(["DaintyNuts","DAINTYNUTS","Fiona Zhong","Hugo Yeh","HACCP","ISO 22000","INC","Gulfood","SIAL","WeChat","WhatsApp"]);
  document.documentElement.lang = locale;
  document.documentElement.dir = persian ? "rtl" : "ltr";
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
    if(entry===untranslatedTurkish||turkishValues.has(entry)||sharedNames.has(entry)||!/[\p{L}]/u.test(entry))return value;
    if(entry.includes("\n"))return rememberTurkish(value,entry.split("\n").map(translateTurkish).join("\n"));
    if(entry.endsWith(" →"))return rememberTurkish(value,translateTurkish(entry.slice(0,-2))+" →");
    const disclosure=entry.match(/^(展开|收起)(.+)$/);
    if(disclosure)return rememberTurkish(value,translateTurkish(disclosure[2])+(disclosure[1]==="展开"?" bölümünü aç":" bölümünü kapat"));
    const source=entry.match(/^企业简报 (P\d+)$/);
    if(source)return rememberTurkish(value,"Şirket sunumu "+source[1]);
    const en=catalog[entry];
    if(en&&Object.hasOwn(turkishCatalog,en))return value.replace(entry,()=>turkishCatalog[en]);
    turkishMissing.add(entry);
    return untranslatedTurkish;
  }
  const strictCatalog=(hindi?window.dnV7Hindi:french?window.dnV7French:german?window.dnV7German:persian?window.dnV7Persian:window.dnV7Russian)??{};
  const strictValues=new Set(Object.values(strictCatalog).flatMap(value=>[value,...value.split("\n").map(line=>line.trim())]));
  const strictMissing=new Set();
  const untranslatedStrict=hindi?"यह सामग्री अभी हिन्दी में उपलब्ध नहीं है।":french?"Ce contenu n’est pas encore disponible en français.":german?"Dieser Inhalt liegt noch nicht auf Deutsch vor.":persian?"ترجمهٔ این مطلب هنوز آماده نیست.":"Перевод этого материала пока недоступен.";
  function translateStrict(value){
    if(typeof value!=="string"||!value.trim())return value;
    const key=value.trim();
    if(Object.hasOwn(strictCatalog,key))return value.replace(key,()=>strictCatalog[key]);
    if(key===untranslatedStrict||strictValues.has(key)||sharedNames.has(key)||!/\p{L}/u.test(key))return value;
    let result;
    const disclosure=key.match(/^(展开|收起)(.+)$/);
    const source=key.match(/^企业简报 (P\d+)$/);
    if(key.includes("\n"))result=key.split("\n").map(translateStrict).join("\n");
    else if(key.endsWith(" →"))result=translateStrict(key.slice(0,-2))+" →";
    else if(disclosure){
      const title=translateStrict(disclosure[2]);
      const open=disclosure[1]==="展开";
      result=hindi?"“"+title+"” "+(open?"खोलें":"बंद करें"):french?(open?"Ouvrir « ":"Fermer « ")+title+" »":german?"„"+title+"“ "+(open?"öffnen":"schließen"):persian?(open?"باز کردن بخش «":"بستن بخش «")+title+"»":(open?"Открыть раздел «":"Закрыть раздел «")+title+"»";
    }
    else if(source)result=(hindi?"कंपनी की विवरणिका, पृष्ठ ":french?"Brochure de l’entreprise, page ":german?"Unternehmensbroschüre, Seite ":persian?"معرفی شرکت، صفحهٔ ":"Презентация компании ")+source[1];
    else {
      strictMissing.add(key);
      return untranslatedStrict;
    }
    strictValues.add(result);
    return value.replace(key,()=>result);
  }
  function translatePair(chinese,englishText){
    return translate(english||turkish?englishText:chinese);
  }
  function translate(value){
    return russian||persian||german||french||hindi?translateStrict(value):turkish?translateTurkish(value):english?translateEnglish(value):value;
  }
  function languageURL(target) {
    const url = new URL(location.href);
    url.searchParams.set("lang", target);
    return url.pathname + url.search + url.hash;
  }
  function localize(node) {
    if (node.nodeType === Node.TEXT_NODE) {
      if (!node.parentElement?.closest("script, style, textarea, .language-chooser")) {
        const value = translate(node.data);
        if (value !== node.data) node.data = value;
      }
      return;
    }
    if (node.nodeType !== Node.ELEMENT_NODE) return;
    if (node.matches("script, style, .language-chooser")) return;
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
    const names={"zh-CN":"简体中文",en:"English",tr:"Türkçe",ru:"Русский","fa-IR":"فارسی","de-DE":"Deutsch","fr-FR":"Français","hi-IN":"हिन्दी"};
    summary.textContent={en:"EN","zh-CN":"CN",tr:"TR",ru:"RU","fa-IR":"فا","de-DE":"DE","fr-FR":"FR","hi-IN":"हि"}[locale]+" ▾";
    summary.setAttribute("aria-label",{en:"Choose language","zh-CN":"选择语言",tr:"Dil seçin",ru:"Выбрать язык","fa-IR":"انتخاب زبان","de-DE":"Sprache auswählen","fr-FR":"Choisir la langue","hi-IN":"भाषा चुनें"}[locale]);
    summary.lang=locale;
    chooser.append(summary);
    chooser.className="language-chooser";
    const options=document.createElement("div");
    options.className="language-options";
    for(const [target,name] of Object.entries(names)){
      const link=document.createElement("a");
      link.textContent=name;
      link.lang=target;
      link.dir=target==="fa-IR"?"rtl":"ltr";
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
  window.dnV7Language = { locale, english, turkish, russian, persian, german, french, hindi, translate, translatePair, missing, turkishMissing, russianMissing:strictMissing, persianMissing:strictMissing, germanMissing:strictMissing, frenchMissing:strictMissing, hindiMissing:strictMissing, mount, languageURL, storageKey: key => locale === "zh-CN" ? key : key + "_" + locale };
})();
