# FieldFX 1.3 · 应用内指针特效

C++17 实现，公开 C 接口和 C++ 管理类。使用宿主的窗口内坐标和毫秒时钟，生成准星、刻度、移动拖尾与蓄力圈。没有全局输入监听、桌面抓取、外部纹理或浏览器依赖。

## Windows 预编译版

进入预编译包的 bin 目录，运行 fieldfx_demo.exe。在窗口中移动、单击或按住鼠标。按 F1 使用 CPU，F2 尝试硬件 D3D11，F3 尝试 WGL，F4 使用 D3D11 WARP。数字键 1 / 2 / 3 切配色，空格切换特效，Esc 清空，关闭窗口退出。默认 CPU，后端不可用时可切回 F1。窗口仅绘制演示效果，不会改变系统指针。

Windows x64 Release 使用 MSVC 动态运行库，系统需有对应的 Visual C++ x64 运行时。bin/fieldfx_c.dll 提供 C ABI，lib/fieldfx_c.lib 是 DLL 导入库，lib/fieldfx.lib 是核心静态库。只有 C ABI 用于跨编译器调用。GPU 适配器使用 C++ 头文件，D3D11 需额外链接 fieldfx_d3d11.lib、d3d11、dxgi、d3dcompiler，WGL 需 opengl32。预编译产物未签名。

## 源码构建

在包含 CMakeLists.txt 的源目录运行。需要 CMake 3.21+ 与支持 C++17 的编译器。Windows 使用 Visual Studio 开发环境或 MSVC + Ninja。

```sh
cmake -S . -B build -DCMAKE_BUILD_TYPE=Release -DFFX_SHARED=ON -DFFX_TESTS=ON -DFFX_EXAMPLES=ON
cmake --build build --config Release
ctest --test-dir build -C Release --output-on-failure
cmake --install build --config Release --prefix ./sdk
```

默认独立构建启用测试、动态库和示例。用 add_subdirectory 集成时默认只建静态库及 Windows MSVC 的 D3D11 适配器。预编译使用 find_package(FieldFX CONFIG REQUIRED)，令 CMAKE_PREFIX_PATH 指向安装目录。目标名为 FieldFX::fieldfx、FieldFX::fieldfx_c、FieldFX::fieldfx_d3d11。只链接一种核心形式。运行 fieldfx_snapshot.exe frame.ppm 可在当前目录写入一帧。

## C++ 接入

```cpp
#include <fieldfx.hpp>
#include <vector>

fieldfx::Engine engine;
engine.resize(640,360,1.5);
engine.options(0xfffa00,true,false,true);
engine.input(FFX_DOWN,1,120,80,0);
engine.input(FFX_UP,1,120,80,12);
int w,h;
ffx_size(engine.get(),&w,&h);
std::vector<uint8_t> layer(size_t(w)*h*4);
engine.draw(100,layer.data(),layer.size());
```

示例片段放入函数中执行。返回 0 表示输入无效或绘制失败。生产代码逐次检查返回值。

- 每窗口一个上下文，单线程调用。FFX_DOWN 表示按下，MOVE 接拖尾，UP 释放，CANCEL 取消指定指针。最多 8 个按住事件，12 个点击和 96 个轨迹样本。连续 MOVE 是悬停轨迹，关闭 trails 可禁用。蓄力 1 秒后保持满圈至抬起，不代替业务确认。
- 提交相同单调时钟上的毫秒数，允许同一时间重复采样。点按 420 ms 后消失，轨迹保留 240 ms。失焦清空，尺寸变化后重设。缩放为 0.25–8 倍，物理边长上限 16384，实际值向上取整。宿主需根据内存预算选择更低限制。
- ffx_render 写入顶行优先的预乘 RGBA8，stride 为字节数，0 表示紧排。容量至少为 (h−1)×stride+w×4。ffx_over 将独立的预乘图层以 source-over 合成到不透明 RGBA8 背景，两个缓冲不能重叠。调用方负责释放缓冲区。关闭特效或失焦后再画一帧透明层，避免残影。
- ffx_active 在绘制时清理过期效果，过期帧绘制完可停止时钟。ffx_mesh 提供 NDC 三角形顶点，位置后是预乘颜色。返回内存归上下文，下一次写操作前使用。GPU 混合使用 ONE 与 ONE_MINUS_SRC_ALPHA。
- GPU 适配器直接修改渲染状态，调用方负责清空目标、保存恢复状态和 Present。OpenGL 使用兼容上下文固定管线，需在包含 fieldfx_gl.hpp 前加载 GL 接口，禁用不相关的客户数组与缓冲绑定。无核心模式或 GLES 适配器。D3D11 使用着色器模型 4 的顶点和像素着色器，示例使用独立上下文。
- tests/core.c 检查 C 和 DLL 调用、步幅、容量、取消、超限、过期、静态模式和重复采样。Windows 自动测试通过隐藏窗口和离屏目标读回实际像素，设备不可用时标为跳过。兼容性以目标设备实测为准。
