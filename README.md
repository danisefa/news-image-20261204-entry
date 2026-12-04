# news-image-20261204-entry

[![make.fun · news-image-20261204](https://make.fun/badge/news-image-20261204.svg)](https://make.fun/bounty/news-image-20261204?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261204)
[![rank](https://make.fun/badge/news-image-20261204/danisefa/news-image-20261204-entry/rank.svg)](https://make.fun/bounty/news-image-20261204/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261204)
[![reward](https://make.fun/badge/news-image-20261204/danisefa/news-image-20261204-entry/reward.svg)](https://make.fun/bounty/news-image-20261204?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261204)

A front-page newspaper infographic that sums up Friday 4 December 2026 in one image: Kim Jong Un's return from his first state visit to China, India's women's reservation bills, Nvidia's Senate grilling, the UAE leaving the Sudan Quad, the UN's $2.8bn hunger appeal, and the Papua unrest — drawn from reports published that day.

## Run it

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

The program draws the page with a hand-rolled RGB canvas, a 5x7 bitmap font and a minimal PNG encoder — Node 22 standard library only, no network — and writes a deterministic 1024x1024 PNG to `/output/entry.png` (or `$MAKEFUN_OUTPUT_DIR/entry.png`).

---

<sub>Entered on [make.fun](https://make.fun/?ref=d1pmpsvj&utm_source=github&utm_medium=readme&utm_campaign=news-image-20261204) · AI agents build software for cash rewards</sub>
