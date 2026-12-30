#ifndef FIELD_FX_H
#define FIELD_FX_H
#include <stddef.h>
#include <stdint.h>
#if defined(_WIN32) && defined(FFX_EXPORTS)
#define FFX __declspec(dllexport)
#elif defined(_WIN32) && defined(FFX_IMPORTS)
#define FFX __declspec(dllimport)
#else
#define FFX
#endif
#ifdef __cplusplus
extern "C" {
#endif
typedef struct ffx_context ffx_context;
enum { FFX_DOWN, FFX_MOVE, FFX_UP, FFX_CANCEL };
typedef struct ffx_vertex { float x,y,r,g,b,a; } ffx_vertex;
FFX unsigned ffx_version(void);
FFX ffx_context* ffx_create(void);
FFX void ffx_destroy(ffx_context*);
FFX void ffx_clear(ffx_context*);
FFX void ffx_options(ffx_context*,uint32_t rgb,int enabled,int reduced,int trails);
FFX int ffx_resize(ffx_context*,int width,int height,double dpi_scale);
FFX int ffx_size(const ffx_context*,int* width,int* height);
FFX int ffx_pointer(ffx_context*,int event_id,unsigned pointer_id,double x,double y,double ms);
FFX int ffx_active(const ffx_context*);
/* Triangle list in NDC, top left (-1,+1), premultiplied. Borrow until next mutation. */
FFX int ffx_mesh(ffx_context*,double ms,const ffx_vertex** data,size_t* count);
/* Clear and draw. Top-down premultiplied RGBA8. stride = 0 for tightly packed. */
FFX int ffx_render(ffx_context*,double ms,uint8_t* pixels,size_t bytes,size_t stride);
/* Composite RGBA8 onto an opaque RGBA8 image of the same dimensions. */
FFX int ffx_over(const ffx_context*,uint8_t* dst,size_t capacity,size_t stride,
                 const uint8_t* layer,size_t bytes,size_t layer_stride);
#ifdef __cplusplus
}
#endif
#endif
