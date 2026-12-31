# 北岭开屏

[播放信号黄版](../templates/survey/index.html?splash=1) · [播放暖橙版](../templates/survey/index.html?splash=orange) · [1080p 视频](../docs/media/splash.mp4) · [模板接线](../templates/survey/opening.js)

直接打开[巡检模板](../templates/survey/index.html)，按顶部的播放键重播。浏览器地址末尾加 `?splash=1` 可在进入页面时播放，`?splash=orange` 改用暖橙。模板默认直接进入业务页。系统减少动态效果或强制色彩下，播放键隐藏。

## 时间轴

| 毫秒 | 画面 |
|---|---|
| 0–1020 | 远近山脊升起，标尺旋转，四角收拢 |
| 1020–1690 | 信号线扫向近景，中央标记锁定并开始上移 |
| 1690–2740 | 逐字展开主标题，准星扩展成背景刻度 |
| 2740–3680 | 副标题与两侧定位点落定，底部时间尺走完 |
| 3680–4500 | 两侧斜切幕板分离，露出宿主页面 |

开屏本身持续 4.5 秒。无声视频末尾保留 0.6 秒的巡检界面。播放无需下载视频。

底部数值表示开幕前的演出进度，与请求、登录和资源加载无关。业务界面应当独立初始化。每次主动调用播放一次，刷新、路由切换或唤醒是否重播由宿主决定。启动时已有弹窗则不覆盖。

## 最小接入

将[时间控制](../assets/endfield-motion.js)和[开屏脚本](../assets/endfield-splash.js)放在同一资源目录，按顺序在 body 结束前加载。可以复制下面的内容试用，实际接入时替换示例标题。

```html
<script src="assets/endfield-motion.js"></script>
<script src="assets/endfield-splash.js"></script>
<script>
  const stop = EFSplash.play({
    title: 'FIELDKIT',
    caption: '北岭巡检',
    accent: '#fffa00'
  })
  // 提前关闭或卸载页面时调用 stop()
</script>
```

- 默认标题 FIELDKIT 使用内置几何字形。自定义标题用粗体系统字体，建议 3–10 个拉丁字母。副标题建议 2–8 个汉字。图标和山体由脚本绘制，无需外部图片、字体或音频。
- 省略 accent 时优先读取 host 的 --key。host 默认为 document.body，也可传入当前应用根节点。避免向根节点增加会影响 dialog 尺寸或位置的强制样式。
- 支持右上角跳过、Esc、切到后台、重复调用及主动停止。对话框关闭后焦点由浏览器还给之前的控件。系统减少动态效果、强制色彩或祖先的 data-motion 为 off、light 时跳过演出。窗口调整时重算尺寸。设备连续掉帧时会下调像素预算。
- `EFSplash.draw(canvas, p, options)` 直接按 0–1 进度绘制，不创建对话框，也不自动播放。先设 canvas.width 和 canvas.height。最后一帧透明，可用于离线合成。总时长由 `EFSplash.duration` 给出，单位为毫秒。
- 需要短促反馈时沿用[动效实验室](../examples/motion-lab.html)的 2200 ms boot 轨道。两个开屏只选一个。
