(() => {
  "use strict";
  const manifest = new URL("managed-media/index.json", document.currentScript.src);
  const labels = {
    "zh-CN":["播放","暂停","开启声音","关闭声音","原始影片没有音轨"],
    en:["Play","Pause","Turn sound on","Mute","The source video has no audio track"],
    tr:["Oynat","Duraklat","Sesi aç","Sesi kapat","Kaynak videoda ses parçası yok"],
    ru:["Воспроизвести","Пауза","Включить звук","Выключить звук","В исходном видео нет звуковой дорожки"],
    "fa-IR":["پخش","مکث","روشن کردن صدا","بی‌صدا کردن","ویدیوی اصلی فاقد ترک صوتی است"],
    "de-DE":["Abspielen","Pausieren","Ton einschalten","Stummschalten","Das Originalvideo hat keine Tonspur"],
    "fr-FR":["Lire","Mettre en pause","Activer le son","Couper le son","La vidéo source ne comporte pas de piste audio"],
    "hi-IN":["चलाएँ","रोकें","आवाज़ चालू करें","आवाज़ बंद करें","मूल वीडियो में ऑडियो ट्रैक नहीं है"],
    "es-ES":["Reproducir","Pausar","Activar sonido","Silenciar","El vídeo original no tiene pista de audio"],
    "ja-JP":["再生","一時停止","音声をオン","消音","元の動画に音声トラックはありません"],
    "ko-KR":["재생","일시 정지","소리 켜기","음소거","원본 영상에 오디오 트랙이 없습니다"],
    "vi-VN":["Phát","Tạm dừng","Bật âm thanh","Tắt tiếng","Video nguồn không có rãnh âm thanh"],
    "zh-TW":["播放","暫停","開啟聲音","關閉聲音","原始影片沒有音軌"]
  };
  let publication;

  async function resolve(slot) {
    publication ||= fetch(manifest, {cache:"no-cache"}).then(response => {
      if (!response.ok) throw new Error("Media publication unavailable");
      return response.json();
    }).catch(error => {
      publication = undefined;
      throw error;
    });
    const {schema, slots, assets} = await publication;
    const item = schema === 1 && assets[slots[slot]];
    if (!item) return null;
    if (!/^[a-f0-9]{64}\/playback\.mp4$/.test(item.playback) ||
        !/^[a-f0-9]{64}\/poster\.webp$/.test(item.poster)) throw new Error("Invalid video publication");
    return {src:new URL(item.playback, manifest).href, poster:new URL(item.poster, manifest).href,
      hasAudio:item.hasAudio === true};
  }
  window.dnV7Media = {resolve, labels:() => labels[document.documentElement.lang]};
})();
