# Version 1.28 — Christmas in Oslo

## Run the delivery

Choose **Christmas in Oslo** on the title screen and select **Start the delivery**. Jump the parcel trolleys and slide under the garlands. The raised quayside and Santa Rally platforms are optional. At Bankplassen, Nicolai turns and walks the parcel into the office.

The chapter is available before any Story unlocks. It uses Santa Nicolai for this delivery and remembers the selected New York chapter and runner when the player returns. Story still contains three chapters. Endless still unlocks through New York Story.

## Release lineage and art

The restored branch tip was `55ec246b6245b40e66952002fe0406fc7a9db5da`. Before implementation, building it produced the same 73,827,607-byte HTML as the published v1.27 playable ZIP, with SHA-256 `c4230ade05656297466872812b225130e9de215f18b83ce5f5bda734e9e33f91`. All 40 baseline asset hashes match in v1.28.

The Oslo background is one continuous 6144 × 724 painting assembled from five native masters. Its six textures share a horizon and a single horizontal camera projection. The clothing uses the original character's registration in 32 poses. The costume build checks the silhouettes, foot registration and protected face pixels. The art rebuild tools are `tools/bake-oslo-panorama.py` (Python, Pillow, NumPy) and `tools/build-santa.mjs` (Node and ImageMagick 7). A normal game build uses the baked art and only requires Node.js 20 or later. [Location research](oslo-references.md)

## Physics and regression checks

- Four seasonal simulations at 120 Hz completed the full course at two widths. Each cleared all 11 hazards. The lower route used no platforms. The upper route landed on all eight optional platforms. The runs exercised slides, airborne doubles and the grounded chain that earns the triple jump.
- Thirty-two New York Story route probes verified obstacle and platform collisions across both runners, districts and routes.
- Endless retained all 22 section families, 45,824 checked terrain samples, 128 triple-jump bonus landings and 1,920 normally scheduled sections.
- Browser regression checks covered New York menu, unlock, keyboard/gamepad, retry and world-seed behavior. The Endless difficulty browser suite cleared 32 skill crossings, four earned triple-jump bonus routes and eight pace transitions across two runners and two viewport sizes.

## Compiled game and frame timing

The tested standalone HTML contains 87 embedded assets, totals 78,460,611 bytes, and has SHA-256 `44dab6f6d0047a86f3b5e163dcc4c639dba968d097a916e1cf86f6774dcb4ab7`. Both browser runs checked the document hash, cleared all 11 hazards with real collisions, turned into the lit doorway, lost on a missed obstacle after retry and restored the saved New York runner and progression. Neither run requested an external runtime asset or reported a page error. The six backdrop panels covered the viewport across all 601 sampled positions with zero vertical drift or uncovered joins.

| Chromium 156 profile | Renderer during samples | FPS at Opera, City Hall, Bankplassen | Frame interval p95 |
| --- | --- | --- | --- |
| 1280 × 720 desktop, Nicolai selected | Canvas after adaptive fallback | 59.5, 60.0, 60.0 | 16.7–16.8 ms |
| 740 × 360 emulated touch, Trond selected | Pixi WebGL | 59.0, 60.0, 60.0 | 16.7–16.8 ms |

Each checkpoint sampled 120 frames on the cloud machine. The mobile profile used Chromium touch emulation at device pixel ratio 1. Physical-device performance remains unmeasured. [Full browser report](../release/Oslo-v128-browser.json)

## Reproduce the checks

From the source directory, run `npm ci` for the locked browser test dependencies, `npm run build` for the self-contained HTML, and `node serve.mjs` to serve the game on port 4181. With the server running, use:

```sh
node tests/christmas-physics.mjs
node tests/story-route-physics.mjs
node tests/endless-generation.mjs
node tests/endless-difficulty.mjs
node tests/modes.mjs
node tests/standalone.mjs
TEST_URL=http://127.0.0.1:4181/release/The-Long-Run-NBIM.html node tests/endless-difficulty-browser.mjs
TEST_URL=http://127.0.0.1:4181/release/The-Long-Run-NBIM.html node tests/christmas-browser.mjs
```
