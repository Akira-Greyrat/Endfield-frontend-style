![Endfield Frontend Style](docs/media/banner.png)

<p align="center">
  <a href="README.md">简体中文</a> &nbsp; / &nbsp;
  <a href="README.ja.md">日本語</a> &nbsp; / &nbsp;
  <a href="README.en.md">English</a>
</p>

# 终末地前端风格

一套受《明日方舟：终末地》启发的非官方界面工具包。可以让 Codex 用它改造已有应用，也可以直接取用 CSS、原生 JavaScript、SVG 素材和 C/C++ 指针特效库。

**[下载源码 ZIP](https://github.com/Akira-Greyrat/Endfield-frontend-style/archive/refs/heads/main.zip)**　·　[Skill 入口](SKILL.md)　·　[设计规范](references/design-system.md)　·　[原生 DLL 视频](docs/media/fieldfx.mp4)

## 原生 DLL 实际渲染预览

[![FieldFX 原生渲染。三次点击依次扩散，中央长按环蓄力，拖尾沿曲线移动。](docs/media/fieldfx.gif)](docs/media/fieldfx.mp4)

**[查看 MP4 原片](docs/media/fieldfx.mp4)**　·　[下载视频](https://github.com/Akira-Greyrat/Endfield-frontend-style/raw/refs/heads/main/docs/media/fieldfx.mp4)　·　[复现脚本](scripts/render_fieldfx.py)

视频由 Windows x64 的 `fieldfx_c.dll` 逐帧生成。Python 送入指针坐标和时间，DLL 用 CPU 绘制并合成透明图层，FFmpeg 编码为 **900 × 400、60 fps、6 秒**的无声 MP4。上方动图取自同一段视频，帧率为 25 fps。

每两秒切换一次配色。单击触发六边形准星和双环，按住一秒蓄满刻度，移动时保留 240 ms 的轨迹。输入只来自宿主窗口。

## 北岭开屏

[![山脊扫描、准星锁定、字标展开与斜切揭幕](docs/media/splash.gif)](docs/media/splash.mp4)

**[观看开屏视频 · 1080p / 60 fps](docs/media/splash.mp4)** · [接入与定制](references/splash.md) · [开屏脚本](assets/endfield-splash.js)

解压后打开[巡检模板](templates/survey/index.html)，点击顶栏的播放键体验 **4.5 秒**开屏。按 Esc 或点击「跳过」即可进入地图。地址末尾加 `?splash=1` 自动播放，改为 `?splash=orange` 切换暖橙。系统开启减少动态效果时，页面直接显示地图。

## 先试一个页面

解压后直接打开 [场景对照](examples/surfaces.html)，用同一幅图比较桌面、官网、游戏、云游戏入口和宣传版式。网页示例无需安装 npm 依赖。GitHub 中的 HTML 链接指向源码，在本机可用以下命令预览。

```sh
git clone https://github.com/Akira-Greyrat/Endfield-frontend-style.git endfield-frontend-style
cd endfield-frontend-style
python -m http.server 8765 --bind 127.0.0.1
```

启动后打开 [场景对照](http://127.0.0.1:8765/examples/surfaces.html)、[动效实验室](http://127.0.0.1:8765/examples/motion-lab.html) 或 [远境物资台](http://127.0.0.1:8765/examples/field-stock/)。示例界面和详细设计文档以中文为主。

### 在 Codex 中使用

将包含 [SKILL.md](SKILL.md) 的仓库根目录放到 `~/.codex/skills/endfield-frontend-style/`。Windows 对应 `%USERPROFILE%\.codex\skills\endfield-frontend-style`。保留目录结构，在新会话里试试这条指令。

> 用 $endfield-frontend-style 改造当前应用的设置页。保留表单逻辑和快捷键，采用深色侧栏、浅色工作区、信号黄选中项和轻量动效。让键盘焦点在选中项上仍然清晰。

手动接入时，给目标区域添加 `.ef`，先加载 [基础 CSS](assets/endfield.css)，再按需引入[扩展控件](assets/endfield-ui.css)与[交互脚本](assets/endfield-ui.js)。参考[接入指南](references/integration.md)。

## 界面与动效

![17 条动效时间轴的采样帧。最后一格是静态地形。](examples/motion-preview.png)

[动效实验室](examples/motion-lab.html)可以暂停、拖动、慢放和重播 **17 条时间轴**。试着在 360 ms 前后切换 HUD 读数，或提前松开长按按钮观察回退。系统开启减少动态效果时仍可手动查看各帧。

| 示例 | 可以试什么 |
|---|---|
| [桌面方案](examples/demo.html) | 预览 CPU、网络和电量读数，切换背景，播放启动演出 |
| [组件样式](examples/variants-lab.html) | 输入校验、复选框半选、确认弹窗和任务取消 |
| [场景对照](examples/surfaces.html) | 比较五种版式、三套配色和明暗主题 |
| [动效实验室](examples/motion-lab.html) | 观察章节入场、候选揭示、滑动指示与长按反馈 |
| [物资仓库](examples/depot.html) | 方向键选物资，比较两种确认框，刷新后恢复示例库存 |
| [专注计时](examples/focus.html) | 用 10 秒试用验证暂停和恢复，导出完成记录 |
| [标志工坊](examples/brand-lab.html) | 编辑中英文标题，导出透明 SVG 或两倍 PNG |
| [素材库](examples/media-lab.html) | 查看两幅场景、26 个功能图标、8 种指针，试听 7 段音效 |

## 桌面标题与点击反馈

![窗口字标、双行标题和三套配色](docs/media/desktop-title.png)

在[桌面模板](templates/desktop-title/index.html)中切换配色，打开弹窗后点击「试按」查看六角准星。可分别接入[标题样式](assets/endfield-desktop.css)和[点击脚本](assets/endfield-click.js)。

## v1.4.0 · 北岭巡检 · 桌面与移动端

[打开离线模板](templates/survey/index.html)　·　[组件与跨端接入](references/responsive.md)　·　[六套明暗配色参数](assets/tokens.json)

![北岭巡检的程序化等高线和站点顺序](docs/media/survey.png)

选择 **05 风机平台**，加入路线，再提前一站。地图、站间直线距离和累计上升会同步更新。窄屏从底部打开详情，桌面使用侧栏。可导出 CSV。地形与站点都是模拟数据。

## 远境物资台

[独立应用](examples/field-stock/index.html)提供 **8 类、72 种示例物资**和一册空白个人账本。搜索 `A01`，选择出库，再粘贴下面三行。

```text
A01,2
A01,1
B02,4
```

预览会把 A01 合并为 3 件。任一行库存不足，整单都不会写入。提交后可在流水里冲销最新单据，或导出 CSV 报表。

**数据仅保存在当前浏览器。** 请使用一个标签页编辑，移动目录、改变端口或清理浏览器数据前先导出 JSON 备份。[使用说明](examples/field-stock/README.md) · [账本逻辑](examples/field-stock/ledger.js)

![用代码生成的八种工业物资，下方展示深浅底小图标](examples/items-preview.png)

八张透明 SVG 由 [Python 标准库脚本](scripts/generate_items.py) 绘制。执行 `python scripts/generate_items.py --out ./items-test` 可在新目录生成一套图标。配色、铜线绕组、芯片引脚和扇叶均可直接改代码。

## 构建 FieldFX

需要 CMake 3.21+、C 和 C++17 编译器。Windows 演示使用 MSVC 和 Windows SDK。仓库提供源码，下面的命令从仓库根目录构建、测试并安装到本地 `sdk/`。

```sh
cmake -S assets/FieldFX -B build/fieldfx -DCMAKE_BUILD_TYPE=Release -DFFX_SHARED=ON -DFFX_EXAMPLES=ON -DFFX_TESTS=ON
cmake --build build/fieldfx --config Release
ctest --test-dir build/fieldfx -C Release --output-on-failure
cmake --install build/fieldfx --config Release --prefix sdk
```

Windows 下运行 `sdk/bin/fieldfx_demo.exe`，用 **F1 / F2 / F3 / F4** 依次选择 CPU、D3D11 硬件、OpenGL 兼容管线和 WARP。数字键 1–3 切换配色，空格开关特效，Esc 清空画面。

用 Python 3 和支持 libx264 的 FFmpeg 复现上方视频。输出文件需使用新文件名。

```sh
python scripts/render_fieldfx.py sdk/bin/fieldfx_c.dll preview.mp4
```

[构建与 API](assets/FieldFX/README.md) · [C 接口](assets/FieldFX/include/fieldfx.h) · [C++ 封装](assets/FieldFX/include/fieldfx.hpp) · [原生集成指南](references/native-click.md)

## 检查资源和账本

使用 Python 3.10+ 和 Node.js 运行以下检查。浏览示例本身无需 Node.js。

```sh
python scripts/validate_assets.py
python scripts/generate_items.py --check
python scripts/export_tokens.py --check
node scripts/contours.test.cjs
node examples/field-stock/ledger.test.cjs
```

## 许可

本项目为非官方社区项目，采用 [GNU AGPL v3](LICENSE)。

[素材索引](references/assets.md) · [音效接入与替换](references/audio.md)
