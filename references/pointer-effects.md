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

## 生命周期

```js
const root = document.querySelector('.ef')
const dispose = EFEffects.mount(root, {click:true, trail:false})
// 路由离开、组件卸载或用户关闭效果时执行 dispose()
```

先加载 endfield-motion.js。根节点选择未做 transform 的页面层，避免 fixed 画布偏移。游戏、地图或绘图画布已有定位反馈时加 data-ef-fx="off"。原生 dialog 位于顶层，只有在该 dialog 上单独挂载才在弹窗里绘制。

同时保留最多 10 次点击和 28 个移动点，420 / 240 ms 后分别清理。像素比上限 2。持续移动后停止，检查最后一个点过期后画布消失。切后台、窗口尺寸变化和销毁时立即清理。低性能设备优先关闭拖尾，系统减少动态效果时不创建可见画布。
