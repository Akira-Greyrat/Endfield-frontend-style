"""Export the six root palettes and durations from the project's CSS (Python 3.10+)."""
import argparse
import json
from pathlib import Path
import re

ASSETS = Path(__file__).resolve().parents[1] / "assets"
TARGET = ASSETS / "tokens.json"


def root_rules(name):
    """Read the initial flat .ef rules only. Never include components or media overrides."""
    source = (ASSETS / name).read_text(encoding="utf-8")
    source = re.sub(r"/\*.*?\*/", "", source, flags=re.S)
    for selectors, body in re.findall(r"([^{}]+)\{([^{}]+)\}", source):
        for selector in selectors.split(","):
            selector = selector.strip()
            if not re.fullmatch(r"\.ef(?:\[data-(?:theme|tone)=\w+\])*", selector):
                return
            props = dict(re.findall(r"--([\w-]+)\s*:\s*([^;]+)", body))
            yield selector, {k: v.strip() for k, v in props.items()}


def palette(rules, tone, theme):
    active = {f"tone={tone}", f"theme={theme}"}
    variables = {}
    for selector, values in rules:
        if set(re.findall(r"\[data-([^]]+)\]", selector)) <= active:
            variables.update(values)
    result = {}
    for key in "bg panel ink muted line track key mark danger rail rail-ink success warning info".split():
        value = variables[key]
        if alias := re.fullmatch(r"var\(--([\w-]+)\)", value):
            value = variables[alias[1]]
        if not re.fullmatch(r"#[\da-fA-F]{3}(?:[\da-fA-F]{3})?", value):
            raise ValueError(f"Unsupported color {key}={value}")
        if len(value) == 4:
            value = "#" + "".join(c * 2 for c in value[1:])
        result[key] = value.upper()
    return result


def build():
    rules = [rule for name in ("endfield.css", "endfield-ui.css", "endfield-touch.css")
             for rule in root_rules(name)]
    base = {k: v for sel, props in rules if sel == ".ef" for k, v in props.items()}
    return {
        "palettes": {tone: {theme: palette(rules, tone, theme) for theme in ("light", "dark")}
                     for tone in ("signal", "gold", "orange")},
        "durationMs": {k: int(v[:-2]) for k, v in base.items() if re.fullmatch(r"\d+ms", v)},
        "easing": {k: [float(x) for x in re.findall(r"[\d.]+", base[k])]
                   for k in ("ease", "ef-settle")},
    }


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true")
    args = parser.parse_args()
    output = json.dumps(build(), indent=2) + "\n"
    if args.check:
        if not TARGET.exists() or TARGET.read_text(encoding="utf-8") != output:
            raise SystemExit("Stale tokens. Run python scripts/export_tokens.py")
    else:
        TARGET.write_text(output, encoding="utf-8", newline="\n")
    print("PASS: six palettes, durations and easing curves")
