![Endfield Frontend Style](docs/media/banner.png)

<p align="center">
  <a href="README.md">简体中文</a> &nbsp; / &nbsp;
  <a href="README.ja.md">日本語</a> &nbsp; / &nbsp;
  <a href="README.en.md">English</a>
</p>

# エンドフィールド フロントエンドスタイル

『アークナイツ：エンドフィールド』のデザインに着想を得た非公式の UI キットです。Codex のスキルとして既存のアプリに適用できます。CSS、素の JavaScript、SVG 素材、C/C++ のポインターエフェクトライブラリは、必要なものだけを取り出して使えます。

**[ソースを ZIP でダウンロード](https://github.com/Akira-Greyrat/Endfield-frontend-style/archive/refs/heads/main.zip)**　·　[スキル定義](SKILL.md)　·　[デザインガイド](references/design-system.md)　·　[DLL の描画動画](docs/media/fieldfx.mp4)

## ネイティブ DLL による描画プレビュー

[![FieldFX の描画例。3 回のクリックに続いて中央の長押しゲージがたまり、曲線状の軌跡が現れます。](docs/media/fieldfx.gif)](docs/media/fieldfx.mp4)

**[オリジナルの MP4 を見る](docs/media/fieldfx.mp4)**　·　[動画をダウンロード](https://github.com/Akira-Greyrat/Endfield-frontend-style/raw/refs/heads/main/docs/media/fieldfx.mp4)　·　[再現用スクリプト](scripts/render_fieldfx.py)

Windows x64 用の `fieldfx_c.dll` で全フレームを描画しました。Python がポインター座標と時刻を渡し、DLL が CPU で透明レイヤーを描画・合成します。FFmpeg でエンコードした動画は **900 × 400、60 fps、6 秒間、音声なし**です。上の GIF は同じ動画を 25 fps に変換したものです。

配色は 2 秒ごとに切り替わります。クリックで六角形の照準と二重のリングが広がり、1 秒間押し続けると目盛りが一周します。移動の軌跡は 240 ミリ秒残ります。入力はホストウィンドウ内で受け取ります。

## 北嶺の起動アニメーション

[![山の稜線を走査し、ロゴが現れた後に左右の幕が開いて地図を表示](docs/media/splash.gif)](docs/media/splash.mp4)

**[起動動画を見る · 1080p / 60 fps](docs/media/splash.mp4)** · [導入とカスタマイズ](references/splash.md) · [起動スクリプト](assets/endfield-splash.js)

解凍後に[巡回ルートのテンプレート](templates/survey/index.html)を開き、上部の再生ボタンを押すと **4.5 秒** の起動アニメーションが始まります。Esc キーまたは「跳过」で地図に移動できます。URL の末尾に `?splash=1` を付けると自動再生し、`?splash=orange` でオレンジに切り替わります。視差効果を減らす設定では地図がすぐに表示されます。

## まずは画面を見比べる

ZIP を展開し、[画面比較](examples/surfaces.html)をブラウザーで開くと、同じ画像でデスクトップ、公式サイト風、ゲーム内 UI、クラウドゲームの入口、プロモーションの 5 種類を比較できます。npm パッケージは不要です。GitHub 上の HTML リンクはソースを表示します。ローカルサーバーを使う場合は次の手順で起動します。

```sh
git clone https://github.com/Akira-Greyrat/Endfield-frontend-style.git endfield-frontend-style
cd endfield-frontend-style
python -m http.server 8765 --bind 127.0.0.1
```

起動後、[画面比較](http://127.0.0.1:8765/examples/surfaces.html)、[モーションラボ](http://127.0.0.1:8765/examples/motion-lab.html)、[資材管理アプリ](http://127.0.0.1:8765/examples/field-stock/)を開けます。サンプルの画面と詳細な設計資料は主に中国語です。

### Codex で使う

[SKILL.md](SKILL.md) が直下に来るように、リポジトリ全体を `~/.codex/skills/endfield-frontend-style/` に配置します。Windows では `%USERPROFILE%\.codex\skills\endfield-frontend-style` です。新しい会話で次のように依頼できます。

> $endfield-frontend-style を使って、設定画面のデザインを更新してください。フォームの処理とショートカットは維持してください。サイドバーは暗く、作業領域は明るくし、選択項目にはシグナルイエローを使ってください。動きは控えめにし、選択中もキーボードフォーカスが見えるようにしてください。

手動で組み込む場合は対象領域に `.ef` を付け、[基本 CSS](assets/endfield.css) を読み込みます。[拡張コンポーネント](assets/endfield-ui.css)と[操作用スクリプト](assets/endfield-ui.js)は必要に応じて追加してください。[組み込みガイド](references/integration.md)

## UI とモーション

![17 種類のモーションの抜粋。最後のコマは静止した地形図です。](examples/motion-preview.png)

[モーションラボ](examples/motion-lab.html)では **17 本のタイムライン**を一時停止、シーク、スロー再生できます。HUD の数値が切り替わる 360 ミリ秒前後や、長押しを途中でやめたときの戻り方を確認できます。OS で動きを減らす設定が有効でも手動でコマを送れます。

| サンプル | 試せること |
|---|---|
| [デスクトップ設定](examples/demo.html) | CPU、ネットワーク、バッテリーの表示、背景の切り替え、起動演出 |
| [コンポーネント](examples/variants-lab.html) | 入力チェック、チェックボックスの一部選択状態、確認ダイアログ、処理のキャンセル |
| [画面比較](examples/surfaces.html) | 5 種類のレイアウト、3 種類の配色、ライト・ダークテーマ |
| [モーションラボ](examples/motion-lab.html) | 見出しの登場、変換候補の表示、選択マーカーの移動、長押し |
| [倉庫 UI](examples/depot.html) | 矢印キーで資材を選び、2 種類の確認ダイアログを比較。再読み込みで在庫を初期化 |
| [集中タイマー](examples/focus.html) | 10 秒の試用モードで一時停止と再開を確認し、完了履歴を書き出す |
| [ロゴ工房](examples/brand-lab.html) | タイトルと英字の副題を編集し、透明背景の SVG または 2 倍解像度の PNG で保存 |
| [素材ライブラリ](examples/media-lab.html) | 背景 2 点、機能アイコン 26 点、カーソル 8 点の閲覧と効果音 7 点の試聴 |

## デスクトップの見出しとクリック効果

![タイトルバーのロゴ、二段の見出し、3 種類の配色](docs/media/desktop-title.png)

[デスクトップテンプレート](templates/desktop-title/index.html)で配色を切り替え、ダイアログを開いて「试按」を押すと、六角形の照準が表示されます。[見出しのスタイル](assets/endfield-desktop.css)と[クリック用スクリプト](assets/endfield-click.js)は個別に利用できます。

## v1.4.0 · 北嶺の巡回ルート · PC とモバイル

[オフラインテンプレート](templates/survey/index.html) · [導入ガイド](references/responsive.md) · [配色と動きの設定値](assets/tokens.json)

![等高線と巡回地点の順序](docs/media/survey.png)

地点 **05** をルートに追加し、順番を一つ前に移すと、経路、地点間の直線距離の合計、累積上昇量が更新されます。詳細は PC ではサイドパネル、狭い画面ではボトムシートで開きます。ルートは CSV に書き出せます。地形と地点は架空のものです。

## 資材管理アプリ「遠境物資台」

[独立アプリ](examples/field-stock/index.html)には **8 分類・72 品目**のサンプル台帳と、空の個人用台帳があります。サンプル台帳で `A01` を検索し、「出库」を選んで次の 3 行を貼り付けてみてください。

```text
A01,2
A01,1
B02,4
```

プレビューでは A01 が 3 個にまとまります。1 行でも在庫が不足していれば、伝票全体の登録を中止します。登録後は最新の伝票を逆仕訳で取り消したり、履歴を CSV に書き出したりできます。

**台帳は現在のブラウザーにのみ保存されます。** 編集にはタブを 1 つだけ使い、フォルダーの移動、ポートの変更、ブラウザーデータの削除前に JSON バックアップを保存してください。[操作ガイド](examples/field-stock/README.md) · [台帳ロジック](examples/field-stock/ledger.js)

![コードで描画した 8 種類の資材。下段は明暗の背景に置いた小サイズのアイコンです。](examples/items-preview.png)

透明背景の SVG は [Python の標準ライブラリだけを使うスクリプト](scripts/generate_items.py) で描画しています。`python scripts/generate_items.py --out ./items-test` で別のフォルダーに生成できます。配色、銅線の巻き数、チップの端子、ファンの羽根もコードで調整できます。

## FieldFX のビルド

CMake 3.21 以上、C コンパイラー、C++17 対応コンパイラーが必要です。Windows デモには MSVC と Windows SDK を使います。リポジトリのルートから以下を実行すると、ビルドとテストの後、ローカルの `sdk/` にインストールされます。

```sh
cmake -S assets/FieldFX -B build/fieldfx -DCMAKE_BUILD_TYPE=Release -DFFX_SHARED=ON -DFFX_EXAMPLES=ON -DFFX_TESTS=ON
cmake --build build/fieldfx --config Release
ctest --test-dir build/fieldfx -C Release --output-on-failure
cmake --install build/fieldfx --config Release --prefix sdk
```

Windows では `sdk/bin/fieldfx_demo.exe` を起動します。**F1 / F2 / F3 / F4** で順に CPU、D3D11 ハードウェア、OpenGL 互換プロファイル、WARP を選べます。数字キー 1〜3 は配色、スペースはエフェクトの切り替え、Esc は画面のクリアです。

上の動画を再現するには Python 3 と libx264 対応の FFmpeg を用意し、未使用の出力ファイル名を指定してください。

```sh
python scripts/render_fieldfx.py sdk/bin/fieldfx_c.dll preview.mp4
```

[ビルドと API](assets/FieldFX/README.md) · [C API](assets/FieldFX/include/fieldfx.h) · [C++ ラッパー](assets/FieldFX/include/fieldfx.hpp) · [ネイティブアプリへの組み込み](references/native-click.md)

## 素材と台帳のテスト

以下のチェックには Python 3.10 以上と Node.js を使います。ブラウザーでのサンプル閲覧に Node.js は不要です。

```sh
python scripts/validate_assets.py
python scripts/generate_items.py --check
python scripts/export_tokens.py --check
node scripts/contours.test.cjs
node examples/field-stock/ledger.test.cjs
```

## ライセンス

本プロジェクトは非公式のコミュニティプロジェクトです。ライセンスは [GNU AGPL v3](LICENSE) です。

[素材一覧](references/assets.md) · [効果音の組み込みと差し替え](references/audio.md)
