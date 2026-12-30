# 场景决定版式，主题决定颜色

先选内容的用途，再选强调色和明暗。五种场景共用业务操作。[交互对照](../examples/surfaces.html)使用同一对图片，切换时保持选择。桌面和官网默认采用信号黄，暖橙或工业金可覆盖。云游戏入口保留自己的两档黄。

| data-surface | 适用内容 | 内容层级 | 控件选择 |
|---|---|---|---|
| desktop | 设置、监控、管理器 | 深色导航、主栏、需要时增加预览 | .ef-btn，允许切角与悬停扫色 |
| web | 官网、文档、资讯列表 | 纸面、章节标题、图文分栏 | .ef-action，4 px 微圆角，普通操作深灰底 |
| game | 资源选择、仓库、任务分配 | 标题、分类、物资格、详情和操作 | .ef-segments、.ef-slot，确认可用 .pill |
| cloud | 有明确入口的主视觉 | 满幅图片、深色遮罩、短标题 | 主按钮 #F2E200，品牌标记 #FFF100，次按钮浅灰 |
| promo | 活动或版本介绍 | 一幅主图、醒目的名称和章节编号 | 大色面、偏心图，主按钮可用亮底黑字 |

## 引入

加载 [endfield.css](../assets/endfield.css) 后再加载 [endfield-ui.css](../assets/endfield-ui.css)。场景设置在 .ef 的子节点。需要示例里的具体排版时连同 [examples.css](../examples/examples.css) 的 .showcase、.art-layout 等相关布局一起迁移。只加属性无法自动编排业务 DOM。

```html
<main class="ef" data-tone="signal" data-theme="light">
  <section data-surface="web">
    <div class="ef-chapter"><i aria-hidden="true"><b></b></i><span>UPDATES</span></div>
    <h2>维护公告</h2>
    <a class="ef-action" href="/archive">查看归档</a>
  </section>
</main>
```

章节滑块和文字在首次挂载时进入。路由切换只替换内容区域，避免筛选时重建标题。一级标题可用 .ef-bracket-title。大号装饰文字 .ef-ghost 放入 position:relative、isolation:isolate 的父容器，设置 aria-hidden="true"，检查 320 px 下不遮正文。

## 操作与层级

- 普通操作直接使用 .ef-action。主要操作加 .primary，次操作可用 .light，返回按钮加 .back，短入口可加 .pill。按钮里放 .ef-icon 时自动生成分隔线。带图页面的主操作避免与图片高亮区重叠。
- --raised 表示前景面板，--sunken 表示输入底，--inverse 与 --inverse-ink 组成局部反转色对。搭配 .ef-inverse 时内层若仍显式引用正文变量，需要为其检查前景对比。
- --success、--warning、--info、--danger 分别配合成功、注意、提示、异常文本。物资等级颜色单独来自 --rank，详情提供文字等级，颜色不承担唯一含义。
- 同一界面保留一个主要注意点。导航、横幅、确认按钮同时突出时优先把次要操作调整成中性底色。焦点框与自身背景对比，当前项的黄色底使用深色内框。
- 深浅切换使用浏览器支持的视图过渡，示例时长 200 ms。设置为静态、轻量，或系统减少动态效果时直接切换。实际产品也可以保留原生主题切换。
