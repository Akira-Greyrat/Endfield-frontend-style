---
name: endfield-frontend-style
description: 为网页、移动端、桌面应用、WebView 或 HUD 设计和改造《明日方舟：终末地》风格的界面。用于用户指定终末地、Endfield 工业风、终末地信号黄、工业终端风格或官网分节、游戏仓库、原生 C/C++ 指针特效、离线物资台、场景切换、相关组件、背景、标题、界面音效、点击特效、开屏动画与启动转场的任务。普通前端开发或仅讨论游戏时无需触发。
---

# 终末地前端风格

先确认目标页面的主任务与现有技术栈。保留数据接口、业务动作、快捷键、可访问语义和已有的主题偏好。选择适合当前信息密度的规则，用产品的真实标题、图标和数据，不要把示例的 FIELDKIT、地形图、设备读数或编号套到无关页面。

## 按任务选资源

- 手机、平板、触控终端或跨平台移植先读[响应式交互与参数](references/responsive.md)。按可用空间选择侧栏或底部面板。需要程序化等高线、地图选点、列表联动时见[巡检路线](templates/survey/index.html)。跨端颜色、时长和缓动取自[参数表](assets/tokens.json)。

- 原生应用内点击、长按、拖尾与图形后端接入见[原生特效 SDK](references/native-click.md)。按宿主选择 C ABI、C++、CPU 离屏位图、D3D11 或 OpenGL 兼容上下文。保留窗口输入与系统动效偏好。
- 需要业务流程、批量处理、账本持久化、备份和报表时，读[完整应用范例](references/field-stock.md)。已有服务端时沿用原数据源，不用示例账本替换生产数据。

- 先按[场景规则](references/surfaces.md)确定桌面、官网、游戏、云游戏入口或宣传版式。场景与配色独立。工作台可用切角，官网普通按钮使用微圆角，云游戏入口使用胶囊，游戏分类使用斜楔与定位角。
- 库存、背包、可选资源、统计或确认流程读[仓库交互](references/depot.md)。基础样式之后接入[扩展组件](assets/endfield-ui.css)。滑动分类和键盘选项网格使用[交互脚本](assets/endfield-ui.js)。

- 先读 [色彩与排版](references/design-system.md)。没有特定偏好时，优先用中性灰阶与信号黄。工业金、暖橙是两种独立选项。浅底强调文字与高亮底色分开取值。
- 桌面设置、导航、弹窗、列表、数据仪表与表单见 [组件与布局](references/components.md)。选中项的面积要体现层级。短侧栏用右下切角色块，长列表用细线和文字标记，候选行只点亮词本身。
- 做开屏动画时先读[北岭开屏](references/splash.md)。完整的 4.5 秒山脊扫描、字标组装和斜切揭幕按顺序加载[时间控制](assets/endfield-motion.js)与[开屏脚本](assets/endfield-splash.js)，调用 EFSplash.play。短启动沿用 2.2 秒 boot 轨道，两种演出选其一。替换示例标题与配色，保留跳过、减少动态效果和卸载清理。
- 做交互时读 [动效与时间轴](references/motion.md)。将显隐、切换、等待和完成反馈接到真实状态。完整改造优先包含控件反馈、内容入场、可中断切换与完成反馈。启动演出、唤醒扫描、点击准星和拖尾视任务单独启用，尊重关闭和减少动态效果设置。
- 桌面状态条与方案切换见 [HUD](references/hud.md)。图标、主读数、单位和仪表分层，数值更新不重复播放开场。
- 接入代码、原生映射与卸载见 [集成指南](references/integration.md)。用户希望直接实现时，把所需资源复制到目标项目内，确保独立运行。原生项目沿用原生控件与渲染能力。

## 按需取用媒体和交互

- 物资、装备和库存图标优先复用 assets/items/ 下的透明 SVG。需改造时参照[代码绘图说明](references/assets.md)，在[生成脚本](scripts/generate_items.py)中修改几何或配色，保持物资编号与文件路径对应。

- 根据[主题组合](references/variant-system.md)选择配色与运动强度。切换或替换数据前检查[可中断转场](references/transitions.md)，避免旧结果覆盖新值。
- 页面有多层路由或筛选时读[导航](references/navigation.md)。确认、设置与保存失败读[弹窗](references/popups.md)。
- 先用[素材索引](references/assets.md)定位原图，再读[场景与卡片](references/background-and-cards.md)。图片与边饰用[表面样式](assets/endfield-surface.css)，不要给每个区域铺背景。
- 桌面标题栏和模块页头读[标记与标题](references/brand-logo.md)。中文品牌字在前，英文压在末端白块下沿。页内用右下箭头与英文上标，简体中文主标题在下。已有品牌资产和用户内容保留原样。
- 图标按[图标规范](references/icon-design.md)接入。控件点击可用[六角准星](references/pointer-effects.md)的轻量 DOM 方案，和全屏画布按区域择一。标题与准星可分别复用[桌面样式](assets/endfield-desktop.css)和[点击脚本](assets/endfield-click.js)。
- 需要声音时读[音效与事件](references/audio.md)，用[声音脚本](assets/endfield-audio.js)按需接入。默认静音，提供显式开关。按需映射音效，播放失败时保留视觉反馈。

## 可移植资源与验收入口

使用 [基础样式](assets/endfield.css) 时给局部根节点加 `.ef`。允许单独使用 CSS。动画依次接入 [时间控制](assets/endfield-motion.js)、按需选择 [指针效果](assets/endfield-effects.js) 和 [画布场景](assets/endfield-scenes.js)。资源无网络依赖，示例外壳和本地存储只用于示范。

| 需要核对 | 可直接打开 |
|---|---|
| 4.5 秒北岭开屏、跳过和重播 | [启动预览](templates/survey/index.html?splash=1) · [视频](docs/media/splash.mp4) |
| 地图选点、调整站序、窄屏面板与 CSV 导出 | [北岭巡检](templates/survey/index.html) |
| 业务总览、检索、出入库、冲销、备份与导出 | [远境物资台](examples/field-stock/index.html) |
| 原生交互、渲染和测试 | [FieldFX 源码与构建](assets/FieldFX/README.md) |
| 预览、搜索、还原、应用与设置 | [桌面方案](examples/demo.html) |
| 控件组合、错误、半选、弹窗、等待和取消 | [组件样式](examples/variants-lab.html) |
| 启动、唤醒、滑动、长按、描边、点击、拖尾等 17 条时间轴 | [动效实验室](examples/motion-lab.html) |
| 查看两幅原图、纹理、图标、指针和试听七段音效 | [素材库](examples/media-lab.html) |
| 编辑中英文标题，导出透明 SVG 和两倍 PNG | [标志工坊](examples/brand-lab.html) |
| 标题栏字标、双行标题、三种配色和六角点击光效 | [桌面标题与点击反馈](templates/desktop-title/index.html) |
| 实际计时、暂停、恢复、记录和导出 | [专注计时](examples/focus.html) |
| 五类场景、标题入场和按钮变体 | [场景对照](examples/surfaces.html) |
| 分类、检索、排序、物资详情、步骤、领用与撤销 | [物资仓库](examples/depot.html) |

## 交付前

1. 在当前任务涉及的明暗模式和窗口宽度下检查正文、长名称、数字单位、滚动区和键盘焦点。深浅切换时同步弹窗及浮层。
2. 连续触发相反方向的切换、任务取消和快速重复点击。最后一次选择必须生效。焦点和业务提交不依赖装饰层、定时器或动画结束事件。
3. 检查系统减少动态效果、应用关闭动效、切后台及卸载。没有粒子时应停止绘制，静态模式仍能分辨结果。说明已验证的范围及任何未实际运行的路径。
4. 验证复制后的相对路径、音量开关、下载与缺失资源回退。修改本技能素材后运行 [资源自检](scripts/validate_assets.py)。
