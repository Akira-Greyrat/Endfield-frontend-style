# 标记和标题

[标志工坊](../examples/brand-lab.html)支持编辑项目名、可选副标、文字明暗与主题色。导出透明 SVG 或两倍像素 PNG。已有产品标志时沿用产品标志，避免用通用示例替换品牌识别。

## 排版参数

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
