#pragma once
#include "fieldfx.h"
#include <memory>
#include <new>
namespace fieldfx {
class Engine {
  std::unique_ptr<ffx_context,decltype(&ffx_destroy)> p{ffx_create(),ffx_destroy};
public:
  Engine(){ if(!p) throw std::bad_alloc(); }
  ffx_context* get() const {return p.get();}
  bool resize(int w,int h,double scale=1){return ffx_resize(get(),w,h,scale)!=0;}
  bool input(int event,unsigned id,double x,double y,double ms){return ffx_pointer(get(),event,id,x,y,ms)!=0;}
  void options(unsigned rgb,bool enabled=true,bool reduced=false,bool trails=true){
    ffx_options(get(),rgb,enabled,reduced,trails);
  }
  void clear(){ffx_clear(get());}
  bool active() const {return ffx_active(get())!=0;}
  bool draw(double t,uint8_t* out,size_t bytes,size_t stride=0){
    return ffx_render(get(),t,out,bytes,stride)!=0;
  }
};
}
