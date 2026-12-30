"""Draw the eight Field Stock illustrations from geometry. Python 3.10+, stdlib only."""
import argparse
import math
from pathlib import Path
from xml.etree import ElementTree as ET

ROOT = Path(__file__).resolve().parent.parent
DARK = "#111820"
EDGE = "#34404d"
WHITE = "#f6f9f9"
STEEL = "#9eafbf"
PALETTE = {
    "cell": ("储能电芯", "#ffdb37", "#b86714"),
    "relay": ("信号中继器", "#44e4ff", "#00749c"),
    "spool": ("导线卷", "#ffa556", "#aa411c"),
    "chip": ("控制核心", "#c596ff", "#572cb6"),
    "lens": ("光学透镜", "#56f6c8", "#007376"),
    "tool": ("维护扳手", "#ffd343", "#cc731c"),
    "case": ("密封箱", "#ff9441", "#b64b1f"),
    "module": ("冷却单元", "#8edbff", "#246aba"),
}


def fmt(n):
    return f"{n:.3f}".rstrip("0").rstrip(".")


def cut(x, y, w, h, k):
    return (f"M{x+k} {y}H{x+w-k}l{k} {k}V{y+h-k}l-{k} {k}H{x+k}"
            f"l-{k} -{k}V{y+k}Z")


def hexagon(x, y, r):
    return "M" + " ".join(f"{fmt(x+r*math.cos(i*math.pi/3))} {fmt(y+r*math.sin(i*math.pi/3))}"
                           for i in range(6)) + "Z"


class Pen:
    """One self-contained SVG document. Prefix paint IDs for inline composition."""
    def __init__(self, key):
        self.key = key
        self.title, self.hi, self.lo = PALETTE[key]
        self.ops, self.defs = [], {}
        self.gradient("shell", "ffffff e6eced b6c3ce 8495a7", "d")
        self.gradient("metal", "8596a8 f8fbfc c5cfd8 899bad 4a5a6b 8795a9", "x")
        self.gradient("side", "738394 3e4c5f 283343", "d")
        self.gradient("edge", "e8f5ff 90a1af 48586c 66788b", "d")
        self.gradient("graphite", "515e6c 303d4c 18212d", "d")
        self.gradient("band", "293341 657382 323e4e 192330 101620 424e5d", "x")
        self.gradient("signal", f"fff6c2 {self.hi[1:]} {self.hi[1:]} {self.lo[1:]}", "d")
        self.gradient("gold", "fff4af efb347 a3611a", "d")
        self.gradient("glass", f"ffffff {self.hi[1:]} {self.lo[1:]} 151d38", "r")

    def gradient(self, name, colors, axis):
        values = colors.split()
        kind = "radialGradient" if axis == "r" else "linearGradient"
        direction = {"x": 'x2="1" y2="0"', "d": 'x2=".74" y2="1"', "r": 'cx=".38" cy=".28" r=".77"'}[axis]
        stops = "".join(f'<stop offset="{fmt(i/(len(values)-1))}" stop-color="#{c}"/>'
                        for i, c in enumerate(values))
        self.defs[name] = f'<{kind} id="{self.key}-{name}" {direction}>{stops}</{kind}>'

    def color(self, c):
        return f"url(#{self.key}-{c})" if c in self.defs else c

    def group(self, transform):
        self.ops.append(f'<g transform="{transform}">')

    def end(self):
        self.ops.append("</g>")

    def shape(self, tag, fill, stroke=None, width=1, alpha=1):
        attrs = f'fill="{self.color(fill)}"'
        if stroke:
            attrs += f' stroke="{self.color(stroke)}" stroke-width="{width}"'
        if alpha != 1:
            attrs += f' opacity="{alpha}"'
        self.ops.append(f'<{tag} {attrs}/>')

    def path(self, d, *args):
        self.shape(f'path d="{d}"', *args)

    def line(self, d, c, w=1.5, a=1):
        self.path(d, "none", c, w, a)

    def oval(self, x, y, rx, ry, *args):
        self.shape(f'ellipse cx="{x}" cy="{y}" rx="{rx}" ry="{ry}"', *args)

    def dot(self, x, y, r, *args):
        self.oval(x, y, r, r, *args)

    def screw(self, x, y, r=4):
        self.dot(x, y, r, DARK, STEEL, .9)
        self.line(f"M{x-r*.5} {y+r*.5}l{r} -{r}", STEEL, 1.2)

    def signature(self, x, y, s, color):
        self.group(f"translate({x} {y}) scale({s})")
        self.path("M0 14 7 0h4L4 14zm6 0L13 0h5l-2 3h-2L10 14zm6 0 3-6 4 6z", color)
        self.end()

    def render(self):
        s = "\n".join(self.ops)
        defs = "\n".join(v for k,v in self.defs.items() if f"url(#{self.key}-{k})" in s)
        return (f'<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 256 256" '
                f'stroke-linejoin="round" stroke-linecap="round"><title>{self.title}</title>\n'
                f'<defs>\n{defs}\n</defs>\n{s}\n</svg>\n')


def cell(p):
    # Cylindrical battery with a recessed charge window and concentric terminals.
    p.group("rotate(23 128 128)")
    p.path("M73 54H183V212A55 17 0 0 1 73 212Z", "band", DARK, 4)
    p.path("M74 199Q128 226 182 199V213Q128 243 74 213Z", "metal", DARK, 3)
    p.path("M75 69Q128 95 181 69V192Q128 220 75 192Z", "metal", DARK, 2)
    p.path("M80 79L92 83V195L80 191Z", WHITE, None, 0, .72)
    p.path("M153 83L168 80V196L153 201Z", EDGE)
    p.path("M75 79Q128 104 181 79V100Q128 126 75 100Z", "signal", DARK, 2)
    p.path("M96 102L107 109H143L152 103V185L146 194Q126 198 104 193L96 184Z", "graphite", DARK, 3)
    p.path("M131 117 108 154H123L116 178 143 141H128Z", p.hi)
    for i in range(4):
        p.line(f"M158 {125+i*13}l6 -1", p.hi if i > 0 else STEEL, 6)
    p.line("M107 188h31", STEEL, 2)
    p.path("M70 49H186V70Q128 100 70 70Z", "band", DARK, 4)
    for x in [77,85,93,159,167,175]:
        y = 60 + (52-abs(x-128))*.25
        p.line(f"M{x} {y}v9", STEEL, 2)
    p.oval(128,49,58,20,"shell",DARK,3)
    p.oval(128,48,46,14,"graphite",WHITE,2)
    p.oval(128,48,36,10,p.hi)
    p.path("M104 34H152V47Q128 60 104 47Z","metal",DARK,2)
    p.oval(128,34,24,9,"shell",DARK,2.6)
    p.line("M119 34h18M128 31v6",EDGE,2.6)
    p.end()


def relay(p):
    p.group("translate(-5 -3) rotate(-13 128 128)")
    for x,y in [(66,13),(167,35)]:
        p.path(cut(x,y,13,104-y,4),"band",DARK,3)
        p.line(f"M{x+2} {y+10}h9",p.hi,4)
        p.path(cut(x-6,67,25,36,4),"metal",DARK,3)
        p.path(cut(x-9,78,31,20,4),"band",DARK,2)
    p.path("M41 101 67 81H205L222 99V195L194 217 41 202Z","side",DARK,4)
    p.path("M41 102 67 81H205L186 103Z","shell",DARK,2)
    p.path("M89 85 98 77H134L143 85 134 93H90Z","graphite",DARK,2)
    p.line("M100 83h31",p.hi,3)
    p.path(cut(36,98,160,122,15),"shell",DARK,4)
    p.path(cut(46,109,140,100,10),"graphite",DARK,3)
    p.path("M36 145H46V185H36ZM186 145H196V185H186Z","signal",DARK,2)
    p.path(cut(58,122,69,48,5),DARK,STEEL,2)
    for i in range(4):
        p.line(f"M{69+i*15} 160v-{6+7*i}",p.hi,8)
    for y in [181,190,199]:
        p.line(f"M63 {y}h52",STEEL,3)
    p.signature(148,122,1.15,WHITE)
    p.dot(156,177,24,"metal",DARK,2.5)
    p.dot(156,177,18,DARK)
    p.dot(156,177,12,"glass",p.hi,2)
    for y in [126,138,150,162]:
        p.line(f"M204 {y}l11 -8",DARK,5)
    for x in [49,183]:
        for y in [111,207]:
            p.screw(x,y,3.5)
    p.end()


def spool(p):
    # Individual copper turns wrap around a hollow spindle.
    p.gradient("copper","ab3818 ff9543 ffe0a1 ff8c2d eb5b13 932415 d8490f","x")
    p.group("rotate(31 128 128)")
    p.path("M48 183H208V201A80 29 0 0 1 48 201Z","band",DARK,4)
    p.oval(128,183,80,29,"edge",DARK,3)
    p.oval(128,185,72,24,DARK)
    p.path("M65 59H191V180Q128 220 65 180Z",p.lo,DARK,2)
    for i in range(14):
        y=179-i*8
        d=f"M65 {y}Q128 {y+39} 191 {y}"
        p.line(d,"#77210f",11)
        p.line(d,"copper",8)
        p.line(f"M78 {y+5}q21 10 44 12","#fff4c7",1.6,.72)
    p.path("M48 52H208V71A80 29 0 0 1 48 71Z","band",DARK,4)
    p.oval(128,52,80,29,"shell",DARK,3.5)
    p.oval(128,52,65,22,"edge",WHITE,1.5)
    for i in range(6):
        p.group(f"translate(128 52) scale(1 .34) rotate({i*60})")
        p.path("M32 -8 61 -12V12L32 8Z",WHITE)
        p.end()
    p.oval(128,52,40,15,"metal",DARK,2)
    p.oval(128,51,27,10,"band",DARK,2)
    p.oval(128,55,19,5,DARK)
    for x in [56,68,80,92,104,116,128,140,152,164,176,188,200]:
        y=62+27*math.sqrt(1-((x-128)/80)**2)
        p.line(f"M{x} {y}v6",STEEL,2)
    d="M180 152C210 147 213 123 208 114Q202 99 215 86"
    p.line(d,DARK,12)
    p.line(d,p.hi,7)
    p.path("M205 86 215 70 229 80 217 95Z","metal",DARK,3)
    p.end()


def chip(p):
    # Four banks of pins share one rotated local coordinate system.
    p.group("translate(128 130) scale(1 .86) rotate(38)")
    p.path(cut(-84,-84,168,168,16),"graphite",DARK,4)
    for i in range(4):
        p.group(f"rotate({90*i})")
        for x in range(-58,59,16):
            p.path(cut(x,-98,10,25,2),"gold",DARK,2)
            p.line(f"M{x+1} -94h8",WHITE,1.5)
        p.path("M-65 -76H65L59 -69H-60Z","edge")
        for j in range(5):
            x=-36+j*18
            p.line(f"M{x} -66v6l5 5v10",p.hi,1.6)
            p.dot(x,-66,2.2,"gold")
        p.screw(-65,-65,5)
        p.end()
    p.path(cut(-53,-53,106,106,10),"metal",DARK,3)
    p.path(cut(-45,-45,90,90,8),DARK,WHITE,1.5)
    p.path(cut(-37,-37,74,74,8),"glass",p.hi,2.5)
    p.path("M-36 -29 -28 -36H30L-36 16Z",WHITE,None,0,.26)
    p.path("M-24 0 0 -24 24 0 0 24Z",DARK,p.hi,2)
    p.path("M-11 0 0 -11 11 0 0 11Z",WHITE)
    p.end()

def lens(p):
    p.gradient("optic","a5fff0 2edbc5 097c87 153058 0c1a30","r")
    p.group("rotate(-31 128 128)")
    # Staggered concentric barrels leave a visible knurled edge.
    p.oval(128,148,98,85,"band",DARK,4)
    for i in range(21):
        a=(i+1)*math.pi/22
        x=fmt(128+95*math.cos(a))
        y=fmt(140+85*math.sin(a))
        p.line(f"M{x} {y}v-21",STEEL,3,.65)
    p.oval(128,123,99,86,"signal",DARK,3)
    p.oval(128,111,100,87,"shell",DARK,4)
    p.oval(128,111,91,79,"graphite",DARK,2)
    p.group("translate(128 111) scale(1 .865)")
    for i in range(36):
        p.group(f"rotate({10*i})")
        p.line("M0 -86v8" if i%3==0 else "M0 -86v3",p.hi if i%3==0 else STEEL,3 if i%3==0 else 1.5)
        p.end()
    p.dot(0,0,72,"band",DARK,4)
    p.dot(0,0,62,"optic",p.hi,3)
    p.dot(0,0,48,"none",WHITE,1,.4)
    p.dot(4,6,30,"#12243f",p.lo,2)
    p.dot(7,9,20,"#081626",STEEL,1)
    p.path("M-54 -14A56 56 0 0 1 20 -52L-42 9Z",WHITE,None,0,.32)
    p.oval(-22,-26,17,11,WHITE,None,0,.8)
    p.dot(-4,-14,5,WHITE)
    p.line("M-14 50Q27 58 49 17",p.hi,6,.75)
    p.end()
    p.end()


def tool(p):
    p.group("translate(-5 2) rotate(41 128 128)")
    outline=("M108 94 84 72 80 39 93 18 108 10V52L123 64H140L151 51V10L169 25"
             " 177 48 171 76 148 96V184L159 199V225L142 241H114L97 225V199L108 184Z")
    p.group("translate(7 4)")
    p.path(outline,"side",DARK,4)
    p.end()
    p.path(outline,"shell",DARK,4)
    p.line("M86 65 85 41 96 22 104 18M158 21 169 38 173 51",WHITE,3)
    p.path("M89 46V66L111 89H146L164 71 157 70 141 82H115L98 63Z","edge")
    p.path(cut(100,94,56,97,9),"graphite",DARK,3)
    p.path("M106 102H149V123L106 152ZM106 160 149 132V154L106 181Z","signal",DARK,1)
    p.line("M110 105v21",WHITE,2)
    p.path("M114 190H142L156 203V221L141 237H115L100 221V203Z","metal",EDGE,2)
    p.path(hexagon(128,213,20),"side",WHITE,2)
    p.path(hexagon(128,214,15),DARK)
    p.screw(128,73,5)
    p.screw(128,176,5)
    p.end()


def case(p):
    # Hard case, visible lid and right wall. Hinges and guards are mirrored.
    p.group("translate(4 5) rotate(-8 128 128)")
    p.path("M24 77 60 48H207L224 65V173L194 207H37L22 193Z","side",DARK,4)
    p.path("M24 77 60 48H206L222 64 191 87Z","shell",DARK,3)
    p.path("M60 52H204L183 71H39Z","edge")
    p.path("M77 65V40L87 28H152L162 40V65H145V45H94V65Z","band",DARK,3)
    p.line("M87 33H149",STEEL,2)
    p.path("M187 123 224 91V119L190 155Z",p.lo,DARK,2)
    p.path("M200 163 216 146V172L200 190Z","band",DARK,2)
    p.path(cut(19,73,176,135,13),"shell",DARK,4)
    p.path(cut(28,86,158,111,12),"edge",EDGE,2)
    p.path("M20 110H195V147H20Z","signal",DARK,2)
    p.line("M21 118H194L223 91",DARK,4)
    p.path(cut(75,129,64,56,5),"graphite",WHITE,1.4)
    p.signature(88,141,1.85,WHITE)
    for x in [39,151]:
        p.path(f"M{x} 76l25 -22h18l-20 22Z","graphite",DARK,2)
        p.path(cut(x,75,24,130,3),"band",DARK,2)
        p.path(cut(x-4,101,32,44,5),"metal",DARK,3)
        p.path(cut(x+1,106,22,18,3),DARK)
        p.line(f"M{x+5} 114h13",p.hi,4)
        p.screw(x+12,135)
        p.screw(x+12,182)
    for x,d in [(19,1),(195,-1)]:
        p.group(f"translate({x} 0) scale({d} 1)")
        p.path("M0 101V85L13 72H35V86H18V101Z","graphite",DARK,2)
        p.path("M0 174H16V193H34V208H13L0 195Z","graphite",DARK,2)
        p.screw(10,91,3)
        p.end()
    p.end()


def module(p):
    p.group("translate(125 124) rotate(14) scale(.92 .92)")
    p.group("translate(9 9)")
    p.path(cut(-98,-98,196,196,24),"side",DARK,4)
    for i in range(7):
        p.line(f"M97 {-58+18*i}l-8 -6",DARK,6)
    p.end()
    p.path(cut(-98,-98,196,196,24),"shell",DARK,4)
    p.path(cut(-90,-90,180,180,21),"graphite",EDGE,2)
    for i in range(4):
        p.group(f"rotate({90*i})")
        p.path("M-94 -25V-74L-74 -94H-24L-34 -84 -84 -35Z","side",DARK,2)
        p.screw(-70,-70,8)
        p.line("M-19 -93h38",p.hi,5)
        p.end()
    p.dot(0,0,84,DARK,STEEL,2)
    p.dot(0,0,78,"#0d1e30",p.hi,2)
    for i in range(8):
        p.group(f"rotate({i*45})")
        p.path("M-10 -22Q-44 -44 -24 -69Q-7 -76 10 -71Q-12 -45 5 -24Z","signal",DARK,1.8)
        p.path("M-24 -68Q-7 -74 8 -70L2 -62Q-13 -66 -30 -53Z",WHITE,None,0,.65)
        p.path("M-10 -24Q-34 -38 -31 -56Q-25 -39 1 -27Z",p.lo,None,0,.8)
        p.end()
    p.dot(0,0,30,"metal",DARK,3)
    p.dot(0,0,23,"graphite",DARK,2)
    p.signature(-14,-12,1.55,p.hi)
    p.end()


DRAW = dict(cell=cell, relay=relay, spool=spool, chip=chip, lens=lens,
            tool=tool, case=case, module=module)


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("--out", type=Path, default=ROOT / "assets" / "items")
    cli.add_argument("--check", action="store_true", help="Verify without writing")
    args = cli.parse_args()
    if not args.check:
        args.out.mkdir(parents=True, exist_ok=True)
    for key, draw in DRAW.items():
        p = Pen(key)
        draw(p)
        data = p.render().encode("utf-8")
        ET.fromstring(data)
        file = args.out / (key + ".svg")
        if args.check:
            if not file.exists() or file.read_bytes() != data:
                raise SystemExit(f"Different: {file}")
        else:
            file.write_bytes(data)
    print(f"{len(DRAW)} icons {'verified' if args.check else 'generated'} in {args.out}")


if __name__ == "__main__":
    main()
