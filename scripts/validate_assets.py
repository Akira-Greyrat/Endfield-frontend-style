"""Check the distributed skill on disk. Python 3.10+, no external packages."""
from pathlib import Path
import json
from export_tokens import build
import re
import struct
import wave
from xml.etree import ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
ASSETS = ROOT / "assets"
EXAMPLES = ROOT / "examples"


def check(condition, message):
    if not condition:
        raise ValueError(message)


def read(path):
    return path.read_text(encoding="utf-8")


def local(parent, name):
    if name.startswith(("https://", "http://", "#")):
        return
    path = (parent / name.split("#")[0].split("?")[0]).resolve()
    check(path.is_relative_to(ROOT) and path.is_file(), f"Missing or outside package: {path}")
    while path != ROOT:
        check(path.name in {p.name for p in path.parent.iterdir()}, f"Case mismatch: {path}")
        path = path.parent


def main():
    for md in ROOT.rglob("*.md"):
        for name in re.findall(r"\]\(([^)]+)\)", read(md)):
            local(md.parent, name)
    for css in ROOT.rglob("*.css"):
        for name in re.findall(r"""url\(["']?([^"')]+)""", read(css)):
            local(css.parent, name)

    for template in ("survey", "desktop-title"):
        folder = ROOT / "templates" / template
        for name in re.findall(r'(?:href|src)="([^"]+)"', read(folder / "index.html")):
            local(folder, name)
    survey = read(ROOT / "templates/survey/index.html")
    scripts = re.findall(r'<script[^>]* src="([^"]+)"', survey)
    order = ["../../assets/endfield-motion.js", "../../assets/endfield-splash.js", "opening.js"]
    check([s for s in scripts if s in order] == order, "Check splash script order")
    check('id="opening"' in survey, "Missing splash replay control")
    local(ROOT, "docs/media/splash.mp4")
    wordmark = ET.parse(ROOT / "templates/desktop-title/wordmark.svg").getroot()
    check(wordmark.get("viewBox") == "0 0 176 32" and wordmark.find("{*}title") is not None,
          "Check desktop wordmark bounds and accessible title")
    check(build() == json.loads(read(ASSETS / "tokens.json")), "Stale tokens.json")
    app = EXAMPLES / "field-stock"
    for name in re.findall(r'(?:href|src)="([^"]+)"', read(app / "index.html")):
        local(app, name)
    native = ASSETS / "FieldFX"
    for path in ["CMakeLists.txt", "include/fieldfx.h", "include/fieldfx.hpp",
                 "include/fieldfx_gl.hpp", "include/fieldfx_d3d11.hpp", "src/fieldfx.cpp",
                 "src/d3d11.cpp", "examples/snapshot.c", "examples/win32.cpp", "tests/core.c"]:
        local(native, path)
    shell = read(EXAMPLES / "shell.js")
    pages = re.findall(r"\['([\w-]+)',", shell.split("const pages=")[1].split(";")[0])
    check(set(pages) == {p.stem for p in EXAMPLES.glob("*.html")}, "Navigation mismatch")
    for page in pages:
        html = read(EXAMPLES / (page + ".html"))
        check(f'data-page="{page}"' in html and f'src="{page}.js"' in html, page)
        for name in re.findall(r'(?:href|src)="([^"]+)"', html):
            local(EXAMPLES, name)

    for svg in ASSETS.rglob("*.svg"):
        tree = ET.parse(svg)
        check(tree.getroot().tag == "{http://www.w3.org/2000/svg}svg", svg)
    paths = dict(re.findall(r"(\w+):'([^']+)'", shell.split("const icons={")[1].split("};")[0]))
    symbols = ET.parse(ASSETS / "icons.svg").findall("{*}symbol")
    exported = {s.get("id"): s.find("{*}path").get("d") for s in symbols}
    check(exported == paths and len(paths) == len(symbols) == 26, "Icon sprite out of sync")

    for name in ["relay", "turbine"]:
        png = (ASSETS / "background" / (name + ".png")).read_bytes()
        check(png[:8] == b"\x89PNG\r\n\x1a\n" and struct.unpack(">II", png[16:24]) == (1817, 866), name)
    media = read(EXAMPLES / "media-lab.js")
    for svg in ASSETS.rglob("*.svg"):
        if svg.name == "icons.svg":
            continue
        key = svg.stem if svg.parent.name == "cursors" else svg.relative_to(ASSETS).with_suffix("").as_posix()
        check(f"'{key}'" in media or f'"{key}"' in media, f"Absent from media lab: {key}")

    tracks = re.findall(r"^    (\w+):\['[^']+',\d+,", read(ASSETS / "endfield-motion.js"), re.M)
    scene_code = read(ASSETS / "endfield-scenes.js")
    check(len(set(tracks)) == 17, "Motion catalog incomplete")
    for track in tracks:
        check(f"kind==='{track}'" in scene_code, f"Missing renderer: {track}")
        check(f"| {track} |" in read(ROOT / "references/motion.md"), f"Missing timing: {track}")
    inventory = set(re.findall(r'\["([a-z]+)","[^"]+","#[0-9a-f]{6}"\]', read(EXAMPLES / "depot.js")))
    check(len(inventory) == 8 and inventory == {p.stem for p in (ASSETS / "items").glob("*.svg")}, "Depot item mismatch")
    for path in re.findall(r"'((?:background|decoration|items|brand)/[\w-]+)'", media.replace('"', "'")):
        local(ASSETS, path + ".svg")

    sounds = re.findall(r"file:'([^']+)'", read(ASSETS / "endfield-audio.js"))
    check(len(set(sounds)) == 7, "Audio library incomplete")
    for name in sounds:
        local(ASSETS / "audio", name)
        path = ASSETS / "audio" / name
        if name.endswith(".wav"):
            with wave.open(str(path)) as wav:
                check(wav.getnchannels() == 1 and wav.getframerate() == 48000, name)
                check(wav.getnframes() > 0, name)
        else:
            header = path.read_bytes()[:128]
            check(header.startswith(b"OggS") and b"OpusHead" in header, name)
    local(ASSETS / "audio" / "ui", "LICENSE")
    print(f"PASS: {len(pages)} labs, 1 app, survey and desktop templates, theme tokens, native sources, {len(tracks)} tracks, {len(inventory)} items, {len(paths)} icons, {len(sounds)} sounds, local links and media")


if __name__ == "__main__":
    main()
