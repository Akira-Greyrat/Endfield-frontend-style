#pragma once
#include "fieldfx.h"
#include <d3d11.h>
#include <wrl/client.h>
namespace fieldfx {
// Use a dedicated context or restore host state after drawing.
class D3D11 {
  template<class T> using Ptr=Microsoft::WRL::ComPtr<T>;
  Ptr<ID3D11Device> device;Ptr<ID3D11DeviceContext> dc;
  Ptr<ID3D11VertexShader> vs;Ptr<ID3D11PixelShader> ps;
  Ptr<ID3D11InputLayout> layout;Ptr<ID3D11BlendState> blend;Ptr<ID3D11RasterizerState> raster;
  Ptr<ID3D11Buffer> vertices;
public:
  bool init(ID3D11Device* dev,ID3D11DeviceContext* context);
  bool draw(ffx_context* fx,double ms,ID3D11RenderTargetView* target);
};
}
