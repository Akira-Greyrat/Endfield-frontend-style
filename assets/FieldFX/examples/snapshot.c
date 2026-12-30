#include "fieldfx.h"
#include <stdio.h>
#include <stdlib.h>
int main(int argc,char** argv){
 enum {W=640,H=280};
 unsigned char pixels[W*H*4];ffx_context* ctx=ffx_create();
 if(!ctx||!ffx_resize(ctx,W,H,1))return 1;
 ffx_options(ctx,0xfffa00,1,0,1);
 ffx_pointer(ctx,FFX_DOWN,1,112,140,0);
 ffx_pointer(ctx,FFX_DOWN,2,318,140,525);
 ffx_pointer(ctx,FFX_UP,2,318,140,544);
 for(int i=0;i<24;i++)ffx_pointer(ctx,FFX_MOVE,3,385+i*6,210-i*i*.14,552+i*7);
 ffx_pointer(ctx,FFX_DOWN,3,523,136,716);
 ffx_pointer(ctx,FFX_UP,3,523,136,740);
 if(!ffx_render(ctx,780,pixels,sizeof pixels,0))return 2;
 ffx_destroy(ctx);
 FILE* f=fopen(argc>1?argv[1]:"frame.ppm","wb");if(!f)return 3;
 fprintf(f,"P6\n%d %d\n255\n",W,H);
 for(size_t i=0;i<W*H;i++)for(int j=0;j<3;j++){
   int bg=23+j*2+((i%W%32==0||(i/W)%32==0)?8:0);
   fputc(pixels[i*4+j]+(255-pixels[i*4+3])*bg/255,f);
 }
 return fclose(f)!=0;
}
