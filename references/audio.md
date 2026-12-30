# 界面声音

默认静音。明确开启后才播放操作反馈。素材库的试听是一次独立操作。错误、成功和等待都有视觉或文字提示，任何声音播放失败都不影响原业务。

| 键 | 用途 | 文件 | 时长 |
|---|---|---|---|
| tap | 轻触 | [ui/ui_click.ogg](../assets/audio/ui/ui_click.ogg) | 44 ms |
| toggle | 开关 | [ui/ui_toggle.ogg](../assets/audio/ui/ui_toggle.ogg) | 226 ms |
| confirm | 确认 | [ui/ui_confirm.ogg](../assets/audio/ui/ui_confirm.ogg) | 196 ms |
| hold | 长按 | [ui/morph_hold.ogg](../assets/audio/ui/morph_hold.ogg) | 693 ms |
| scan | 扫描 | [scan.wav](../assets/audio/scan.wav) | 780 ms |
| error | 校验提醒 | [error.wav](../assets/audio/error.wav) | 510 ms |
| dial | 机械旋钮 | [dial.wav](../assets/audio/dial.wav) | 920 ms |

四个 OGG 文件随附 [GNU GPL v3 许可证](../assets/audio/ui/LICENSE)。

## 最小接入

将 [endfield-audio.js](../assets/endfield-audio.js) 与 audio/ 并排放置，使用经典脚本加载。下面的开关应使用真实按钮并提供“界面音效”文字。生产环境可使用应用现有偏好存储。

```js
const fx = EFAudio.create({volume: .28})
const button = document.querySelector('#sound')
button.setAttribute('aria-pressed', 'false')
button.onclick = () => {
  const on = button.getAttribute('aria-pressed') !== 'true'
  button.setAttribute('aria-pressed', String(on))
  fx.setEnabled(on)
  if (on) void fx.play('toggle')
}
```

- 成功回调只触发一次 confirm。表单提交被拒时用 error，同一输入框逐字校验保持安静。启动使用 dial，重播扫描用 scan，拖动时间轴不反复触发。
- 长按开始用 hold。抬起、失去捕获和取消时调用 `fx.stop('hold')`。音频短于 1 秒，完成与否由输入计时和业务结果决定。
- 显式试听调用 `await fx.play('scan', {preview:true})`。它会停止其他声音并绕过开关，仍尊重零音量。返回值表示播放是否启动。跨页面隐藏时停止，组件销毁用 `fx.dispose()`。
- 同一键连续触发间隔小于 65 ms 会被合并。最多保留三路。设置 `fx.setVolume(0.2)` 后也会调整正在播放的声音。手动打包时使用 `base: '/static/audio/'` 指定带末尾斜杠的目录。

## 只加载 WAV 音效

scan、error、dial 均为单声道 48 kHz WAV。若只取用这三段，可传入下述映射并省去 `ui/` 目录。未设置的键安静返回。

```js
const localOnly = EFAudio.create({
  sounds: Object.fromEntries(['scan','error','dial'].map(k => [k, EFAudio.library[k]]))
})
```

目标 WebView 不支持 Ogg Opus 时可替换为自有 WAV，映射格式为 `{tap:{file:'tap.wav',label:'轻触'}}`。
