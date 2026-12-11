(() => {
  "use strict";
  const params = new URLSearchParams(location.search);
  const supported = ["en", "zh-CN", "tr", "ru", "fa-IR", "de-DE", "fr-FR", "hi-IN", "es-ES", "ja-JP", "ko-KR", "vi-VN", "zh-TW"];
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
  let catalog = {};
  let turkishCatalog = {};
  const missing = new Set();
  const turkishMissing = new Set();
  const untranslatedTurkish = "Bu içerik henüz Türkçeye çevrilmedi.";
  const turkishValues = new Set();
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
    turkishMissing.add(entry);
    return untranslatedTurkish;
  }
  const strictLocales = {
    ru: {
      file: "ru",
      unavailable: "Перевод этого материала пока недоступен.",
      disclosure: (title, open) => (open ? "Открыть раздел «" : "Закрыть раздел «") + title + "»",
      source: "Презентация компании ",
    },
    "fa-IR": {
      file: "fa",
      unavailable: "ترجمهٔ این مطلب هنوز آماده نیست.",
      disclosure: (title, open) => (open ? "باز کردن بخش «" : "بستن بخش «") + title + "»",
      source: "معرفی شرکت، صفحهٔ ",
    },
    "de-DE": {
      file: "de",
      unavailable: "Dieser Inhalt liegt noch nicht auf Deutsch vor.",
      disclosure: (title, open) => "„" + title + "“ " + (open ? "öffnen" : "schließen"),
      source: "Unternehmensbroschüre, Seite ",
    },
    "fr-FR": {
      file: "fr",
      unavailable: "Ce contenu n’est pas encore disponible en français.",
      disclosure: (title, open) => (open ? "Ouvrir « " : "Fermer « ") + title + " »",
      source: "Brochure de l’entreprise, page ",
    },
    "hi-IN": {
      file: "hi",
      unavailable: "यह सामग्री अभी हिन्दी में उपलब्ध नहीं है।",
      disclosure: (title, open) => "“" + title + "” " + (open ? "खोलें" : "बंद करें"),
      source: "कंपनी की विवरणिका, पृष्ठ ",
    },
    "es-ES": {
      file: "es",
      unavailable: "Este contenido aún no está disponible en español.",
      disclosure: (title, open) => (open ? "Abrir «" : "Cerrar «") + title + "»",
      source: "Folleto de la empresa, página ",
    },
    "ja-JP": {
      file: "ja",
      unavailable: "このコンテンツの日本語版は準備中です。",
      disclosure: (title, open) => "「" + title + "」を" + (open ? "開く" : "閉じる"),
      source: "会社案内、ページ ",
    },
    "ko-KR": {
      file: "ko",
      unavailable: "이 콘텐츠의 한국어 번역은 아직 제공되지 않습니다.",
      disclosure: (title, open) => "‘" + title + "’ " + (open ? "열기" : "닫기"),
      source: "회사 소개 자료, 페이지 ",
    },
    "vi-VN": {
      file: "vi",
      unavailable: "Nội dung này chưa có bản tiếng Việt.",
      disclosure: (title, open) => (open ? "Mở «" : "Đóng «") + title + "»",
      source: "Tài liệu giới thiệu doanh nghiệp, trang ",
    },
    "zh-TW": {
      file: "tw",
      unavailable: "此內容的繁體中文版尚未提供。",
      disclosure: (title, open) => (open ? "展開「" : "收合「") + title + "」",
      source: "企業簡介，第 ",
    },
  };
  const strictLocale = strictLocales[locale];
  let strictCatalog = {};
  const strictValues = new Set();
  function setStrictCatalog(catalog) {
    strictCatalog = catalog;
    for (const value of Object.values(catalog)) {
      strictValues.add(value);
      for (const line of value.split("\n")) strictValues.add(line.trim());
    }
  }
  const code = strictLocale?.file || (english ? "en" : turkish ? "tr" : null);
  const ready = code ? import("./v7-" + code + "-catalog.js?v=perf2-1")
    .then(({default: data}) => {
      if (!data || !Object.keys(data).length) throw new Error("Empty language catalog");
      if (english) catalog = data;
      else if (turkish) {
        turkishCatalog = data;
        for (const value of Object.values(data)) turkishValues.add(value);
      } else setStrictCatalog(data);
      return true;
    })
    .catch(() => {
      if (!english) {
        const fallback = new URL(location.href);
        fallback.searchParams.set("lang", "en");
        fallback.searchParams.set("translation", "unavailable");
        location.replace(fallback);
      } else {
        document.body.replaceChildren(Object.assign(document.createElement("p"), {
          textContent: "The language could not be loaded. Please reload the page to try again."
        }));
        delete document.documentElement.dataset.localeLoading;
      }
      return false;
    }) : Promise.resolve(true);
  const strictMissing = new Set();
  function translateStrict(value){
    if(typeof value!=="string"||!value.trim())return value;
    const key=value.trim();
    if(Object.hasOwn(strictCatalog,key))return value.replace(key,()=>strictCatalog[key]);
    if(key===strictLocale.unavailable||strictValues.has(key)||sharedNames.has(key)||!/\p{L}/u.test(key))return value;
    let result;
    const disclosure=key.match(/^(展开|收起)(.+)$/);
    const source=key.match(/^企业简报 (P\d+)$/);
    if(key.includes("\n"))result=key.split("\n").map(translateStrict).join("\n");
    else if(key.endsWith(" →"))result=translateStrict(key.slice(0,-2))+" →";
    else if(disclosure){
      const title=translateStrict(disclosure[2]);
      const open=disclosure[1]==="展开";
      result = strictLocale.disclosure(title, open);
    }
    else if(source)result = strictLocale.source + source[1];
    else {
      strictMissing.add(key);
      return strictLocale.unavailable;
    }
    strictValues.add(result);
    return value.replace(key,()=>result);
  }
  function translatePair(chinese,englishText){
    return translate(english||turkish?englishText:chinese);
  }
  function translate(value){
    return strictLocale?translateStrict(value):turkish?translateTurkish(value):english?translateEnglish(value):value;
  }
  function languageURL(target) {
    const url = new URL(location.href);
    url.searchParams.set("lang", target);
    url.searchParams.delete("translation");
    return url.pathname + url.search + url.hash;
  }
  function localize(node) {
    if (node.nodeType === Node.TEXT_NODE) {
      if (!node.parentElement?.closest("script, style, textarea, .language-chooser, [data-localized-streaming]")) {
        const value = translate(node.data);
        if (value !== node.data) node.data = value;
      }
      return;
    }
    if (node.nodeType !== Node.ELEMENT_NODE) return;
    if (node.closest("script, style, .language-chooser, [data-localized-streaming]")) return;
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
  function addLanguageMetadata() {
    const address = new URL(location.pathname, location.origin);
    for (const key of ["page", "id"]) {
      if (params.has(key)) address.searchParams.set(key, params.get(key));
    }
    const tags = document.createDocumentFragment();
    function metadata(rel, url, hreflang) {
      const link = document.createElement("link");
      link.rel = rel;
      link.href = url.href;
      if (hreflang) link.hreflang = hreflang;
      tags.append(link);
    }
    address.searchParams.set("lang", locale);
    metadata("canonical", address);
    for (const target of supported) {
      address.searchParams.set("lang", target);
      metadata("alternate", address, target);
    }
    address.searchParams.set("lang", "en");
    metadata("alternate", address, "x-default");
    document.head.append(tags);
  }
  function mount() {
    addLanguageMetadata();
    const switcher = document.querySelector(".language-switch");
    const chooser=document.createElement("details");
    const summary=document.createElement("summary");
    const names={
      "zh-CN":"简体中文","zh-TW":"繁體中文",en:"English",
      "fa-IR":"فارسی",tr:"Türkçe","ko-KR":"한국어",
      "fr-FR":"Français","de-DE":"Deutsch",ru:"Русский","es-ES":"Español",
      "vi-VN":"Tiếng Việt","hi-IN":"हिन्दी","ja-JP":"日本語"
    };
    summary.textContent={en:"EN","zh-CN":"CN",tr:"TR",ru:"RU","fa-IR":"فا","de-DE":"DE","fr-FR":"FR","hi-IN":"हि","es-ES":"ES","ja-JP":"JA","ko-KR":"KO","vi-VN":"VI","zh-TW":"繁"}[locale]+" ▾";
    summary.setAttribute("aria-label",{en:"Choose language","zh-CN":"选择语言",tr:"Dil seçin",ru:"Выбрать язык","fa-IR":"انتخاب زبان","de-DE":"Sprache auswählen","fr-FR":"Choisir la langue","hi-IN":"भाषा चुनें","es-ES":"Elegir idioma","ja-JP":"言語を選択","ko-KR":"언어 선택","vi-VN":"Chọn ngôn ngữ","zh-TW":"選擇語言"}[locale]);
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
  window.dnV7Language = { locale, english, turkish, russian, persian, german, french, hindi, translate, translatePair, missing, turkishMissing, russianMissing:strictMissing, persianMissing:strictMissing, germanMissing:strictMissing, frenchMissing:strictMissing, hindiMissing:strictMissing, spanishMissing:strictMissing, strictMissing, ready, mount, languageURL, storageKey: key => locale === "zh-CN" ? key : key + "_" + locale };
})();
