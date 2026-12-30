# DeutschFlow

面向中文使用者的德语学习应用，支持 Android 和桌面浏览器。词库覆盖 A1–C1，内置德语合成语音，可离线学习。

## 下载 [v0.28.0](https://github.com/knight-muller/DeutschFlow/releases/tag/v0.28.0)

| 设备或用途 | 下载 | 使用方法 |
| --- | --- | --- |
| 安卓手机 | [下载 APK（调试版）](https://github.com/knight-muller/DeutschFlow/releases/download/v0.28.0/DeutschFlow_v0.28.0_debug.apk) | 适用于 Android 8.0 及以上，使用调试签名，供测试体验。 |
| 电脑离线学习 | [下载单文件 HTML](https://github.com/knight-muller/DeutschFlow/releases/download/v0.28.0/DeutschFlow_v0.28.0_Desktop.html) | 下载后双击打开，已内嵌音频。 |
| 网站部署 | [下载 Web 压缩包](https://github.com/knight-muller/DeutschFlow/releases/download/v0.28.0/DeutschFlow_v0.28.0_Web.zip) | 完整解压后打开 `index.html`，或将解压后的文件部署到静态网站。 |

已有安卓用户请先在「我的 → 更新与备份」导出学习进度。公开版的分课词汇进度单独保存。

## 功能

- 分课词汇收录 300 个词条，分为 20 课。每组学习 5 词，在第 2、7、15 天复习。
- 语法练习包含 28 课、249 个填空，支持错题订正。造句练习提供词块拆解和语序说明。
- 发音模块支持双声线示范、录音回放和逐音对比。相似度受设备和环境影响，仅供练习参考。
- 情景对话和模拟足球解说提供听力与跟读练习。

## 从源码运行

安装 Python 3 后，在仓库根目录运行以下命令，打开 [本地学习页](http://localhost:8000/)。

```sh
python -m http.server 8000 --bind 127.0.0.1 --directory app/src/main/assets/www
```

也可运行 `python tools/build_desktop.py`，双击根目录生成的 `DeutschFlow_电脑版.html`。该文件内嵌音频，可直接复制到其他电脑。录音功能需要浏览器支持和麦克风权限。

## 构建 Android

在 Android Studio 中打开仓库根目录，安装 Android SDK Platform 37，使用兼容 Gradle 9.6 的 JDK，并通过 Android Studio 或环境变量 ANDROID_HOME 指定 SDK 位置。首次构建需要下载依赖。

| 平台 | 命令 |
| --- | --- |
| Windows PowerShell | `.\\gradlew.bat assembleDebug` |
| macOS / Linux | `./gradlew assembleDebug` |

输出位于 `app/build/outputs/apk/debug/app-debug.apk`，支持 Android 8.0 及以上版本。自行构建的调试签名可能与已有安装不同。卸载前请先在「我的 → 更新与备份」导出进度。

## 数据与隐私

学习进度存放在本地。公开版使用应用词库重新编排分课词汇，单独保存这一模块的进度，不含教材扫描页和外部真人字母录音。逐音对比在设备上完成。系统语音识别或朗读服务可能联网，取决于设备设置。Android 默认向 GitHub 检查更新，可在「更新与备份」关闭。外部电台链接需要网络。

## 开发与测试

- `app/src/main/assets/www/` 包含页面、练习数据、音频和学习逻辑。
- `app/src/main/java/` 包含 WebView、语音接口和 Android 更新模块。
- `tools/` 包含桌面打包、语音合成和发音对齐脚本。仓库已提供运行所需的音频，正常构建无需重新合成。部分脚本使用 edge-tts 在线合成，重新制作足球解说需要另备模型和音频素材。

在已安装 Microsoft Edge 的环境中执行以下回归测试。

```sh
python -m pip install playwright
python tests/grammar.py
python tests/books.py
```

## 许可和素材

Copyright © 2026 knight-muller

DeutschFlow 原创代码及随附自编内容按 [GNU GPL 第 3 版](LICENSE)（GPL-3.0-only）发布，不提供担保。分发修改版时请保留相关声明并遵循许可证的源码提供要求。

- Gradle Wrapper 由 Gradle 项目提供，适用 [Apache License 2.0](LICENSE-Gradle.txt)。
- 足球解说为虚构比赛，使用 [Qwen3-TTS VoiceDesign](https://huggingface.co/Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign) 合成。球场声来自 huubjeroen 的 [goalloop.wav](https://freesound.org/people/huubjeroen/sounds/113698/)，按 [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) 提供，经过剪辑、循环和混音。
- 参考语音时间点使用 [Wav2Vec2](https://huggingface.co/onnx-community/wav2vec2-lv-60-espeak-cv-ft-ONNX) 辅助估算。仓库不含模型权重。
