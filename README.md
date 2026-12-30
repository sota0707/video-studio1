# video-studio1

Claude Code と [Lemo-Opuscar](https://github.com/lemomo-ai/lemo-opuscar) で、コードだけで動画を作るためのリポジトリです。

## 必要なもの

- Claude の有料プランと Claude Code
- Node 20 以上、ffmpeg 7 以上、Python 3.11 以上(または uv)

## 使い方

1. このリポジトリを clone し、フォルダ内で `claude` を起動する
2. フォルダを信頼するか聞かれたら承認し、プラグインの導入を案内されたら許可する
   (案内が出ない場合は、ターミナルで次を実行)

   ```sh
   claude plugin marketplace add lemomo-ai/lemo-opuscar
   claude plugin install lemo-opuscar@lemolab
   ```

3. 一文で頼む。例:「水彩スタイルで、会社紹介の30秒動画を縦で作って」

スタイル一覧: https://lemomo-ai.github.io/lemo-opuscar/

初回はスキル本体が `~/lemo-opuscar` にダウンロードされます。1本あたり30〜60分ほどかかり、使用量も多めです。

## 同梱の Lemo-Opuscar

`lemo-opuscar/` に Lemo-Opuscar の本体(演出ガイド、制作ツール、全スタイルの `STYLE.md`)を入れてあります。

- 元: https://github.com/lemomo-ai/lemo-opuscar (コミット `439b98a`、2026-11-26)
- 省いたもの: 見本動画のソースとポスター、ギャラリー、README 用の画像、`.github/`。必要なら元のリポジトリを見てください
- 作者: Lemomo (LemoLab)。コードは MIT、ガイド(`*.md`)は **CC BY-NC 4.0(非商用)**。第三者の素材はそれぞれのライセンス。詳しくは `lemo-opuscar/LICENSE`
- 自動では更新されません

プラグインは通常 `~/lemo-opuscar` に本体をダウンロードします。同梱のものを使うときは、このリポジトリのフォルダで次のように起動します。

```sh
LEMO_OPUSCAR_HOME="$PWD/lemo-opuscar" claude
```
