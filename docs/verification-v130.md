# Winter at Bankplassen — v1.30

This build starts at the published v1.29 release `edbc3ef6c1de2bd3becaeb38a5fe9d52d8f3b07a`. The Christmas ZIP opens at the Opera House postcard. The local server and canonical HTML accept `?mode=oslo` for the same entry. The conventional New York entry is available from Story.

## Title and delivery

The title uses eight full-body painted greeting poses registered to the same planted boots. Nicolai occasionally waves to the player. **Greet Nicolai** also plays his existing recorded laugh through the effects mixer and displays **Ho, ho, ho!**. Reduced motion holds a still pose and quiet snow. Leaving the title or hiding the tab stops the performance.

Three small groups occupy the painted city. The sleigh crosses the upper sky only during the middle of the delivery. At Bankplassen a separately drawn, four-bay elevation fits the inside of the painted office’s roof, side edges and sill. Its bronze doors and nameplates follow the supplied architectural reference. The six underlying panorama tiles, the Opera postcard and the native scenery paintings are the v1.29 files. The new sky snow sits behind the controls, character and course obstacles.

The uploaded *Winter Level Chorus* is the music for Oslo gameplay. The embedded MP3 is 1,864,642 bytes, with SHA-256 `2a32d5ebfeefb6a8ab56d4b89a85a5f8ea4ad921d78b7fd124d21f01135378f9`. The Christmas title uses the separately uploaded *Jingle Jamboree* (137.232 s, 48 kHz stereo, SHA-256 `4ad8003c0949469d2eee759084fc6e21784576e545e90c5e22e233d11c63ff36`). Leaving the Christmas tab for Story restores the original lounge track. The mixer handles the switch between title and gameplay music.

The final approach uses a separate elevation layer within the painted bank footprint. The two central bronze entrances each measure **74 × 94 native pixels**. Both nameplates measure **76 × 20**, beginning at y=501 in the original bank painting. Both sills are at y=615. Three façade samples from the rendered scene gave median RGB values of (170,151,134), (172,151,134) and (173,153,134). The glazing and bronze retain their separate colours. A cutoff at 49 seconds keeps the layer out of the middle of the course, with a two-second transition as the destination comes into view. The six panorama textures, Opera postcard, five native paintings and panorama baker match v1.29 byte for byte. Only the final arrival target moves to meet the left-hand bronze doors. The camera path is the original one. The main doors open on their hinges for the delivery. [Same-camera entrance comparison](../release/Oslo-v130-entrance-comparison.jpg)

## Build and playback

The approved standalone has 95 embedded assets, 90,355,780 bytes, and SHA-256 `a1815cbd0c3b638b6e8cb2bc26c69a8fc81736868a2aaaab041a73ec26faa138`. The release ZIP places those same bytes under the Christmas filename.

In the final 1440 × 810 gameplay capture at 59.94 seconds, the 171,837 pixels changed between the original frontage and the revised frontage were all inside the projected office face. The same-camera comparison includes a closer view of the two doors and their signs.

The ZIP contains one playable HTML file. A browser loaded that entry under its distributed filename on a fresh profile, disconnected after loading the document, and launched the delivery with zero asset requests or page errors.

Desktop and touch-emulated Chromium ran the title, greeting, original laughter, reduced-motion still, replay and return to Story. Both keyboard and touch could trigger the greeting and replay it. A direct Christmas launch and reselection used *Jingle Jamboree*, starting a run used *Winter Level Chorus*, and selecting Story restored the New York lounge recording. Tests matched the playing media elements to their file hashes, verified silent mute across tab changes, and exercised browser gesture recovery. A portrait visitor could greet Nicolai, turn the phone, resume and return to the winter title. The frame timings describe this cloud browser. [Title browser report](../release/Oslo-v130-title-browser.json)

The front-page clip captures the final title music, greeting and launch from the released HTML. The 19.93-second gameplay clip uses three excerpts of a collision-enabled delivery captured from the `d0354cf6…9d89` candidate immediately before the title music changed. Its footage uses the same course, office artwork and embedded *Winter Level Chorus* recording. It includes the early quay, the midpoint sleigh and the Bankplassen arrival.

On the final HTML, both Chromium profiles cleared all 11 obstacles, entered through the left Bankplassen doorway and preserved the previous Story selection. Standing under the first garland triggered the expected collision. The desktop gameplay samples measured 55.8–59.0 fps (16.8 ms p95). Touch-emulated gameplay measured 59.0–60.0 fps (16.7 ms p95). Both runs matched all six original panorama hashes and the independently measured doorway and fascia dimensions. [Course browser report](../release/Oslo-v130-course-browser.json)

## Reproduce

Run `npm ci`, `npm run build` and `node serve.mjs`. With the server active, run the following browser suites against the standalone HTML. The seasonal title suite also exercises the filename used in the playable ZIP.

```sh
STANDALONE_HTML=release/The-Long-Run-NBIM.html node tests/christmas-title.mjs
CAPTURE_V130=1 TEST_URL=http://127.0.0.1:4181/release/The-Long-Run-NBIM.html node tests/christmas-browser.mjs
node tests/standalone.mjs
node tests/christmas-physics.mjs
```
