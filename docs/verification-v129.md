# Christmas delivery — v1.29

This revision starts at `ecb386d6eed2a3075cb17564f20a2428c635fa10`. The approved Oslo skyline, camera projection and course are retained. The update replaces the Santa poses, parcel trolleys, pickups and overhead obstacle art and revises the snowfall and delivery notes.

## Play and inspect

On the title screen, choose **Christmas in Oslo** and **Start the delivery**. Jump the first loaded trolley and slide under the first hanging sign. Grete’s comments follow successful clearances. Finish the delivery or return to Story to resume the previous New York selection.

The standalone game and its artwork work offline. The source uses Node.js 20 or later. From the source directory, run `npm ci`, `npm run build`, then `node serve.mjs`. The default port is 4181.

## Artwork and build

Nine native ImageGen character sheets, including a dedicated stride transition study, supply 32 playable poses for running, standing, sliding, tumbling, turning and walking through the office door. The atlas builder registers the grounded poses against the existing contact coordinates and checks alpha bounds after decoding the final lossless WebPs. The title uses the same standing pose as the game. Four additional native paintings supply the postal trolley, wicker hamper trolley, wrapped gift and suspended garland. The delivery labels are live text on the painted objects.

All six Oslo panorama textures, the Opera postcard, the five native Oslo scenery paintings and all 282 pre-existing assets outside the Oslo directories match the v1.28 Git blobs byte for byte.

The standalone HTML embeds 88 assets in 80,045,075 bytes. Its SHA-256 is `ef7cc158b9c21ab16b506d7460ed84b7a5aaa9e2cd51853a7e2f58a0296d3054`.

## Collision, weather and frame timing

Chromium 156 loaded that exact standalone on a 1280 × 720 desktop and in a 740 × 360 touch-emulated viewport. Each run cleared all 11 obstacles, including five overhead signs, and reached the rear-view office entry. Both tested double and earned triple jumps. A held touchscreen slide cleared the first sign. Leaving Nicolai standing hit it at 9.375 seconds in both profiles. Comparing the rendered slide pose with each sign found 26–39 pixels of separation across the samples and zero painted pixels intruding into the open corridor.

Grete’s first two lines appeared after their corresponding clears. The existing New York selection and progression survived the delivery and retry. Sweeping 601 camera positions in each viewport covered all six sky panels and their five joins with zero gaps or vertical drift.

| Cloud Chromium profile | Snow renderer | Live flakes at Opera | Three 120-frame samples | 95th percentile frame time |
| --- | --- | ---: | --- | --- |
| Desktop | Canvas 2D adaptive fallback | 255 | 56.3, 57.6, 59.5 fps | 16.8 ms |
| Touch-emulated landscape | PixiJS 8.22.0 WebGL | 240 | 59.5, 59.0, 60.0 fps | 16.7–16.8 ms |

Paired frames with and without snowfall showed brighter snow pixels in all four horizontal quarters of each scene. Enabling reduced motion during the run immediately stopped the snowfall in both renderers. The compact measurements were taken in Chromium touch emulation. [Raw browser results](../release/Oslo-v129-browser.json)

The offline regression checked 40 baseline asset hashes, audio, city art and chapter switching. The Endless browser tests completed 32 skill traversals, four earned triple-jump routes and eight pace transitions across both runners and viewport sizes, with zero damage or errors. The deterministic course, seasonal physics, Story route and mode tests also passed.

## Reproduce the checks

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
