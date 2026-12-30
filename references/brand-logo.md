# 标记和标题

[标志工坊](../examples/brand-lab.html)支持编辑项目名、可选副标、文字明暗与主题色。导出透明 SVG 或两倍像素 PNG。已有产品标志时沿用产品标志，避免用通用示例替换品牌识别。

## 桌面标题栏字标

适合用户要求「中文在前、英文放进最后的白色部分」的常驻窗口标题。参照[实尺寸示例](../templates/desktop-title/index.html)和[矢量字形](../templates/desktop-title/wordmark.svg)。示例的品牌和版本仅用于对照，接入时换成目标产品的名称与真实版本。

- 横向从左到右排中文、白底英文块、独立版本号。中文用紧凑白色粗笔画，横竖收口平直，局部 45° 切角或斜接。保留字腔和必要间隙，末字底笔可与白块相接。不要额外叠加游戏名、第二排中文或无关徽章。
- 四字示例的 SVG 画布为 176 × 32，前 130 单位排中文，末 46 × 32 为贯通全高的白块。英文用近黑色紧排大写粗体，按词义断成一至两行，左下对齐。两行从 (133,14)、(133,22) 起笔，高 7、8，底边留 2，上半部留白。换名字时按字数调整画布与白块宽度，优先使用认可的短名，避免横向压瘪或裁字。定稿转路径以稳定字形，检查 SVG 的 viewBox 含所有笔画。
- 48 px 标题栏中示例占宽 202 px，内边距上右下左依次为 8、24、8、2 px。浅深色均保留深色底板，右缘从顶端向左下切入 16 px。版本号用 12 px 等宽字，距底板 10 px，动态更新。空间不足时优先收起版本和次要动作，保留窗口控制与拖动区。
- 宿主把拖动与双击最大化绑定到拖动区。图像等比缩放，设置真实双语 alt、`draggable="false"` 与 `pointer-events:none`。菜单、队列和窗口按钮放在拖动区外，保持可聚焦和原来的快捷键。浏览器示例只演示外观。

## 页内双行标题

用于模块入口、主要工作区和大的设置分区。上排是短横条中的右下箭头和英文，下排是简体中文。两行左缘对齐，色条跟随配色。书名、项目名、可编辑文本、README、正文及密集表单小标题保留原文和层级。

| 层级 | 上排英文 | 下排中文 | 行间净距 |
|---|---|---|---|
| 首页主标题 | 16–19 px | 26–35 px | 7 px |
| 模块 H1 | 14 px | 24 px | 4 px |
| 可用宽度低于 780 px 的 H1 | 12 px | 21 px | 4 px |
| 分区 H2 | 12 px，次要字色 | 20 px | 4 px |

英文选简短功能名，600 字重、行高 1.1、字距 .035em，全大写。36 × 14 箭头底板高 1em，左侧 3 px 主题色条，底板混合 16% 正文字色与 84% 背景色，箭头用正文色。英文距图标 .45em。中文用 800 字重、行高 1.25，保留正常字距。窄屏允许工具组另起一行。

在具有 `.ef` 的根下依次加载[基础样式](../assets/endfield.css)和[桌面样式](../assets/endfield-desktop.css)。把 `.ef-heading-area` 放到实际可用宽度的工作区，首页可给 H1 追加 `.ef-heading-hero`。每个标题仅使用一个语义节点。上排重复中文含义时对辅助技术隐藏，若含独有信息则保留可访问文本。

```html
<h1 class="ef-heading">
  <span class="ef-heading-label" lang="en" aria-hidden="true">
    <svg viewBox="0 0 36 14" fill="none">
      <path fill="currentColor" d="M0 0h36v14H0z"/>
      <path stroke="var(--ink)" stroke-width="1.7" d="M23 2.5 32 11m-8 0h8V3"/>
    </svg>
    Environment
  </span>
  环境配置
</h1>
```

切换主题后检查普通标题是否恢复。用长英文、125% 缩放和窄面板检查末字、按钮换行与拖动命中。点击反馈见[桌面准星](pointer-effects.md)。

## 通用图章与副标排版参数

- 母版高 144，图章从 (10,10) 起，以 24 单位切去右下角。主标题从 x=158 起、字号 66。副标字号 18、字距 3，基线 118。省略副标后主标题基线从 82 下移到 95。
- 浅底用深字，深底切白字。图章始终是暗底。角标、仪表与主按钮已经并列时，标题避免再叠发光和投影。
- 页头空间小于 40 px 高时优先用 [badge.svg](../assets/brand/badge.svg) 配真实文本；单独需要图形可用 [mark.svg](../assets/brand/mark.svg)。品牌标题与页面 H1 分开。

## 脚本接入

加载 [endfield-brand.js](../assets/endfield-brand.js) 后运行。标题输入用文本节点，动态配色只接收六位十六进制。

```js
const svg = EFBrand.build({
  name: '北段监测', caption: 'NORTH STATION',
  light: true, accent: '#fffa00'
})
document.querySelector('#title').replaceChildren(svg)
const editable = EFBrand.asBlob(svg)
const raster = await EFBrand.png(svg)
```

在异步函数内调用 PNG 导出，页面需要支持 Blob URL、Image.decode 和 Canvas。下载参考[实现](../examples/brand-lab.js)。SVG 保留可编辑文本并依赖系统字体，中文缺字或跨设备字宽变化时优先在字体齐全的设备导出 PNG。检查长名称、空副标以及深浅背景，透明导出不包含预览网格。
