![Endfield Frontend Style](docs/media/banner.png)

<p align="center">
  <a href="README.md">简体中文</a> &nbsp; / &nbsp;
  <a href="README.ja.md">日本語</a> &nbsp; / &nbsp;
  <a href="README.en.md">English</a>
</p>

# Endfield Frontend Style

An unofficial UI kit inspired by *Arknights: Endfield*. Use it as a Codex skill to restyle an existing app, or take the CSS, vanilla JavaScript, SVG assets and native C/C++ pointer effects you need.

**[Download the source ZIP](https://github.com/Akira-Greyrat/Endfield-frontend-style/archive/refs/heads/main.zip)** · [Skill definition](SKILL.md) · [Design guide](references/design-system.md) · [Native DLL video](docs/media/fieldfx.mp4)

## Rendered by the native DLL

[![FieldFX renders three expanding click reticles, a hold indicator and a curved pointer trail.](docs/media/fieldfx.gif)](docs/media/fieldfx.mp4)

**[View the original MP4](docs/media/fieldfx.mp4)** · [Download the video](https://github.com/Akira-Greyrat/Endfield-frontend-style/raw/refs/heads/main/docs/media/fieldfx.mp4) · [Reproduce the render](scripts/render_fieldfx.py)

The Windows x64 build of `fieldfx_c.dll` rendered every frame. Python supplied pointer positions and timestamps. The DLL drew and composited a transparent layer on the CPU, then FFmpeg encoded the silent **6-second, 900 × 400 video at 60 fps**. The inline GIF shows the same clip at 25 fps.

The palette changes every two seconds. A click expands a hexagonal reticle and two rings. A one-second hold fills the dial. Pointer movement leaves a 240 ms trail. The library takes input from the host window.

## North Ridge opening

[![A ridge scan locks onto the logo before two diagonal shutters reveal the map](docs/media/splash.gif)](docs/media/splash.mp4)

**[Watch the opening · 1080p / 60 fps](docs/media/splash.mp4)** · [Integration guide](references/splash.md) · [Opening script](assets/endfield-splash.js)

Open the [survey template](templates/survey/index.html) locally and use the play button in the header to start the **4.5-second** opening. Press Esc or select Skip to go straight to the map. Append `?splash=1` to play on launch or `?splash=orange` for the orange variant. Reduced motion takes you directly to the map.

## Try a page

Unzip the project and open [Surface comparison](examples/surfaces.html) in a browser. The same image appears in five layouts, covering desktop tools, editorial sites, in-game menus, cloud gaming and promotional pages. No npm install is required. HTML links on GitHub show source files. To run the pages locally, use these commands.

```sh
git clone https://github.com/Akira-Greyrat/Endfield-frontend-style.git endfield-frontend-style
cd endfield-frontend-style
python -m http.server 8765 --bind 127.0.0.1
```

With the server running, open [Surface comparison](http://127.0.0.1:8765/examples/surfaces.html), [Motion lab](http://127.0.0.1:8765/examples/motion-lab.html) or [Field Stock](http://127.0.0.1:8765/examples/field-stock/). The demo UI and detailed design notes are primarily in Chinese.

### Use with Codex

Place the repository at `~/.codex/skills/endfield-frontend-style/` with [SKILL.md](SKILL.md) directly inside that directory. On Windows, use `%USERPROFILE%\.codex\skills\endfield-frontend-style`. Start a new conversation and try this prompt.

> Use $endfield-frontend-style to restyle the settings page. Keep the form logic and keyboard shortcuts intact. Use a dark sidebar, a light workspace, signal yellow for the selected item and subtle transitions. Keep keyboard focus visible on the selected item.

For manual integration, add `.ef` to the target container and load the [base CSS](assets/endfield.css). Add [extra controls](assets/endfield-ui.css) and [interaction helpers](assets/endfield-ui.js) as needed. See the [integration guide](references/integration.md).

## Components and motion

![Frames sampled from 17 motion tracks. The last tile shows the static terrain.](examples/motion-preview.png)

[Motion lab](examples/motion-lab.html) lets you pause, scrub, slow down and replay **17 tracks**. Scrub past 360 ms to see when a HUD value changes, or release the hold button early to watch the indicator unwind. Manual scrubbing remains available when the system requests reduced motion.

| Example | What to try |
|---|---|
| [Desktop profiles](examples/demo.html) | Preview CPU, network and battery readings, change the background and play the startup sequence |
| [Components](examples/variants-lab.html) | Validate a field, test a mixed checkbox, open a confirmation dialog and cancel a task |
| [Surface comparison](examples/surfaces.html) | Compare five layouts, three palettes and light or dark themes |
| [Motion lab](examples/motion-lab.html) | Inspect heading entrances, candidate reveals, sliding indicators and hold feedback |
| [Depot](examples/depot.html) | Navigate with arrow keys and compare two confirmation dialogs. Refresh to reset stock |
| [Focus timer](examples/focus.html) | Pause and resume a 10-second trial, then export the session log |
| [Title builder](examples/brand-lab.html) | Edit a title and subtitle, then export a transparent SVG or a 2× PNG |
| [Asset library](examples/media-lab.html) | Browse two landscapes, 26 interface icons and eight cursors, and audition seven sound effects |

## Desktop titles and click feedback

![Window wordmark, bilingual headings and three color options](docs/media/desktop-title.png)

In the [desktop template](templates/desktop-title/index.html), switch palettes, open the dialog and press the test button to see the hexagonal reticle. The [title styles](assets/endfield-desktop.css) and [click script](assets/endfield-click.js) can be used separately.

## v1.4.0 · North Ridge survey · desktop and mobile

[Offline template](templates/survey/index.html) · [Integration guide](references/responsive.md) · [Theme tokens](assets/tokens.json)

![Generated contours and ordered stops in the survey planner](docs/media/survey.png)

Select station **05**, add it to the route, then move it up one stop. The route, straight-line distance and cumulative gain between stops update together. Details open in a side panel or a bottom sheet. Export the route as CSV. All terrain and station data are simulated.

## Field Stock

The [standalone inventory app](examples/field-stock/index.html) has a sample ledger with **72 items in eight categories** and an empty personal ledger. In the sample ledger, search for `A01`, select **出库** (stock out) and paste these three lines.

```text
A01,2
A01,1
B02,4
```

The preview combines the two A01 rows into three units. If any item has insufficient stock, the whole transaction is rejected. After posting, you can reverse the latest transaction with a compensating entry or export the journal as CSV.

**The ledger lives in the current browser.** Edit in one tab and export a JSON backup before moving the folder, changing the port or clearing browser data. [User guide](examples/field-stock/README.md) · [Ledger logic](examples/field-stock/ledger.js)

![Eight industrial items drawn in code, with small versions on light and dark surfaces below.](examples/items-preview.png)

A [Python standard-library script](scripts/generate_items.py) draws the eight transparent SVGs. Run `python scripts/generate_items.py --out ./items-test` to generate a separate set. You can adjust the colors, copper windings, chip pins and fan blades in code.

## Build FieldFX

You'll need CMake 3.21 or later, a C compiler and a C++17 compiler. The Windows demo uses MSVC and the Windows SDK. Run these commands from the repository root to build, test and install into a local `sdk/` directory.

```sh
cmake -S assets/FieldFX -B build/fieldfx -DCMAKE_BUILD_TYPE=Release -DFFX_SHARED=ON -DFFX_EXAMPLES=ON -DFFX_TESTS=ON
cmake --build build/fieldfx --config Release
ctest --test-dir build/fieldfx -C Release --output-on-failure
cmake --install build/fieldfx --config Release --prefix sdk
```

On Windows, run `sdk/bin/fieldfx_demo.exe`. Press **F1 / F2 / F3 / F4** to select CPU, hardware D3D11, compatibility OpenGL or WARP, respectively. Keys 1–3 change the palette, Space toggles effects and Esc clears the canvas.

To reproduce the video, install Python 3 and FFmpeg with libx264 support. Choose an output filename that doesn't already exist.

```sh
python scripts/render_fieldfx.py sdk/bin/fieldfx_c.dll preview.mp4
```

[Build and API notes](assets/FieldFX/README.md) · [C ABI](assets/FieldFX/include/fieldfx.h) · [C++ wrapper](assets/FieldFX/include/fieldfx.hpp) · [Native integration](references/native-click.md)

## Check the assets and ledger

These checks use Python 3.10+ and Node.js. The browser examples run without Node.js.

```sh
python scripts/validate_assets.py
python scripts/generate_items.py --check
python scripts/export_tokens.py --check
node scripts/contours.test.cjs
node examples/field-stock/ledger.test.cjs
```

## License

This unofficial community project uses the [GNU AGPL v3](LICENSE).

[Asset catalog](references/assets.md) · [Audio integration and replacements](references/audio.md)
