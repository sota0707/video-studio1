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
