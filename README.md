# XHS_AirplayDelay（小红书 AirPlay 音画同步 / 声音延迟修复）

一个极简、零开销的 Chrome 扩展程序（Manifest V3），专门解决 **macOS + Chrome + AirPlay 音箱** 浏览小红书网页版视频时**声音延迟、声音慢几秒、音画不同步**的问题。

> Fix **Xiaohongshu** (RED / XHS) video audio delay and lip-sync issues over **AirPlay** in **Chrome** on **macOS** with zero extra GPU overhead.

---

## 问题原因

在 Chrome 下播放小红书网页版视频时，小红书会启用 Chromium 专属的 `MediaStreamTrackGenerator` 分轨自定义播放器：

- 视频画面通过 `video.srcObject` 单独输出，且 `<video>` 本身处于静音状态（`muted: true`、`audioTags: 0`）。
- 音频则绕开 `<video>` 原生管线，单独走低延迟 `AudioContext` 通道（`256` 帧小缓冲，而 B 站等正常站点走标准 `1024` 帧同轨管线）。

音画时钟脱节后，Chrome 无法把 AirPlay 音频端通过 macOS CoreAudio 上报的无线缓冲延迟补偿到画面上，导致声音滞后数秒。

---

## 实现原理

在小红书页面脚本初始化前（`document_start` + `MAIN` world），仅执行一次：

```js
Object.defineProperty(window, 'MediaStreamTrackGenerator', {
  value: undefined,
  writable: false,
  configurable: true,
});
```

迫使小红书播放器自动回退到标准的 Chrome 原生 `<video>` / MSE 同轨播放管线，由浏览器内核根据当前音频输出设备实时上报的延迟自动对齐音画时钟。

---

## 核心功能与优点

### 1. 真正的底层原生同步（零手动调延迟）
- **无需手动填写毫秒数**：不依赖固定延迟参数，也不用反复凭耳朵微调。
- **动态自适应网络抖动**：由 Chrome 内核直接读取 AirPlay / CoreAudio 实时上报的延迟值，自动完成音画对齐。
- **有线/无线无缝切换**：当你在 AirPlay 音箱与 USB / AUX 有线输出之间切换时，Chrome 会自动跟着调整（有线接近 0 ms），插件可以一直常开，无需手动开关。

### 2. 零额外 GPU / CPU 占用，无画质与流畅度损失
- **不抓帧、不囤显存**：与市面上通过延迟画面帧对齐声音的插件（往往导致 GPU 占用翻倍、高分辨率掉帧）完全不同。
- **执行一次即退出**：仅在打开或刷新小红书页面的一瞬间执行一次属性定义（耗时不到 0.1 ms），无后台常驻进程、无定时器、无事件监听、无画面渲染开销。
- **原生清晰度与帧率**：视频直接走 Chrome 原生硬解管线，保留原画质与高帧率。

### 3. 零前置缓冲等待
- 打开视频、切换下一条视频或拖动进度条时，**立即同步播放**，不需要像帧缓冲方案那样等待开头几秒攒帧。
- 短于几秒的短视频同样可以正常同步。

### 4. 作用域精准隔离，不影响其他网站
- 仅匹配小红书域名（`xiaohongshu.com` 及其子域名）。
- **B 站、YouTube 等任何其他网站完全不会被注入、不受任何影响**。

### 5. 极致精简、隐私安全
- **零权限申请**：`manifest.json` 不申请 `storage`、`tabs`、`cookies` 等额外敏感权限。
- **零联网、零数据收集**：代码纯本地执行，不发送任何请求、不读取账号信息。
- **代码透明**：核心逻辑 `xhs-native-fallback.js` 仅 673 字节，一眼即可审计全部行为。

### 6. 配套标准图标与规范结构
- 内置透明背景、紧凑排版的 `16×16`、`32×32`、`48×48`、`128×128` 四个标准尺寸 PNG 图标（适配 Retina 工具栏与扩展管理页）。
- 遵循最新 **Manifest V3** 规范，结构清晰干净。

---

## 目录结构

```text
XHS_AirplayDelay/
├── manifest.json            # 扩展配置清单（Manifest V3）
├── xhs-native-fallback.js   # 核心脚本（屏蔽分轨接口，回退原生播放器）
├── icons/                   # 标准尺寸透明图标（16 / 32 / 48 / 128 px）
│   ├── icon16.png
│   ├── icon32.png
│   ├── icon48.png
│   └── icon128.png
├── .gitignore
├── LICENSE                  # MIT License
└── README.md
```

---

## 安装步骤（本地加载）

1. 将本仓库文件夹放到本机内置盘固定位置（例如 `~/ChromeExtensions/XHS_AirplayDelay`，避免放在易断连的外接硬盘）。
2. 在 Chrome 地址栏打开 `chrome://extensions/`。
3. 打开右上角 **「开发者模式」** 开关。
4. 点击左上角 **「加载已解压的扩展程序」**，选中 `XHS_AirplayDelay` 文件夹。
5. 刷新小红书视频页面即可自动生效。

> 提示：在 `chrome://extensions/` 管理页中，本地加载的扩展图标右下角会出现橙色小圆标，这是 Chrome 用来标识「开发者模式本地扩展」的正常提示，不会出现在右上角工具栏上。

---

## 已知局限与副作用说明

- 对 macOS 系统、其他网站、账号隐私与 GPU **无任何副作用**。

---

## 许可证

[MIT License](LICENSE) © 2027 redsolo5
