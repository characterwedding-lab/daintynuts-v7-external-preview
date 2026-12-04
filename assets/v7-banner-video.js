(() => {
  "use strict";
  const key = "dn_v7_banner_video_v1";
  const {english} = window.dnV7Language;
  const label = (en, cn) => english ? en : cn;
  const defaults = {source:"assets/video/turkey-brand.mp4", enabled:true};
  function sourceURL(value) {
    if (!value?.trim()) return "";
    try {
      const url = new URL(value, location.href);
      return url.origin === location.origin || url.protocol === "https:" ? url.href : "";
    } catch { return ""; }
  }
  window.dnV7BannerVideo = {read:()=>({...defaults}),sourceURL};
})();
