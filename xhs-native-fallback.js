(() => {
  'use strict';

  // 小红书网页版在 Chrome 中使用 MediaStreamTrackGenerator + WebCodecs 将画面塞进静音 video.srcObject，
  // 同时把音频拆给独立的 AudioContext (256 帧低延迟)，导致 AirPlay 延迟无法同步到画面。
  // 在页面脚本运行前屏蔽 MediaStreamTrackGenerator，迫使播放器回退到标准原生 <video>/MSE 管线，
  // 从而走回 Chrome 原生音画时钟（零额外 GPU、零显存帧缓冲、无画质损失）。
  try {
    Object.defineProperty(window, 'MediaStreamTrackGenerator', {
      value: undefined,
      writable: false,
      configurable: true,
    });
  } catch (_err) {}
})();
