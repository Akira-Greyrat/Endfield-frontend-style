#include "fieldfx.h"
#include <string.h>
#include <math.h>
#include <stdio.h>
#define CHECK(x) do { if(!(x)){fprintf(stderr,"check failed: %d %s\n",__LINE__,#x);return 1;} } while(0)
int main(void){
 ffx_context* f=ffx_create();int w,h;size_t n;const ffx_vertex* v;
 unsigned char out[128*520],dst[128*520],copy[128*520];
 memset(out,17,sizeof out);memset(dst,255,sizeof dst);
 CHECK(f&&ffx_version()==0x010300&&!ffx_active(f));
 CHECK(!ffx_resize(f,10,0,1)&&!ffx_resize(f,32,32,NAN));
 CHECK(ffx_resize(f,102,102,1.25)&&ffx_size(f,&w,&h)&&w==128&&h==128);
 CHECK(!ffx_pointer(f,FFX_DOWN,1,NAN,0,0));
 CHECK(ffx_pointer(f,FFX_DOWN,1,51,51,0)&&ffx_active(f));
 CHECK(ffx_pointer(f,FFX_UP,1,51,51,10));
 CHECK(!ffx_render(f,9,out,sizeof out,520));
 CHECK(!ffx_render(f,100,out,100,520)&&!ffx_render(f,100,out,sizeof out,SIZE_MAX));
 CHECK(ffx_render(f,100,out,sizeof out,520));
 int lit=0;
 for(int y=0;y<h;y++){
   for(int x=0;x<w;x++){
     const unsigned char* p=out+y*520+x*4;CHECK(p[0]<=p[3]&&p[1]<=p[3]&&p[2]==0);lit+=p[3]>0;
   }
   CHECK(out[y*520+512]==17);
 }
 CHECK(lit>150);
 memcpy(copy,out,sizeof out);CHECK(ffx_render(f,100,out,sizeof out,520)&&!memcmp(copy,out,sizeof out));
 CHECK(ffx_over(f,dst,sizeof dst,520,out,sizeof out,520));
 CHECK(ffx_mesh(f,420,&v,&n)&&n==0&&!ffx_active(f));
 CHECK(ffx_render(f,420,out,sizeof out,520));for(int i=0;i<128*520;i++)if(i%520<512)CHECK(!out[i]);
 for(int i=0;i<8;i++)CHECK(ffx_pointer(f,FFX_DOWN,i,32,32,500));
 CHECK(!ffx_pointer(f,FFX_DOWN,8,12,12,500));
 CHECK(ffx_pointer(f,FFX_CANCEL,3,0,0,510));
 CHECK(ffx_mesh(f,1510,&v,&n)&&n==7*48*18);
 ffx_options(f,0,1,1,1);CHECK(!ffx_active(f));
 CHECK(ffx_pointer(f,FFX_DOWN,2,0,0,1520)&&!ffx_active(f));
 ffx_options(f,0x57acff,1,0,1);
 for(int i=0;i<500;i++)CHECK(ffx_pointer(f,FFX_MOVE,1,i%100,i%80,1600+i));
 CHECK(ffx_mesh(f,2100,&v,&n)&&n==95*18);
 CHECK(ffx_mesh(f,2340,&v,&n)&&!n);
 ffx_clear(f);ffx_destroy(f);ffx_destroy(NULL);return 0;
}
