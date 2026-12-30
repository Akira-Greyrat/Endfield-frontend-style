#pragma once
// Include the host's OpenGL compatibility headers first. Dedicated fixed-function context.
#include "fieldfx.h"
namespace fieldfx {
inline bool gl_draw(ffx_context* fx,double t){
  int w,h;size_t n;const ffx_vertex* v;
  if(!ffx_size(fx,&w,&h)||!ffx_mesh(fx,t,&v,&n))return false;
  glViewport(0,0,w,h);
  glMatrixMode(GL_PROJECTION);glLoadIdentity();
  glMatrixMode(GL_MODELVIEW);glLoadIdentity();
  glDisable(GL_DEPTH_TEST);glDisable(GL_CULL_FACE);glDisable(GL_TEXTURE_2D);
  glEnable(GL_BLEND);glBlendFunc(GL_ONE,GL_ONE_MINUS_SRC_ALPHA);
  if(n){
    glEnableClientState(GL_VERTEX_ARRAY);glEnableClientState(GL_COLOR_ARRAY);
    glVertexPointer(2,GL_FLOAT,sizeof(*v),&v[0].x);
    glColorPointer(4,GL_FLOAT,sizeof(*v),&v[0].r);
    glDrawArrays(GL_TRIANGLES,0,GLsizei(n));
    glDisableClientState(GL_VERTEX_ARRAY);glDisableClientState(GL_COLOR_ARRAY);
  }
  return glGetError()==GL_NO_ERROR;
}
}
