# Santa Nicolai · painted wardrobe, v1.29

The 32 gameplay poses come from nine transparent, full-colour ImageGen paintings in `masters/`. The original inputs were the approved Nicolai action sheet (`assets/original-27.webp`), flip sheet (`assets/original-28.webp`), turning and boarding sheet (`assets/boarding-v121/nicolai-board.webp`) and the supplied identity photograph in `handoff/cutscenes/references/source-photos/nicolai-user-reference.png`. Each four-cell guide retained the original pose order and camera direction.

`run-0.png` established the costume design. The remaining action sheets used it as a wardrobe reference alongside their pose guides and Nicolai’s portrait. `run-transitions.png` used a crop of the opposite contact in `run-0.png` to paint the extra weight-bearing and passing poses. The painted character wears a double-breasted garnet frock coat with embroidered oak leaves, ivory shearling, gold buttons and buckle, wool trousers, gloves and tall leather boots. Lighting and fabric folds are painted into each complete pose, including the tumbling and rear views.

## Rebuild

Run `node tools/build-santa.mjs` from the project root with Node 20+ and ImageMagick 7. The script cleans the generated alpha mattes, selects each pose, resamples proportionally, places it on its registered gameplay cell and writes the three lossless WebP atlases. It decodes those files to check each rendered pose stays inside the cell, with boot and slide contact within two native pixels of the original anchor. This artwork has its own painted faces and silhouettes. The original artwork remains available for every New York chapter.

| Atlas | Native size | Frames |
| --- | --- | --- |
| `santa-run.webp` | 2048 × 1536 | Six run phases, two idles, rise, fall, two palm-supported slides |
| `santa-flip.webp` | 2048 × 1024 | Eight airborne poses rotating through tuck and extension |
| `santa-board.webp` | 1448 × 1086 | Four approach/turn poses, eight rear walk poses |

The last four rear-facing paintings are reflected during packing to alternate the planted leg while keeping the pom on the same side. The old recoloured v1.28 suit and cap-only artwork can be retrieved from the v1.28 release commit `ecb386d6eed2a3075cb17564f20a2428c635fa10`.

## Title greeting · v1.30

The seasonal title uses a dedicated eight-pose performance. `masters/title/welcome.png` was painted with ImageGen from the full-body standing costume in the lower-right cell of `masters/run-1.png` and the supplied Nicolai portrait. `masters/title/salute.png` adds the open palm, wrist tip, lowering hand and amused expression using the first four poses as an additional reference.

Run `node tools/build-santa-greeting.mjs` with Node 20+ and ImageMagick 7. The packer registers the figure to a 450-pixel standing height and boot midpoint at x256, with the sole at y475. The original standing legs are shared below the coat to hold contact. After encoding, the script decodes the file to verify the eight distinct gestures and the planted boots.

`santa-greeting.webp` is a lossless 2048 × 1024 atlas with four columns and two rows of 512-pixel cells. In reading order the gestures are calm idle, noticing the player, low lift, high lift, open palm, wrist tip, release and chuckle.
