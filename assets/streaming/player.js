const labels = {
  "zh-CN": ["点播测试", "画质", "自动", "播放速度", "后退 10 秒", "前进 10 秒", "此设备无法播放串流影片。", "观看影片"],
  en: ["On-demand streaming test", "Quality", "Auto", "Playback speed", "Back 10 seconds", "Forward 10 seconds", "Streaming playback is unavailable on this device.", "Watch video"],
  tr: ["İsteğe bağlı yayın testi", "Görüntü kalitesi", "Otomatik", "Oynatma hızı", "10 saniye geri", "10 saniye ileri", "Bu cihazda yayın oynatılamıyor.", "Videoyu izle"],
  ru: ["Проверка потокового видео", "Качество", "Авто", "Скорость", "Назад на 10 секунд", "Вперёд на 10 секунд", "Потоковое видео недоступно на этом устройстве.", "Смотреть видео"],
  "fa-IR": ["آزمایش پخش برخط", "کیفیت", "خودکار", "سرعت پخش", "۱۰ ثانیه به عقب", "۱۰ ثانیه به جلو", "پخش برخط در این دستگاه در دسترس نیست.", "تماشای ویدیو"],
  "de-DE": ["Streaming-Test auf Abruf", "Qualität", "Automatisch", "Wiedergabegeschwindigkeit", "10 Sekunden zurück", "10 Sekunden vor", "Streaming ist auf diesem Gerät nicht verfügbar.", "Video ansehen"],
  "fr-FR": ["Test de diffusion à la demande", "Qualité", "Automatique", "Vitesse de lecture", "Reculer de 10 secondes", "Avancer de 10 secondes", "La diffusion est indisponible sur cet appareil.", "Voir la vidéo"],
  "hi-IN": ["माँग पर वीडियो स्ट्रीमिंग की जाँच", "गुणवत्ता", "स्वचालित", "चलाने की गति", "10 सेकंड पीछे", "10 सेकंड आगे", "इस उपकरण पर स्ट्रीमिंग उपलब्ध नहीं है।", "वीडियो देखें"],
  "es-ES": ["Prueba de vídeo bajo demanda", "Calidad", "Automática", "Velocidad de reproducción", "Retroceder 10 segundos", "Avanzar 10 segundos", "La reproducción en streaming no está disponible en este dispositivo.", "Ver vídeo"],
  "ja-JP": ["オンデマンド配信テスト", "画質", "自動", "再生速度", "10秒戻る", "10秒進む", "この端末では動画配信を再生できません。", "動画を見る"],
  "ko-KR": ["주문형 스트리밍 테스트", "화질", "자동", "재생 속도", "10초 뒤로", "10초 앞으로", "이 기기에서 스트리밍을 재생할 수 없습니다.", "동영상 보기"],
  "vi-VN": ["Thử nghiệm phát trực tuyến theo yêu cầu", "Chất lượng", "Tự động", "Tốc độ phát", "Lùi 10 giây", "Tiến 10 giây", "Thiết bị này không hỗ trợ phát trực tuyến.", "Xem video"],
  "zh-TW": ["隨選串流測試", "畫質", "自動", "播放速度", "倒轉 10 秒", "快轉 10 秒", "此裝置無法播放串流影片。", "觀看影片"]
};

const root = new URL("./", import.meta.url);
const locale = document.documentElement.lang;
const [heading, quality, auto, speed, back, forward, unavailable, watch] = labels[locale];
const library = new URL("hls.light.min.js", root);
const demo = {
  base: new URL("turkey-v1/", root),
  title: window.dnV7Language.translatePair("DaintyNuts 伊斯坦布尔食品展", "DaintyNuts at Istanbul Expo"),
  variants: [360, 540, 720]
};

function element(parent, tag, text) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  parent.append(node);
  return node;
}

function select(parent, label, options) {
  const wrap = element(parent, "label", label + " ");
  const field = element(wrap, "select");
  for (const [value, name] of options) field.add(new Option(name, value));
  return field;
}

async function mount(target, item) {
  element(target, "h3", heading);
  element(target, "p", item.title);
  const launch = element(target, "button", watch);
  launch.type = "button";
  launch.className = "button gold";
  launch.addEventListener("click", async () => {
    launch.disabled = true;
    const player = element(target, "video");
    player.controls = true;
    player.playsInline = true;
    player.preload = "metadata";
    player.setAttribute("aria-label", item.title);
    const toolbar = element(target, "div");
    toolbar.className = "stream-toolbar";
    const levels = select(toolbar, quality, [["auto", auto], ...item.variants.map(height => [height, height + "p"])]);
    const rates = select(toolbar, speed, [0.5, 1, 1.25, 1.5, 2].map(value => [value, value + "×"]));
    rates.value = "1";
    rates.addEventListener("change", () => { player.playbackRate = Number(rates.value); });
    for (const [offset, label] of [[-10, back], [10, forward]]) {
      const button = element(toolbar, "button", label);
      button.type = "button";
      button.addEventListener("click", () => {
        if (Number.isFinite(player.duration)) player.currentTime = Math.max(0, Math.min(player.duration, player.currentTime + offset));
      });
    }
    const status = element(target, "p");
    status.setAttribute("role", "status");
    const fail = () => { status.textContent = unavailable; };
    player.addEventListener("error", fail);
    function loadNative(value) {
      const position = player.currentTime;
      const resume = !player.paused;
      player.addEventListener("loadedmetadata", () => {
        player.currentTime = Math.min(position, player.duration);
        player.playbackRate = Number(rates.value);
        if (resume) player.play().catch(() => {});
      }, {once: true});
      player.src = new URL(value === "auto" ? "master.m3u8" : value + "p.m3u8", item.base);
    }
    if (player.canPlayType("application/vnd.apple.mpegurl")) {
      levels.addEventListener("change", () => loadNative(levels.value));
      loadNative("auto");
      launch.remove();
      return;
    }
    try {
      await new Promise((resolve, reject) => {
        const script = element(document.head, "script");
        script.onload = resolve;
        script.onerror = reject;
        script.src = library;
      });
      if (!window.Hls?.isSupported()) throw new Error("HLS unsupported");
      const hls = new window.Hls({capLevelToPlayerSize: true, maxBufferLength: 20});
      hls.on(window.Hls.Events.ERROR, (_, data) => { if (data.fatal) fail(); });
      hls.on(window.Hls.Events.MANIFEST_PARSED, () => {
        levels.replaceChildren(new Option(auto, "auto"));
        hls.levels.forEach((level, index) => levels.add(new Option(level.height + "p", index)));
      });
      levels.addEventListener("change", () => {
        hls.currentLevel = levels.value === "auto" ? -1 : Number(levels.value);
      });
      hls.loadSource(new URL("master.m3u8", item.base).href);
      hls.attachMedia(player);
      window.addEventListener("pagehide", event => { if (!event.persisted) hls.destroy(); });
      launch.remove();
    } catch {
      fail();
    }
  }, {once: true});
}

const target = document.querySelector("#streaming-test");
if (target) mount(target, demo);
const link = document.querySelector("#streaming-feature");
if (link) {
  const anchor = element(link, "a", watch + " · " + demo.title);
  anchor.className = "button";
  anchor.href = "?page=media&lang=" + encodeURIComponent(locale) + "#streaming-test";
}
