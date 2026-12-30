#include "fieldfx.h"
#include <cmath>
#include <algorithm>
#include <vector>
#include <new>
#include <cstring>
namespace {
struct Point { double x,y,t; unsigned id; bool start; };
constexpr double turn=6.283185307179586;
bool time_ok(double t){return std::isfinite(t)&&t>=0;}
double clamp(double v){return std::clamp(v,0.,1.);}
}
struct ffx_context {
 int w=640,h=360;double d=1,last=0;
 uint32_t color=0xfffa00;bool on=true,trail=true;
 std::vector<Point> taps,points,held;
 std::vector<ffx_vertex> mesh;
 ffx_context(){taps.reserve(12);points.reserve(96);held.reserve(8);mesh.reserve(32000);}
 void expire(double t){
   last=t;
   auto trim=[&](auto& v,double limit){
     v.erase(std::remove_if(v.begin(),v.end(),[&](auto& p){return t-p.t>=limit;}),v.end());
   };
   trim(taps,420);trim(points,240);
 }
 void stroke(double x,double y,double u,double v,double width,double alpha){
   const double len=std::hypot(u-x,v-y);
   if(len<.001||alpha<=0)return;
   const double dx=(y-v)/len,dy=(u-x)/len;
   auto vertex=[&](double a,double b,double s,double opacity){
     const float k=float(opacity);
     mesh.push_back({float(2*(a+dx*s)*d/w-1),float(1-2*(b+dy*s)*d/h),
       ((color>>16)&255)*k/255,((color>>8)&255)*k/255,(color&255)*k/255,k});
   };
   auto band=[&](double a,double b,double k,double j){
     vertex(x,y,a,k);vertex(u,v,a,k);vertex(x,y,b,j);
     vertex(u,v,a,k);vertex(u,v,b,j);vertex(x,y,b,j);
   };
   double half=width*.5,edge=1/d;
   band(-half,half,alpha,alpha);
   band(-half-edge*2,-half,0,alpha*.4);
   band(half,half+edge*2,alpha*.4,0);
 }
 void shape(const Point& p,double a,double b,double r,double s,double width,double alpha){
   stroke(p.x+cos(a)*r,p.y+sin(a)*r,p.x+cos(b)*s,p.y+sin(b)*s,width,alpha);
 }
 void build(double t){
   expire(t);mesh.clear();
   for(size_t i=0;i<points.size();++i){
     const auto& p=points[i]; if(p.start)continue;
     for(size_t j=i;j--;){
       const auto& a=points[j]; if(a.id!=p.id)continue;
       const double f=1-(t-a.t)/240;
       if(p.t-a.t<100) stroke(a.x,a.y,p.x,p.y,2.6*f,f*.9);
       break;
     }
   }
   for(auto& p:taps){
     double k=(t-p.t)/420,e=1-pow(1-k,3),r=7+33*e,f=pow(1-k,1.35);
     for(int i=0;i<6;++i){
       double a=i*turn/6+.24*k;
       shape(p,a,a+turn/6,r,r,1.45,f);
       shape(p,a,a,r-6,r+5,2.3,f);
       shape(p,a+.15,a+.15,r+4+e*(4+4*(i%2)),r+7+e*(4+4*(i%2)),2,f);
     }
     for(int i=0;i<32;++i)shape(p,i*turn/32,(i+1)*turn/32,4+e*18,4+e*18,1,f*.65);
   }
   for(auto& p:held){
     double q=clamp((t-p.t)/1000);
     for(int i=0;i<48&&i<q*48;++i){
       double a=i*turn/48-turn/4;shape(p,a,a+.09,24,24,2.6,.9);
     }
   }
 }
};
extern "C" {
unsigned ffx_version(){return 0x010300;}
ffx_context* ffx_create(){try{return new ffx_context;}catch(...){return nullptr;}}
void ffx_destroy(ffx_context* c){delete c;}
void ffx_clear(ffx_context* c){
 if(c){c->taps.clear();c->points.clear();c->held.clear();c->mesh.clear();c->last=0;}
}
void ffx_options(ffx_context* c,uint32_t rgb,int enabled,int reduced,int trails){
 if(!c)return;
 c->color=rgb&0xffffff;c->on=enabled&&!reduced;c->trail=trails!=0;
 if(!c->on)ffx_clear(c);else if(!trails)c->points.clear();
}
int ffx_resize(ffx_context* c,int w,int h,double d){
 if(!c||w<=0||h<=0||!std::isfinite(d)||d<.25||d>8||w*d>16384||h*d>16384)return 0;
 c->w=int(ceil(w*d));c->h=int(ceil(h*d));c->d=d;ffx_clear(c);return 1;
}
int ffx_size(const ffx_context* c,int* w,int* h){if(!c||!w||!h)return 0;*w=c->w;*h=c->h;return 1;}
int ffx_active(const ffx_context* c){return c&&(!c->taps.empty()||!c->points.empty()||!c->held.empty());}
int ffx_pointer(ffx_context* c,int kind,unsigned id,double x,double y,double t){
 if(!c||kind<0||kind>FFX_CANCEL||!time_ok(t)||t<c->last||!std::isfinite(x)||!std::isfinite(y)||fabs(x)>65536||fabs(y)>65536)return 0;
 if(!c->on)return 1;
 c->expire(t);
 auto same=[&](auto& p){return p.id==id;};
 auto& held=c->held;
 auto it=std::find_if(held.begin(),held.end(),same);
 if(kind==FFX_CANCEL||kind==FFX_UP){
   if(it!=held.end())held.erase(it);
   if(kind==FFX_CANCEL){
     for(auto* v:{&c->points,&c->taps})v->erase(std::remove_if(v->begin(),v->end(),same),v->end());
   }
   return 1;
 }
 Point p{x,y,t,id,kind==FFX_DOWN};
 if(kind==FFX_DOWN){
   if(it!=held.end())held.erase(it);
   if(held.size()>=8)return 0;
   held.push_back(p);
   if(c->taps.size()==12)c->taps.erase(c->taps.begin());
   c->taps.push_back(p);
 }else if(it!=held.end()){it->x=x;it->y=y;}
 if(c->trail){
   auto& v=c->points;
   if(v.size()==96)v.erase(v.begin());
   v.push_back(p);
 }
 return 1;
}
int ffx_mesh(ffx_context* c,double t,const ffx_vertex** v,size_t* n){
 if(!c||!v||!n||!time_ok(t)||t<c->last)return 0;
 try{c->build(t);}catch(...){ffx_clear(c);return 0;}
 *v=c->mesh.data();*n=c->mesh.size();return 1;
}
}
namespace {
bool layout(const ffx_context* c,const void* p,size_t cap,size_t& stride){
 if(!c||!p)return false;
 size_t row=size_t(c->w)*4;
 if(!stride)stride=row;
 return cap>=row&&stride>=row&&size_t(c->h-1)<=(cap-row)/stride;
}
void triangle(const ffx_context& c,ffx_vertex a,ffx_vertex b,ffx_vertex d,uint8_t* pix,size_t stride){
 for(auto* v:{&a,&b,&d}){v->x=(v->x+1)*.5f*c.w;v->y=(1-v->y)*.5f*c.h;}
 auto cross=[](auto m,auto n,float x,float y){return (n.x-m.x)*(y-m.y)-(n.y-m.y)*(x-m.x);};
 float area=cross(a,b,d.x,d.y);
 if(fabs(area)<1e-6)return;
 if(area<0){std::swap(b,d);area=-area;}
 int l=std::max(0,int(floor(std::min({a.x,b.x,d.x})))),r=std::min(c.w,int(ceil(std::max({a.x,b.x,d.x}))));
 int top=std::max(0,int(floor(std::min({a.y,b.y,d.y})))),bot=std::min(c.h,int(ceil(std::max({a.y,b.y,d.y}))));
 for(int y=top;y<bot;y++)for(int x=l;x<r;x++){
   float u=cross(b,d,x+.5f,y+.5f),v=cross(d,a,x+.5f,y+.5f),w=cross(a,b,x+.5f,y+.5f);
   if(u<0||v<0||w<0)continue;
   auto* out=pix+stride*y+4*x;
   float opacity=std::clamp((a.a*u+b.a*v+d.a*w)/area,0.f,1.f);
   for(int i=0;i<4;++i){
     unsigned channel=i==3?255:((c.color>>(16-8*i))&255);
     out[i]=uint8_t(out[i]*(1-opacity)+channel*opacity+.5f);
   }
 }
}
}
extern "C" int ffx_render(ffx_context* c,double t,uint8_t* p,size_t n,size_t stride){
 const ffx_vertex* v;size_t count;
 if(!layout(c,p,n,stride)||!ffx_mesh(c,t,&v,&count))return 0;
 for(int y=0;y<c->h;++y)std::memset(p+y*stride,0,c->w*4);
 for(size_t i=0;i<count;i+=3)triangle(*c,v[i],v[i+1],v[i+2],p,stride);
 return 1;
}
extern "C" int ffx_over(const ffx_context* c,uint8_t* dst,size_t cap,size_t ds,const uint8_t* p,size_t n,size_t s){
 if(!layout(c,dst,cap,ds)||!layout(c,p,n,s)||dst==p)return 0;
 for(int y=0;y<c->h;y++)for(int x=0;x<c->w;x++){
   auto* d=dst+ds*y+x*4;auto* src=p+s*y+x*4;
   for(int k=0;k<3;k++)d[k]=uint8_t(std::min(255,src[k]+(d[k]*(255-src[3])+127)/255));
 }
 return 1;
}
