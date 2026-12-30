# 指针与按下反馈

[指针样式](../assets/endfield-cursors.css)与[特效层](../assets/endfield-effects.js)独立。选择系统指针仍可单独启用准星。细指针设备、非强制颜色模式下给 .ef 根加 data-cursor="signal"。

| 情境 | 局部 data-cursor | 热点 |
|---|---|---|
| 默认与链接 | 自动选 arrow / select | 2,2 |
| 可抓取、平移 | grab / move | 14,14 |
| 画布定位 | crosshair | 14,14 |
| 分隔条 | resizeX / resizeY | 14,14 |
| 禁止放置 | blocked | 14,14 |
| 原生控件 | system | 浏览器决定 |

文本输入保留插入光标。拖动须实现真正的指针捕获、释放、取消以及键盘替代，光标仅负责外观。触屏不显示拖尾。按钮明确禁用时仍设置 disabled。

## 桌面控件的六角准星

只需按钮按下反馈时，使用[桌面样式](../assets/endfield-desktop.css)和[轻量脚本](../assets/endfield-click.js)。[可交互示例](../templates/desktop-title/index.html)可切换明暗、三种配色和光效，含原生弹窗。DOM 版无常驻画布，无需加载时间控制脚本。需要拖尾、全屏反馈或原生渲染时使用下方 Canvas 或[原生方案](native-click.md)。每次按下只应出现一个准星。

| 图层 | 几何与动态 | 时长 |
|---|---|---|
| 外圈 | 42 px 空心正六边形，尖端朝上下 | 420 ms |
| 中心 | 12 px 十字，和外圈共用按下坐标 | 250 ms |
| 刻线 | 6 条 2 × 8 px 短线，每隔 60° 一条，沿半径从 10 移至 34 px，长度缩至 25% 并淡出 | 420 ms |

外圈与十字从 .25 倍放大至 1.18 倍，前 42% 保持可见，随后淡出。外圈使用 `cubic-bezier(.15,.7,.25,1)`，其余使用 `ease-out`。取控件的 `--key` 或 `--ef-key`，用 1 px 暗影与 3 px 同色微光兼顾浅深底。关闭光效仍保留按下态、键盘焦点和业务动作。

```js
// 在主题、点击开关或应用减少动画设置变化时调用。卸载时执行 dispose?.()。
let dispose
function syncClicks(root, enabled, reduce) {
  dispose?.()
  dispose = enabled && !reduce ? EFClick.mount(root) : undefined
}
```

- 主题内单独保存点击开关。桌面示例默认开启，不依赖自定义指针、音效或拖尾。系统减少动态效果、强制颜色、应用关闭动画时暂停。切出主题立即卸载，同一根重复挂载会回收旧监听。
- 只响应主指针左键的 `pointerdown`，在捕获阶段定位按钮、链接、菜单项、选项、页签和开关。不阻断原事件。禁用控件、文本编辑区、标题栏拖动区跳过。时间轴、波形、阅读纸面、窗口控制等特殊区域标 `data-ef-fx="off"`。两种方案共用根节点时可让 Canvas 只负责拖尾，设置 `{click:false, trail:true}`。两者都遵守区域禁用标记。
- 特效层设为 `aria-hidden`、`pointer-events:none`，以视口坐标 fixed 定位，挂到 body 或最近的已打开 dialog。避免宿主通过 transform 改变 fixed 坐标系。CSS zoom 只折算一次，浏览器缩放或原生 WebView 缩放无需再除设备像素比。
- 同时最多 6 组，超限先移除最早一组，440 ms 兜底回收。窗口尺寸、页面可见性和系统动效偏好发生变化时立即清理。验收时连点、右击、拖动、切换配色、关闭开关并在弹窗内重试，确认无残留，且键盘操作仍可用。

## Canvas 生命周期

```js
const root = document.querySelector('.ef')
const dispose = EFEffects.mount(root, {click:true, trail:false})
// 路由离开、组件卸载或用户关闭效果时执行 dispose()
```

先加载 endfield-motion.js。根节点选择未做 transform 的页面层，避免 fixed 画布偏移。游戏、地图或绘图画布已有定位反馈时加 data-ef-fx="off"。原生 dialog 位于顶层，只有在该 dialog 上单独挂载才在弹窗里绘制。

同时保留最多 10 次点击和 28 个移动点，420 / 240 ms 后分别清理。像素比上限 2。持续移动后停止，检查最后一个点过期后画布消失。切后台、窗口尺寸变化和销毁时立即清理。低性能设备优先关闭拖尾，系统减少动态效果时不创建可见画布。
