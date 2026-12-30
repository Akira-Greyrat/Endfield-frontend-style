"""Recreate the six-second README clip with the FieldFX C ABI and FFmpeg."""
import argparse
import ctypes as C
import math
from pathlib import Path
import subprocess


def render(lib, dest):
    def bind(name, result, *args):
        fn = getattr(lib, "ffx_" + name)
        fn.argtypes, fn.restype = args, result
        return fn

    def check(result):
        if not result:
            raise RuntimeError("FieldFX call failed")

    P, I, U, D, S = C.c_void_p, C.c_int, C.c_uint, C.c_double, C.c_size_t
    create = bind("create", P)
    destroy = bind("destroy", None, P)
    resize = bind("resize", I, P, I, I, D)
    event = bind("pointer", I, P, I, U, D, D, D)
    draw = bind("render", I, P, D, P, S, S)
    options = bind("options", None, P, U, I, I, I)
    clear = bind("clear", None, P)
    over = bind("over", I, P, P, S, S, P, S, S)
    w, h = 900, 400
    bg = bytearray()
    for y in range(h):
        for x in range(w):
            gx, gy = (x - 30) % 60 == 0, (y - 20) % 60 == 0
            a = 9 * (gx or gy) + 23 * (gx and gy)
            bg.extend([21 + a, 23 + a, 26 + a, 255])
    bg = bytes(bg)
    n = len(bg)
    out, layer = C.create_string_buffer(n), C.create_string_buffer(n)
    args = ["ffmpeg", "-loglevel", "error", "-n", "-f", "rawvideo",
            "-pix_fmt", "rgba", "-s", f"{w}x{h}", "-r", "60", "-i", "pipe:0",
            "-an", "-vcodec", "libx264", "-crf", "16", "-pix_fmt", "yuv420p",
            "-movflags", "+faststart", str(dest)]
    ctx = create()
    check(ctx)
    try:
        check(resize(ctx, w // 2, h // 2, 2))
        with subprocess.Popen(args, stdin=subprocess.PIPE) as proc:
            for frame in range(360):
                ms, k = frame * 1000 / 60, frame % 120
                if k == 0:
                    clear(ctx)
                    options(ctx, [0xfffa00, 0xffbf46, 0xff8430][frame // 120], 1, 0, 1)
                if k in (0, 10, 20):
                    x = 68 + k * 15.5
                    check(event(ctx, 0, 2, x, 100, ms))
                    check(event(ctx, 2, 2, x, 100, ms))
                if k == 28:
                    check(event(ctx, 0, 1, 225, 100, ms))
                if 30 <= k <= 92:
                    check(event(ctx, 1, 3, 35 + (k - 30) * 6.1,
                                100 + 56 * math.sin((k - 30) * math.pi / 16), ms))
                if k == 95:
                    for action in (2, 0, 2):
                        check(event(ctx, action, 1, 225, 100, ms))
                check(draw(ctx, ms, layer, n, 0))
                C.memmove(out, bg, n)
                check(over(ctx, out, n, 0, layer, n, 0))
                proc.stdin.write(out.raw)
        if proc.returncode:
            raise RuntimeError(f"FFmpeg exited with {proc.returncode}")
    finally:
        destroy(ctx)


if __name__ == "__main__":
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("library", type=Path, help="Path to the compiled fieldfx_c shared library")
    cli.add_argument("output", type=Path, help="New MP4 file (will not overwrite)")
    opts = cli.parse_args()
    if opts.output.exists():
        cli.error("Output already exists")
    render(C.CDLL(str(opts.library.resolve(strict=True))), opts.output)
