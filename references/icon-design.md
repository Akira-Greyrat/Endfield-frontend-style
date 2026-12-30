# 图标绘制与接入

[图标集](../assets/icons.svg)的 26 个符号共用 24 × 24 视框，20 px 显示，1.7 单位描边，方形端点和折线接角。优先继承 currentColor。深色底选中后前景变深，功能轮廓应同步变化。

| 用途 | 可用 ID |
|---|---|
| 导航、系统 | home、layers、prefs、image、mark |
| 播放、翻页 | play、pause、replay、next |
| 状态与操作 | moon、sun、loud、mute、ok、close、search |
| 仪表 | bolt、cpu、signal、clock |
| 场景、资源 | depot、surface、download、sort、box、filter |

```html
<button type="button" class="ef-btn" aria-label="重播">
  <svg class="ef-icon" viewBox="0 0 24 24" aria-hidden="true">
    <use href="./assets/icons.svg#replay"></use>
  </svg>
</button>
```

## 扩展符号

在 2–22 范围内以整数端点画轮廓。先检查 16 px 下的负空间，再检查 24 px 大小和 125% 缩放。保持按钮实际命中高度至少 42 px，触屏按需增大。相邻两个状态应能在单色下区分，例如 play 和 pause 改变轮廓，loud 与 mute 改变右侧声波。

本地 file 协议可能拦截外部 use。示例在 [shell.js](../examples/shell.js) 内联相同路径，键来自固定表。新增 ID 同步维护两份路径并运行校验脚本。不要把用户输入的 SVG 片段插入 innerHTML。纯装饰 SVG 隐藏于辅助技术，交互名称由按钮或可见文字提供。
