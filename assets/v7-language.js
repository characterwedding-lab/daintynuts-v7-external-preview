(() => {
  "use strict";
  const params = new URLSearchParams(location.search);
  const supported = ["en", "zh-CN"];
  let remembered;
  try { remembered = localStorage.getItem("dn_v7_language"); } catch {}
  const locale = [params.get("lang"), remembered, "en"].find(value => supported.includes(value));
  const english = locale === "en";
  const containsHan = /\p{Script=Han}/u;
  const catalog = window.dnV7English;
  const missing = new Set();
  document.documentElement.lang = locale;
  if (params.has("lang")) {
    try { localStorage.setItem("dn_v7_language", locale); } catch {}
  }
  function translate(value) {
    if (!english || typeof value !== "string" || !containsHan.test(value)) return value;
    const normalized = value.trim();
    if (Object.hasOwn(catalog, normalized)) return value.replace(normalized, () => catalog[normalized]);
    if (normalized.includes("\n")) return value.split("\n").map(translate).join("\n");
    if (normalized.endsWith(" →")) return translate(normalized.slice(0, -2)) + " →";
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
  function languageURL(target) {
    const url = new URL(location.href);
    url.searchParams.set("lang", target);
    return url.pathname + url.search + url.hash;
  }
  function localize(node) {
    if (node.nodeType === Node.TEXT_NODE) {
      if (!node.parentElement?.closest("script, style, textarea")) {
        const value = translate(node.data);
        if (value !== node.data) node.data = value;
      }
      return;
    }
    if (node.nodeType !== Node.ELEMENT_NODE) return;
    if (node.matches("script, style")) return;
    for (const name of ["aria-label", "alt", "placeholder", "title"]) {
      const old = node.getAttribute(name);
      const value = translate(old);
      if (old !== value) node.setAttribute(name, value);
    }
    for (const child of node.childNodes) localize(child);
  }
  function mount() {
    const switcher = document.querySelector(".language-switch");
    for (const [target, name] of [["en", "EN"], ["zh-CN", "CN"]]) {
      const link = document.createElement("a");
      link.textContent = name;
      link.href = languageURL(target);
      link.addEventListener("click", () => { link.href = languageURL(target); });
      link.hreflang = target;
      link.setAttribute("aria-label", english ? (target === "en" ? "English" : "Simplified Chinese") : (target === "en" ? "英文" : "简体中文"));
      if (target === locale) link.setAttribute("aria-current", "true");
      switcher.append(link);
    }
    if (!english) return;
    localize(document.body);
    new MutationObserver(records => {
      for (const record of records) {
        if (record.type === "childList") for (const node of record.addedNodes) localize(node);
        else localize(record.target);
      }
    }).observe(document.body, {subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:["aria-label","alt","placeholder","title"]});
  }
  window.dnV7Language = { locale, english, translate, missing, mount, languageURL, storageKey: key => english ? key + "_en" : key };
})();
