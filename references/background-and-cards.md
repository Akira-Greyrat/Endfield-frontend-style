# 场景与卡片

先确定页面最需要被读到的区域。读数、主操作和表单必须能在背景加载前使用。普通数据表和连贯文本保持纯底，场景用于单个预览或计时区。两种布局分别见[桌面方案](../examples/demo.html)与[专注计时](../examples/focus.html)。

## 场景层

依次加载 endfield.css 和 [endfield-surface.css](../assets/endfield-surface.css)，保留 background 与 decoration 目录。容器需要由内容或显式比例撑开。图片绝对定位并以 65% 50% 为裁切中心。下面的标题放在暗色块中，避免图片变亮后无法阅读。

```html
<section class="ef-scene" style="aspect-ratio:2.1;min-height:180px">
  <img class="ef-landscape" src="./assets/background/relay.png" alt="">
  <div class="ef-scene-content" style="padding:24px">
    <strong style="background:#181c1f;color:white;padding:6px 10px">中继站在线</strong>
  </div>
</section>
```

背景承载实际信息时，写明替代文本并提供同等数据。纯装饰使用空 alt。更换图片时只改 src，保持 HUD 和按钮节点稳定。窄屏裁切时优先移动图像焦点，避免缩小文字。在手机上保留一张主图，素材列表其余图片延迟加载。

## 信息卡

```html
<article class="ef-panel ef-texture" data-pattern="dot" style="--texture-opacity:.18">
  <div class="ef-label">A03 / POWER</div>
  <h2>供电负荷</h2>
  <div class="ef-row"><span>当前功率</span><b class="ef-code">42 W</b></div>
  <progress class="ef-meter" value="42" max="100" aria-label="负荷百分比"></progress>
</article>
```

survey 适合坐标工作区，dot 适合缩略图，contours 适合侧栏底部，hatch 适合短警示带。纹理透明度默认 .35。细小文字附近降至 .1–.18，仍不清楚时移除。图框 .ef-frame 与 .ef-texture 都使用伪元素，分别放在外框和内容层。不要覆盖控件的选中态。
