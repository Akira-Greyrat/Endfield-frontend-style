# 现有项目接入

## 图标与光标

可选的 [SVG 图标集](../assets/icons.svg) 含 26 个原创轮廓。用 `<svg class="ef-icon" aria-hidden="true"><use href="./assets/icons.svg#bolt"/></svg>` 引用；仅图标按钮另给 aria-label。可选 ID 有 home、layers、play、pause、prefs、moon、sun、ok、close、search、bolt、cpu、signal、clock、replay、next、image、mark、loud、mute、depot、surface、download、sort、box、filter。文件协议可能限制外部 use，因此离线示例直接内联路径。

可选加载 [指针样式](../assets/endfield-cursors.css)，保留同级 cursors 目录，在 .ef 根上设置 data-cursor="signal"。只在精细指针设备上启用，文本、拖拽和禁用状态沿用原有语义。八支指针使用固定配色，默认关闭，支持单独切回系统指针。

## 加载与调用

把所需文件从 assets 复制到产品静态目录。以项目实际路径为准。下例使用经典脚本，顺序固定，无需构建。

```html
<link rel="stylesheet" href="./assets/endfield.css">
<script defer src="./assets/endfield-motion.js"></script>
<script defer src="./assets/endfield-effects.js"></script>
<script defer src="./assets/endfield-scenes.js"></script>
<section class="ef" data-tone="signal" data-theme="light" data-motion="full">
  <div class="ef-panel">
    <div class="ef-label">// DISPLAY</div>
    <h2 class="ef-title">显示设置</h2>
    <label class="ef-row ef-choice">固定状态条
      <input type="checkbox" role="switch" checked>
    </label>
    <button type="button" class="ef-btn primary">应用设置</button>
  </div>
</section>
```

仅需静态界面时省去三个脚本。时间控制脚本独立运行，后两个各自依赖时间控制。将业务绑定放在脚本加载后。data-motion="off" 使系统进入静态模式，light 由宿主选择 140 ms 候选揭示和关闭指针反馈，完整演示参考 [示例外壳](../examples/shell.js)。系统 prefers-reduced-motion 优先。三档设置只在目标产品需要时提供。

- 现有页面避免在全站 body 强行套样式。先包装一个业务区域，再迁移对话框。CSS 会统一局部表单字体与焦点。已有设计系统可只抽取变量，把原组件状态选择器映射至对应色值。
- React / Vue 在挂载后用实际元素引用调用动效。Effect 清理或 onUnmounted 中调用停止函数和 dispose。异步响应按请求序号丢弃旧结果，不把提交写进动画回调。服务端渲染不要在服务端执行这些浏览器脚本。
- Qt / WPF / Avalonia 将配色映射为调色板或动态资源；右下切角用 Path 或自绘背景，正文控件保留矩形命中区。通过裁剪父层与位移动画实现候选和 HUD。高对比模式采用系统色，窗体销毁时结束时钟。
- Unity 对应遮罩、CanvasGroup 和复用的粒子层。非交互层关闭射线拦截。Electron / WebView 优先使用应用现有静态资源加载机制。窗口内点击与拖尾可直接使用 [FieldFX](native-click.md)，其余控件沿用宿主框架。
- 样例使用 localStorage 的 ef-demo-v1 保存外观和已应用方案。直接打开文件时不同浏览器可能按文件隔离存储。需要跨页共享时从技能根目录运行 python -m http.server 8765 --bind 127.0.0.1，打开 /examples/demo.html。

## 独立资源

[表面样式](../assets/endfield-surface.css)、[音频](../assets/endfield-audio.js)与[标题](../assets/endfield-brand.js)可以单独引入。表面样式放在基础 CSS 后，保留与 background/ 和 decoration/ 的相对位置。音频脚本默认从同级 audio/ 读取。打包器重写脚本地址时手动传 base。标题只依赖浏览器 DOM 和 Canvas。

需要完整操作实例时从[专注计时](../examples/focus.js)入手。迁移到既有项目时将 #view 换成真实容器，替换外壳的 $、M、cue，保留输入校验和本地存储降级。示例针对单标签页操作设计，多标签同时写入记录时应在产品侧合并数据。

## 场景和选择控件

在基础样式之后加载 [endfield-ui.css](../assets/endfield-ui.css)。确认横幅保留同级 decoration 目录。分类和键盘导航再引入 [endfield-ui.js](../assets/endfield-ui.js)，无需依赖动效引擎。组件示例见[仓库交互](depot.md)和[场景规则](surfaces.md)。

完整的离线业务流程见[远境物资台](field-stock.md)。在项目内保留其 examples/field-stock 和依赖的 assets 相对路径。
