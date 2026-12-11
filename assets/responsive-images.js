(() => {
  "use strict";

  const manifest = window.dnV7ImageManifest || {};
  const profiles = {
    gallery: "auto, (max-width: 540px) 46vw, min(42vw, 448px)",
    editorial: "auto, (max-width: 640px) 92vw, min(46vw, 416px)",
    editorialSingle: "auto, min(92vw, 576px)",
    brochure: "auto, min(92vw, 960px)",
    factory: "auto, min(30vw, 420px)",
    feature: "auto, min(92vw, 928px)",
    team: "auto, min(92vw, 320px)",
    panel: "(max-width: 700px) 93vw, clamp(455px, 45.5vw, 663px)",
    backdrop: "min(94vw, 1280px)",
    logo: "(max-width: 540px) 130px, clamp(124px, 14vw, 160px)"
  };
  const escape = string => String(string).replace(/[&"<>]/g, character =>
    ({ "&": "&amp;", '"': "&quot;", "<": "&lt;", ">": "&gt;" })[character]);
  const get = path => Object.hasOwn(manifest, path) ? manifest[path] : null;

  function select(path, targetWidth) {
    const image = get(path);
    if (!image) return path;
    const [, , variants] = image;
    return (variants.find(([, width]) => width >= targetWidth) || variants.at(-1))[0];
  }

  function attributes(path, profile) {
    const image = get(path);
    if (!image) return 'src="' + escape(path) + '"';
    const [width, height, variants] = image;
    const sourceSet = variants.map(([url, variantWidth]) =>
      encodeURI(url).replaceAll(",", "%2C") + " " + variantWidth + "w").join(", ");
    const size = profiles[profile] || profiles.brochure;

    // The desktop cropped tile is predominantly constrained by height.
    // Landcape source files need additional width to preserve cover sharpness.
    const ratio = Math.max(1, width / height);
    const sizes = profile === "panel" && ratio > 1
      ? "(max-width: 700px) 93vw, clamp(" + Math.ceil(455 * ratio) + "px, " +
        (45.5 * ratio).toFixed(1) + "vw, " + Math.ceil(663 * ratio) + "px)"
      : size;

    return 'src="' + escape(select(path, 640)) + '" srcset="' + escape(sourceSet) +
      '" sizes="' + escape(sizes) + '"';
  }

  function dimensions(path) {
    return get(path)?.slice(0, 2);
  }

  window.dnV7Images = {attributes, dimensions, select};
})();
