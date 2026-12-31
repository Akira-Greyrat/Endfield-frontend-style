# 动效与时间轴

运动用来解释状态变化。先接入点击、选中、内容显隐和结果，再判断是否需要演出。不要给每次路由都播放开屏。真实状态在动画外提交，动效可以被取消、跳过或重放。以下为 [实验室](../examples/motion-lab.html) 的单位毫秒时间表。

| ID | ms | 分段与行为 |
|---|---:|---|
| boot | 2200 | 0–960 刻度锁定，1420–2200 向两侧开幕 |
| resume | 900 | 窗口恢复时显示角标 900，扫描 760，尾段淡出 |
| hud | 2520 | 状态条展开、收拢后显示读数，详见 [HUD](hud.md) |
| roll | 820 | 360 滚出，460 滚入，60 px。匀加速与减速用三次曲线近似 |
| candidate | 240 | 候选窗默认 240，轻量 140，关闭 0。x 轴反解 cubic-bezier(.7,0,.2,1)，亮条仅在实验室展示 |
| panel | 280 | 工作区从下方 10 px 进入，进度 1−(1−p)³，透明度同进度 |
| confirm | 1000 | 档案页长按满圈。实际操作可提前松开，180 ms 回退，实验室另设按住按钮 |
| complete | 680 | 独立设计，前 64% 收圈，35–82% 画勾，55% 起显示结果 |
| click | 420 | 六边形、刻度和碎片按三次缓出扩散 |
| trail | 960 | 虚拟指针移动 720，加 240 尾迹。实时绘制最多保留 28 点 |
| deploy | 1300 | 斜纹单程移动。CSS 只在未确定的操作期间循环，结束即隐藏 |
| chapter | 500 | 灰条、箭头、标题依次在 0、100、200 ms 开始，各持续 300 ms |
| brackets | 200 | 选中物资格后四角伸长，焦点移动保留原选中状态 |
| underline | 300 | 聚焦展开，失焦 200 ms 退回。错误态使用独立错误色 |
| indicator | 200 | 当前分类滑动到目标位置，同步调整宽度 |
| modal | 300 | 遮罩和对话框淡入 200 ms，内容从下方 8 px 归位 300 ms |
| fill | 600 | 初次展示从左铺至已知比例，数据值直接显示 |

新增六条由 Canvas 单独复现，便于停帧。实际控件使用 CSS 与 DOM，不依赖实验室。明暗主题在支持视图过渡的浏览器中交叉淡化 200 ms。系统减少动态效果时直接显示最终状态。

桌面按钮悬停扫色 180 ms，按下位移 1 px。快速输入时不要每个键都重新展开候选。实际滚动使用读数替换；画布演示使用固定样例。

## 全屏启动

[北岭开屏](splash.md)提供独立的 4500 ms 启动演出，支持逐帧预览、跳过和重播。可在[巡检模板](../templates/survey/index.html)顶部点击播放键体验。

## 触控反馈

[巡检路线](../templates/survey/index.html)演示 160 ms 的按钮变形、260 ms 的底部面板与分段指示、215 ms 的行入场（相隔 32 ms）和 360 ms 的路线描绘。站序与距离在绘制前更新。面板关闭立即归还焦点，快速调整时取消旧轨迹。详见[接入说明](responsive.md)。

## 浏览器调用

```js
const M = window.EFMotion;
M.reveal(panel);                          // 独立包装层，避免覆盖已有变换
M.reveal(suggestions, 'candidate', true); // 第三个参数为轻量开关
M.roll(readout, () => render(latest), 1); // -1 向下，回调只刷新视图
const unbind = M.hold(button, p => {
  button.style.setProperty('--progress', (p * 100) + '%');
}, onConfirm);
```

hold 在按下后捕获指针，松开、移出、失去捕获、切后台可取消。用 type="button" 和 touch-action:none 限定在该按钮上。键盘激活无需长按。不要再给同一按钮注册第二个提交监听。高风险操作使用明确确认对话框。进度为功能信息，减少动态时仍可用文本显示，略去装饰性脉冲和回退。

```js
const id = 'resume';
const color = getComputedStyle(root).getPropertyValue('--key').trim();
const paint = p => EFScenes.draw(canvas, id, p, color);
paint(0.42); // 按归一化进度静态取帧
const stop = M.play(canvas, M.tracks[id][1], paint, clearOverlay);
```

play 的第五参为起始进度 0–1，第四参在正常结束、后台跳过或减少动态时触发。返回的 stop() 冻结当前帧，不调用完成回调。对同一元素重播会中断旧轨道。卸载时主动停止、解绑并移除覆盖层。实验室使用固定 820 × 400 坐标和至多 2 倍像素密度。使用 boot、resume 时让宿主提前可用，覆盖层提供跳过控制，结束后卸载。静态主题直接露出宿主。

## 指针反馈

```js
const dispose = EFEffects.mount(root, {click: true, trail: false});
// 卸载、关闭效果或切换主题前
dispose();
```

默认按需挂载，先载入 endfield-motion.js。覆盖层 pointer-events:none。鼠标轨迹与按下特效可分别开关。给不需要反馈的区域加 data-ef-fx="off"。默认根层不会跨越 dialog 顶层，必要时对打开的 dialog 单独挂载并在关闭时卸载。不要把固定画布放进带 transform 的局部滚动容器。没有可见粒子后移除画布；减少动态、切后台和窗口尺寸变化会清除。
