# 素材选用

[素材库](../examples/media-lab.html)可查看细节、逐个下载和试听。以下路径都以 assets/ 为起点。产品只复制实际调用的文件。

| 场合 | 路径 | 处理 |
|---|---|---|
| 浅色场景 | [background/relay.png](../assets/background/relay.png) | 雾谷留在左侧，塔架在右。深色读数条放底部 |
| 深色场景 | [background/turbine.png](../assets/background/turbine.png) | 主体在右上，白字放左下，灯带上避开放小字 |
| 数据画布 | background/survey-grid.svg、dot-field.svg、hatch.svg、contours.svg | 前三项平铺，等高线只在角落出现一次 |
| 窗体 | decoration/window-strip.svg、dialog-edge.svg、bracket.svg | 分别用于顶边、右下边饰和画面定位 |
| 仪表 | decoration/ruler.svg、reticle.svg、energy-ring.svg | 静态刻度、准星和底环。动态数值独立渲染 |
| 标识 | brand/mark.svg、badge.svg | 透明图形与深底图章，另见[标题生成器](brand-logo.md) |
| 操作 | icons.svg、cursors/*.svg | 26 个 symbol 和 8 个独立指针。使用方法见[图标](icon-design.md)和[指针](pointer-effects.md) |
| 仓库 | items/*.svg | 八种工业物资，96 × 96 透明底图，等级由外层提供 |
| 界面装饰 | decoration/signal-banner.svg、wedge.svg、locator.svg、chapter.svg | 横幅、斜楔、四角、章节箭头的静态版本 |
| 声音 | audio/*.wav、audio/ui/*.ogg | 七种界面音效，见[音效与事件](audio.md) |

两幅 PNG 的尺寸均为 1817 × 866，无内嵌标题和界面。图像与声音都能移除，核心表单无需请求素材。图像缺失时沿用纯色或 Canvas 地形。避免在背景中放入账号信息或未经授权的角色、标志和截图。

## 用代码绘制物资图标

[生成脚本](../scripts/generate_items.py) 仅依赖 Python 3.10 以上的标准库。八个绘图函数分别生成电芯、中继器、导线卷、控制核心、镜片、扳手、密封箱和冷却单元。修改 PALETTE 可以改变高光和暗部色。几何坐标使用 256 × 256 视框，默认显示 96 × 96。图标内没有字体、外部图片、脚本或网络引用。

- 只做核对时运行 `python scripts/generate_items.py --check`。
- 预览改动时运行 `python scripts/generate_items.py --out ./items-test`。先在深浅背景上检查 32、48、96 像素下的轮廓。
- 确认后运行 `python scripts/generate_items.py` 更新 assets/items/ 中的八个 SVG，保留现有文件名。仓库、素材库与物资台共用这些资源。静态预览图需另行导出。

## 场景构图参考

以下提示词可用于制作构图相近的背景。

### 雪岭中继站

Wide 2.1:1 cinematic environment illustration for the header of a technical sci-fi desktop interface. Original near-future unmanned relay station on the right third of a steep dark basalt plateau, clustered slender graphite and off-white antenna masts, a single bold vertical signal-yellow equipment plate, hanging cables, fine maintenance catwalks and bridge over a vast pale misty valley. Layered alpine rock cliffs fade in atmospheric perspective toward a pearl ice-grey sky, one pale planetary crescent at upper left. Dramatic graphic silhouette, ink-fine linework, restrained painterly brushed shadows, high-end Japanese industrial concept art, windswept, distant fog. Midday light, chalk grey, muted bluish slate, warm white and very selective yellow. Deliberately quiet sky and distant mountains on left half; lower quarter dark and simple so a HUD can be overlaid later. Full bleed landscape artwork only. No people, vehicles, words, symbols, logos, UI, lettering or framing.

### 环形涡轮舱

Panoramic 2.1:1 full bleed artwork, original sci-fi industrial night environment for the background of an equipment monitor. Deep interior of an unmanned orbital power converter hall, powerful diagonal perspective looking down a dark maintenance catwalk toward a spectacular giant annular turbine suspended in the upper right third, intricate concentric pale ivory ceramic blades, black carbon structural trusses, bundled conduit, restrained signal amber strip lights on handrails that recede into depth, thin layers of silvery mist lit by cold moonlight from skylights. Gallery-quality Japanese science fiction environment painting with architectural clarity, detailed matte surfaces, clean linework. Deep slate blue-black values and very selective amber-yellow warm lighting. Left third calm, lower quarter near black. Atmospheric and functional not busy. No text, no logo, no humans, no vehicles, no weapons, no overlays, no UI, no border.
