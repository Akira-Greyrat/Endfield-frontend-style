# 响应式交互与跨端参数

[北岭巡检](../templates/survey/index.html)是离线模板。保留 templates/survey 与 assets 的相对路径后打开 index.html。地图使用合成高程，坐标每单位代表 10 米。线路总长为相邻站点的平面距离之和，累计上升只统计相邻站点的正高差。起点为方形，路线上的站点为强调色。站号固定，行序表示当前顺序。

## 从任务选择布局

| 场景 | 宽屏 | 窄屏 | 一直可用的操作 |
|---|---|---|---|
| 地图与站点 | 地图占剩余空间，右栏独立滚动 | 地图在上，列表自然向下滚动 | 地图和列表都能打开同一个站点 |
| 编辑单项 | 原生 dialog 靠右 | 从底部进入，内容决定高度，超高时内部滚动 | 关闭、调整顺序和移出 |
| 切换列表 | 两段式选择器 | 同一组按钮保留触控宽度 | 只切换视图，不重建业务数据 |
| 关键动作 | 导出按钮与还原分开 | 短文案优先，留出底部安全区 | 少于两站时禁用导出并提示原因 |

模板宽度不超过 820 px 时改成单列，700 px 及以下改用底部面板。移植时根据内容最小宽度设断点。横屏低高度设备允许页面滚动。以真实系统字体放大测试长标题，保证最后一个操作可以滚入视口。地图编号有 48 × 48 px 命中区，列表是键盘用户的等价入口。

## 组合控件

依次加载 [基础样式](../assets/endfield.css)、[扩展样式](../assets/endfield-ui.css)、[触控样式](../assets/endfield-touch.css)。需要滑块时增加 [交互脚本](../assets/endfield-ui.js)。下面的示例在 .ef 根下工作。

```html
<section class="ef">
  <button type="button" class="ef-trigger" aria-haspopup="dialog" id="edit">编辑站点</button>
  <dialog class="ef-sheet" aria-labelledby="title">
    <form method="dialog">
      <button class="ef-dial" value="cancel" aria-label="关闭" autofocus>×</button>
      <h2 id="title">巡检站点</h2>
      <button class="ef-ring" value="add">加入路线</button>
    </form>
  </dialog>
</section>
<script>
  const edit = document.querySelector('#edit')
  const sheet = document.querySelector('.ef-sheet')
  edit.onclick = () => { sheet.returnValue = ''; sheet.showModal() }
  sheet.onclose = () => {
    if (sheet.returnValue === 'add') edit.textContent = '已加入路线'
    edit.focus()
  }
</script>
```

- .ef-trigger 用在主操作，键盘聚焦与鼠标悬停都触发竖条变形。.ef-ring 适合简短的确认动作，外圈至少留出 8 px 空隙。.ef-dial 用在单图标操作，补上可读的名称。
- 为 .ef-segments 添加 .ef-dock 并调用 EFUI.segments(root, onPick)。保持一个按钮处于 aria-pressed=true，卸载时调用返回的清理函数。长文案换行后重新检查滑块宽度和焦点。
- .ef-sheet 使用原生 showModal() 和 close()，保留 Esc 和焦点限制。更新列表后，若原节点已被删除，按业务 ID 将焦点还给替代按钮。删除当前项后退回所选列表入口。
- data-motion="light" 或 "off" 与系统减少动态效果都可以跳过位移。示例的业务操作立即生效。不要等待绘制结束才写入。存储不可用时仍可导出 CSV。

## 生成等高线

[地形模块](../assets/endfield-contours.js)在普通脚本中提供 EFContours，也可在 Node 中使用 require。把采样矩形切成三角形，对落在同一高程上的两条边做线性插值，每第五级输出到主线。可以自行提供返回有限数值的高程函数。

```js
const {major, minor} = EFContours.paths({
  width: 800, height: 600, step: 8, interval: 24,
  sample: (x, y) => 340 + 120 * Math.sin(x / 90) * Math.cos(y / 70)
})
document.querySelector('#major').setAttribute('d', major)
document.querySelector('#minor').setAttribute('d', minor)
```

把两条 path 放在 viewBox="0 0 800 600" 的 SVG 中，设置 fill="none" 和 stroke="currentColor"。仅作装饰时加 aria-hidden="true"。增大 step 可以减少采样点，增大 interval 可以减少线条。生成上限为 25 万网格和 30 万候选线段。只在数据变化时重新生成，换主题直接改变描边。示例在画幅外多采样一圈，地图标记与地形共用坐标系。

## 参数导出与宿主映射

[参数表](../assets/tokens.json)包含 palettes、durationMs、easing。palettes 下有 signal、gold、orange，每项再分 light 与 dark。key 用作强调底，mark 用作文字。用 [导出脚本](../scripts/export_tokens.py)读取三个 CSS 文件头部的根规则，支持十六进制色与单层变量别名。修改 CSS 后运行以下命令。

```sh
python scripts/export_tokens.py
python scripts/export_tokens.py --check
node scripts/contours.test.cjs
```

| 宿主 | 色值与动效 | 交互适配 |
|---|---|---|
| Web / WebView | 直接使用 CSS 变量，独立页面保留 viewport-fit=cover | 底部预留 env(safe-area-inset-bottom)，软件键盘弹起后检查输入焦点 |
| SwiftUI | 将六位色按 RGB 解析，毫秒除以 1000，缓动数组按两对控制点读取 | 用系统 sheet，读取 accessibilityReduceMotion，保留动态字体 |
| Android Compose | RGB 前补 FF 作为不透明通道，时长使用毫秒 | 用 ModalBottomSheet、系统返回手势和窗口边距，沿用宿主动效开关 |
| Flutter | Color 接收不透明 ARGB，Duration 使用 milliseconds | 用 SafeArea、showModalBottomSheet 和系统减少动画偏好 |

以上为移植建议。模板和控件使用原生 HTML、CSS 和 JavaScript。等高线只用于展示，示例数据不用于实际导航。
