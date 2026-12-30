#define NOMINMAX
#include <windows.h>
#include <windowsx.h>
#include <gl/GL.h>
#include "fieldfx_gl.hpp"
#include "fieldfx_d3d11.hpp"
#include "fieldfx.hpp"
#include <vector>
#include <chrono>
#include <cstdio>
#include <cmath>
using Microsoft::WRL::ComPtr;
using namespace fieldfx;
static Engine engine;
static int w=0,h=0,mode=1;
static bool motion=true,drag=false;
static HWND window;
static HDC dc;
static HGLRC rc;
static std::vector<uint8_t> rgba;
static unsigned color=0xfffa00;
static double now(){
 using namespace std::chrono;
 static const auto start=steady_clock::now();
 return duration<double,std::milli>(steady_clock::now()-start).count();
}
struct DX {
 D3D11 fx;ComPtr<ID3D11Device> dev;ComPtr<ID3D11DeviceContext> ctx;
 ComPtr<IDXGISwapChain> swap;ComPtr<ID3D11RenderTargetView> target;
 bool init(D3D_DRIVER_TYPE driver,bool offscreen){
   if(FAILED(D3D11CreateDevice(nullptr,driver,nullptr,0,nullptr,0,D3D11_SDK_VERSION,&dev,nullptr,&ctx))||!fx.init(dev.Get(),ctx.Get()))return false;
   if(offscreen)return true;
   ComPtr<IDXGIDevice> dg;ComPtr<IDXGIAdapter> ad;ComPtr<IDXGIFactory> factory;
   if(FAILED(dev.As(&dg))||FAILED(dg->GetAdapter(&ad))||FAILED(ad->GetParent(IID_PPV_ARGS(&factory))))return false;
   DXGI_SWAP_CHAIN_DESC d={};d.BufferCount=1;d.BufferDesc.Format=DXGI_FORMAT_R8G8B8A8_UNORM;
   d.BufferUsage=DXGI_USAGE_RENDER_TARGET_OUTPUT;d.OutputWindow=window;d.Windowed=TRUE;d.SampleDesc.Count=1;
   return SUCCEEDED(factory->CreateSwapChain(dev.Get(),&d,&swap))&&resize();
 }
 bool resize(){
   if(!swap)return false;
   ctx->OMSetRenderTargets(0,nullptr,nullptr);target.Reset();
   ComPtr<ID3D11Texture2D> surface;
   return SUCCEEDED(swap->ResizeBuffers(0,w,h,DXGI_FORMAT_UNKNOWN,0))&&
     SUCCEEDED(swap->GetBuffer(0,IID_PPV_ARGS(&surface)))&&
     SUCCEEDED(dev->CreateRenderTargetView(surface.Get(),nullptr,&target));
 }
 bool test(){
   D3D11_TEXTURE2D_DESC d={};d.Width=w;d.Height=h;d.MipLevels=d.ArraySize=d.SampleDesc.Count=1;
   d.Format=DXGI_FORMAT_R8G8B8A8_UNORM;d.BindFlags=D3D11_BIND_RENDER_TARGET;
   ComPtr<ID3D11Texture2D> image,read;
   if(FAILED(dev->CreateTexture2D(&d,nullptr,&image))||FAILED(dev->CreateRenderTargetView(image.Get(),nullptr,&target)))return false;
   d.BindFlags=0;d.Usage=D3D11_USAGE_STAGING;d.CPUAccessFlags=D3D11_CPU_ACCESS_READ;
   if(FAILED(dev->CreateTexture2D(&d,nullptr,&read)))return false;
   const float black[4]={};ctx->ClearRenderTargetView(target.Get(),black);
   if(!fx.draw(engine.get(),100,target.Get()))return false;
   ctx->CopyResource(read.Get(),image.Get());D3D11_MAPPED_SUBRESOURCE m={};
   if(FAILED(ctx->Map(read.Get(),0,D3D11_MAP_READ,0,&m)))return false;
   int lit=0;
   for(int y=0;y<h;y++)for(int x=0;x<w;x++)lit+=((uint8_t*)m.pData)[y*m.RowPitch+x*4]>15;
   ctx->Unmap(read.Get(),0);return lit>100&&lit<5000;
 }
} dx;
static bool initGL(){
 PIXELFORMATDESCRIPTOR p={};p.nSize=sizeof p;p.nVersion=1;
 p.dwFlags=PFD_DRAW_TO_WINDOW|PFD_SUPPORT_OPENGL|PFD_DOUBLEBUFFER;p.iPixelType=PFD_TYPE_RGBA;p.cColorBits=32;
 int id=ChoosePixelFormat(dc,&p);
 if(!id||!SetPixelFormat(dc,id,&p))return false;
 rc=wglCreateContext(dc);return rc&&wglMakeCurrent(dc,rc);
}
static void paint(){
 if(!dc||!w||!h)return;
 auto t=now();
 if(mode==2&&dx.target){
   const float base[]={.09f,.098f,.11f,1};
   dx.ctx->ClearRenderTargetView(dx.target.Get(),base);
   if(dx.fx.draw(engine.get(),t,dx.target.Get())&&SUCCEEDED(dx.swap->Present(1,0)))return;
   mode=1;
 }
 if(mode==3&&rc){
   glClearColor(.09f,.098f,.11f,1);glClear(GL_COLOR_BUFFER_BIT);
   if(gl_draw(engine.get(),t)){SwapBuffers(dc);return;}
   mode=1;
 }
 if(!engine.draw(t,rgba.data(),rgba.size()))return;
 for(size_t i=0;i<rgba.size();i+=4){
   auto* p=&rgba[i];int a=255-p[3];std::swap(p[0],p[2]);
   for(int k=0;k<3;k++)p[k]+=uint8_t((27-k*2)*a/255);
 }
 BITMAPINFO bmi={};auto& b=bmi.bmiHeader;b.biSize=sizeof b;b.biWidth=w;b.biHeight=-h;b.biPlanes=1;b.biBitCount=32;
 SetDIBitsToDevice(dc,0,0,w,h,0,0,0,h,rgba.data(),&bmi,DIB_RGB_COLORS);
}
static void reset(HWND hwnd){
 if(GetCapture()==hwnd)ReleaseCapture();
 drag=false;engine.clear();KillTimer(hwnd,1);InvalidateRect(hwnd,nullptr,FALSE);
}
static LRESULT CALLBACK proc(HWND hwnd,UINT msg,WPARAM key,LPARAM pos){
 switch(msg){
 case WM_SIZE:
   reset(hwnd);w=LOWORD(pos);h=HIWORD(pos);
   if(!engine.resize(w,h)||size_t(w)*h>32000000){w=h=0;return 0;}
   rgba.resize(size_t(w)*h*4);if(dx.swap&&!dx.resize())mode=1;return 0;
 case WM_LBUTTONDOWN:case WM_MOUSEMOVE:case WM_LBUTTONUP:{
   if(msg==WM_LBUTTONDOWN){SetCapture(hwnd);drag=true;}
   int e=msg==WM_LBUTTONDOWN?FFX_DOWN:msg==WM_MOUSEMOVE?FFX_MOVE:FFX_UP;
   engine.input(e,1,GET_X_LPARAM(pos),GET_Y_LPARAM(pos),now());
   if(msg==WM_LBUTTONUP){drag=false;ReleaseCapture();}
   if(engine.active()){SetTimer(hwnd,1,16,nullptr);InvalidateRect(hwnd,nullptr,FALSE);}
   return 0;
 }
 case WM_CAPTURECHANGED:if(drag)reset(hwnd);return 0;
 case WM_KILLFOCUS:reset(hwnd);return 0;
 case WM_KEYDOWN:
   if(key==VK_ESCAPE){reset(hwnd);return 0;}
   if(key==VK_SPACE)motion=!motion;
   if(key>='1'&&key<='3')color=key=='1'?0xfffa00:key=='2'?0xffb940:0xff8030;
   if(key==VK_F1)mode=1;
   if(key==VK_F2||key==VK_F4){
     dx=DX{};
     mode=dx.init(key==VK_F2?D3D_DRIVER_TYPE_HARDWARE:D3D_DRIVER_TYPE_WARP,false)?2:1;
   }
   if(key==VK_F3)mode=(rc||initGL())?3:1;
   engine.options(color,motion);reset(hwnd);return 0;
 case WM_TIMER:InvalidateRect(hwnd,nullptr,FALSE);return 0;
 case WM_PAINT:{
   PAINTSTRUCT ps;BeginPaint(hwnd,&ps);paint();EndPaint(hwnd,&ps);
   if(!engine.active())KillTimer(hwnd,1);
   return 0;
 }
 case WM_CLOSE:PostQuitMessage(0);return 0;
 }
 return DefWindowProcW(hwnd,msg,key,pos);
}
int WINAPI wWinMain(HINSTANCE inst,HINSTANCE,PWSTR args,int show){
 SetProcessDPIAware();WNDCLASSW wc={};wc.lpfnWndProc=proc;wc.hInstance=inst;wc.lpszClassName=L"FieldFX";
 wc.style=CS_OWNDC;wc.hCursor=LoadCursor(nullptr,IDC_ARROW);RegisterClassW(&wc);
 window=CreateWindowW(wc.lpszClassName,L"FieldFX   |   F1 CPU    F2 D3D11    F3 GL    F4 WARP    1-3 色彩    Space 开关    Esc 清空",WS_OVERLAPPEDWINDOW,
 CW_USEDEFAULT,CW_USEDEFAULT,880,520,nullptr,nullptr,inst,nullptr);
 if(!window)return 1;
 dc=GetDC(window);RECT rect;GetClientRect(window,&rect);SendMessage(window,WM_SIZE,0,MAKELPARAM(rect.right,rect.bottom));
 int result=0;
 if(*args){
   engine.input(FFX_DOWN,0,w/2,h/2,0);engine.input(FFX_UP,0,0,0,10);
   if(!wcscmp(args,L"--gl")){
     if(!initGL())result=77;
     else{
       glClearColor(0,0,0,1);glClear(GL_COLOR_BUFFER_BIT);
       if(!gl_draw(engine.get(),100))result=2;
       glReadPixels(0,0,w,h,GL_RGBA,GL_UNSIGNED_BYTE,rgba.data());
       int lit=0;for(size_t i=0;i<rgba.size();i+=4)lit+=rgba[i]>15;
       if(lit<100||lit>5000)result=3;
     }
   }else{
     bool hw=!wcscmp(args,L"--hardware");
     if(!dx.init(hw?D3D_DRIVER_TYPE_HARDWARE:D3D_DRIVER_TYPE_WARP,true))result=hw?77:4;
     else if(!dx.test())result=5;
   }
 }else{
   ShowWindow(window,show);MSG m;
   while(GetMessage(&m,nullptr,0,0)>0){TranslateMessage(&m);DispatchMessage(&m);}
 }
 dx=DX{};if(rc){wglMakeCurrent(nullptr,nullptr);wglDeleteContext(rc);}
 ReleaseDC(window,dc);DestroyWindow(window);return result;
}
