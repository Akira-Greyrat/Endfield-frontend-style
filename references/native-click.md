# 原生端点击与拖尾

先决定是否需要原生库。普通网页和 WebView 内部效果使用 [Web 指针层](pointer-effects.md)。已有窗口渲染循环、需要透明位图或者通过 FFI 调用时选择 [FieldFX](../assets/FieldFX/README.md)。每个宿主只启用一条输入反馈路径。

| 宿主 | 最小接入 |
|---|---|
| Win32、Qt、游戏窗口 | [C++ 管理类](../assets/FieldFX/include/fieldfx.hpp)，接入窗口现有鼠标、触控和焦点消息 |
| C、Rust、C#、Python | [C ABI](../assets/FieldFX/include/fieldfx.h)，按实际指针大小声明 size_t。创建和销毁由同一库负责 |
| 像素位图或自动截图 | [CPU 示例](../assets/FieldFX/examples/snapshot.c)，透明输出与业务背景合成 |
| Windows GPU | [D3D11](../assets/FieldFX/include/fieldfx_d3d11.hpp)、[OpenGL 兼容管线](../assets/FieldFX/include/fieldfx_gl.hpp)，见[窗口示例](../assets/FieldFX/examples/win32.cpp) |

## 接入顺序

1. 建立上下文并设置逻辑窗口尺寸及像素缩放。使用原生物理输入时统一先换算成逻辑坐标。为窗口选择与表面有对比的颜色，深色背景可用 0xFFFA00，白底可用 0x6B5D00。
2. 仅在本应用接收到指针事件时提交样本。覆盖层不拦截原点击。事件和渲染共用一个单调时钟。手势取消、系统减少动态效果或窗口失焦时清除残留。
3. 业务命中检测与提交由宿主负责。GPU 在场景之后、最终呈现之前绘制。CPU 路径在活动时逐帧更新，注意 RGBA 与 Windows BGRA 的顺序差异。
4. 在 DPI 变化、窗口缩放、失焦、触摸取消和关闭效果时实测。最小化时暂停计时，恢复后刷新尺寸。关闭窗口先停止绘制再销毁上下文。

项目源码不依赖预编译包。Windows x64 以外环境可先编译纯 CPU 核心并运行 C 测试，按目标 SDK 调整宿主绘制。
