#include "fieldfx_d3d11.hpp"
#include <d3dcompiler.h>
#include <cstring>
namespace fieldfx {
bool D3D11::init(ID3D11Device* dev,ID3D11DeviceContext* context){
 if(!dev||!context)return false;
 *this=D3D11{};device=dev;dc=context;
 const char shader[]=R"(
 struct O {float4 pos:SV_POSITION;float4 color:COLOR0;};
 O vert(float2 p:POSITION,float4 c:COLOR0){O o;o.pos=float4(p,0,1);o.color=c;return o;}
 float4 frag(O o):SV_TARGET{return o.color;}
 )";
 Ptr<ID3DBlob> v,p;
 if(FAILED(D3DCompile(shader,sizeof(shader)-1,nullptr,nullptr,nullptr,"vert","vs_4_0",0,0,&v,nullptr))||
    FAILED(D3DCompile(shader,sizeof(shader)-1,nullptr,nullptr,nullptr,"frag","ps_4_0",0,0,&p,nullptr)))return false;
 D3D11_INPUT_ELEMENT_DESC desc[]={
  {"POSITION",0,DXGI_FORMAT_R32G32_FLOAT,0,0,D3D11_INPUT_PER_VERTEX_DATA,0},
  {"COLOR",0,DXGI_FORMAT_R32G32B32A32_FLOAT,0,8,D3D11_INPUT_PER_VERTEX_DATA,0}};
 if(FAILED(dev->CreateVertexShader(v->GetBufferPointer(),v->GetBufferSize(),nullptr,&vs))||
    FAILED(dev->CreatePixelShader(p->GetBufferPointer(),p->GetBufferSize(),nullptr,&ps))||
    FAILED(dev->CreateInputLayout(desc,2,v->GetBufferPointer(),v->GetBufferSize(),&layout)))return false;
 D3D11_BLEND_DESC bd={};auto& b=bd.RenderTarget[0];
 b.BlendEnable=TRUE;b.SrcBlend=b.SrcBlendAlpha=D3D11_BLEND_ONE;
 b.DestBlend=b.DestBlendAlpha=D3D11_BLEND_INV_SRC_ALPHA;
 b.BlendOp=b.BlendOpAlpha=D3D11_BLEND_OP_ADD;b.RenderTargetWriteMask=D3D11_COLOR_WRITE_ENABLE_ALL;
 D3D11_RASTERIZER_DESC rd={};rd.FillMode=D3D11_FILL_SOLID;rd.CullMode=D3D11_CULL_NONE;rd.DepthClipEnable=TRUE;
 D3D11_BUFFER_DESC vb={};vb.ByteWidth=32000*sizeof(ffx_vertex);vb.Usage=D3D11_USAGE_DYNAMIC;
 vb.BindFlags=D3D11_BIND_VERTEX_BUFFER;vb.CPUAccessFlags=D3D11_CPU_ACCESS_WRITE;
 return SUCCEEDED(dev->CreateBlendState(&bd,&blend))&&SUCCEEDED(dev->CreateRasterizerState(&rd,&raster))&&
        SUCCEEDED(dev->CreateBuffer(&vb,nullptr,&vertices));
}
bool D3D11::draw(ffx_context* fx,double ms,ID3D11RenderTargetView* target){
 const ffx_vertex* src;size_t n;int w,h;
 if(!target||!vertices||!ffx_size(fx,&w,&h)||!ffx_mesh(fx,ms,&src,&n)||n>32000)return false;
 if(n==0)return true;
 D3D11_MAPPED_SUBRESOURCE map={};
 if(FAILED(dc->Map(vertices.Get(),0,D3D11_MAP_WRITE_DISCARD,0,&map)))return false;
 std::memcpy(map.pData,src,n*sizeof(*src));dc->Unmap(vertices.Get(),0);
 UINT stride=sizeof(*src),offset=0;ID3D11Buffer* vb=vertices.Get();
 D3D11_VIEWPORT vp={0,0,float(w),float(h),0,1};
 dc->RSSetViewports(1,&vp);dc->RSSetState(raster.Get());dc->OMSetRenderTargets(1,&target,nullptr);
 dc->OMSetBlendState(blend.Get(),nullptr,0xffffffff);dc->IASetInputLayout(layout.Get());
 dc->IASetPrimitiveTopology(D3D11_PRIMITIVE_TOPOLOGY_TRIANGLELIST);
 dc->IASetVertexBuffers(0,1,&vb,&stride,&offset);
 dc->VSSetShader(vs.Get(),nullptr,0);dc->PSSetShader(ps.Get(),nullptr,0);
 dc->Draw(UINT(n),0);return true;
}
}
