# The Long Run — cutscene production handoff

**Version 1.31 · ’Twas the Night Before Christmas Earnings.** Open `The-Long-Run-Christmas-in-Oslo.html` in the playable ZIP for the seasonal title. Santa Nicolai greets the player before the delivery. On the route, distant flurries cross the skyline, pedestrians follow the promenade, and the sleigh appears above the course. The Oslo stage plays the supplied winter recording. The original standalone filename remains the standard New York entry. Both files are built from identical source. The seasonal title opens on the harbour postcard. At Bankplassen, Nicolai turns into the left doorway. See the current title and course browser reports in `references/gameplay/`.

**Seasonal chapter.** Santa Nicolai carries Grete’s Christmas delivery from Bjørvika to Bankplassen. The new runner sequences and parcel props use native illustrated artwork. Snow crosses the harbour in layers. The suspended decorations leave a clear passage underneath for the slide. The existing Oslo landmark paintings and the three New York chapters remain the scene references.

Start with the standalone HTML in the playable ZIP. To edit the game, extract the primary source ZIP and run `node build.mjs` inside its `game/` directory. For the complete authoring project, also extract every native-art ZIP listed in `HANDOFF-METADATA.json` into the same parent directory. The single complete source ZIP already includes those files.

The route paintings are in `game/assets/oslo/masters/`, the Santa illustration sheets and registration script are in `game/assets/oslo-christmas/masters/` and `game/tools/build-santa.mjs`, and the parcel and suspended obstacle art is in `game/assets/oslo/masters/props/`. Rebuild the prop atlas with `game/tools/bake-oslo-props.py`. The desktop and mobile title captures, two browser reports and new course stills are in `references/gameplay/`. See `game/docs/verification-v129.md` for the earlier delivery checks and `game/docs/oslo-references.md` for the landmark research. The [v1.28 project](https://github.com/theagilepadawan/gamegame/tree/ecb386d6eed2a3075cb17564f20a2428c635fa10) preserves the earlier wardrobe and prop treatment.

This folder is a working brief for a fresh ChatGPT agent using the user's Runway plugin. It contains the complete editable game, native art references and production notes. **Version 1.27 retains the call introduced in 1.25, starting the call with the supplied vibration/ringtone mix and a GDL → Grete Direct Line animation. The clock is 06:00; Grete says “???” can meet Nicolai in Central Park in one hour. His first reply starts “Hellandussen, that’s great!”, with a hover/focus/touch translation. Grete arranges joggers at 505. Hold his surprised drawing on the first reply and through Grete's response; use the smile only on his final reply. Music pauses for ringing and dialogue. Story captions are unique per chapter. Endless retains constant acceleration and recurring IPO encounters. Its 22 seeded families now include raised double-jump landings, moving/crumbling stairs and a true triple-jump bonus route. Course difficulty advances at every half-step pace mark. Nicolai gently fades to 76% opacity as he walks into the subway or 505. Native district props, title thumbs-up/spotlight, rear-view entrances and the Next: Central Park shoe film remain. Other cinematic ideas below are proposals.**

Start with the packaged game and its current art. The user has invested heavily in character likeness, natural scenery placement and animation quality. Preserve those decisions while adding a small number of short, polished cinematic moments.

Version 1.22 keeps the normal run → four-pose turn → eight-pose rear walk at
both the 6 train and 505. The first Nicolai reply triggers the exclamation, the held
surprised expression and the supplied sound; the next click clears them.
See `game/docs/verification-v122.md` and the native assets in
`game/assets/boarding-v121/`, `game/assets/briefing-v122/` and `game/assets/story-v121/`.

Version 1.20 uses the approved minimal ink Grete portrait and a photograph-led
Nicolai face refinement in a cleaner call layout. The gift film plays only on
**Next: Central Park** after winning Midtown, with a separate quiet piano cue;
the actual film ending or Skip starts the Park. Direct map entry skips it.
See `game/docs/verification-v120.md`. The title music retains first-interaction
recovery and has no separate start-music button.

## Open these first

1. `HANDOFF-METADATA.json` — check `playableIncluded`. If true, open `playable/The-Long-Run-NBIM.html`. If false, follow `playable/BUILD-AND-PLAY.md` to recreate the exact verified HTML, or run the editable game locally.
2. `docs/01-project-and-style.md` — settled direction and current scope.
3. `references/` and `docs/06-asset-map.md` — visual authority and source mapping.
4. `docs/02-cutscene-slate.md` — proposed scenes, timing and storyboards.
5. `docs/03-runway-prompts.md` — generation workflow and pasteable shot prompts.
6. `docs/04-audio.md` and `docs/05-browser-integration.md` — sound, exports and safe integration.

Also read `docs/07-latest-direction.md`: the user's forthcoming intro reference video, the requested running-shoe transition after Midtown, and the current detailed, widely spaced New York art direction take precedence over older proposals where they differ.

`game/` is the complete editable source snapshot. With Node.js 20 or newer, run `node serve.mjs` in that folder and open the printed URL, or run `node build.mjs` to create one standalone HTML. Neither command requires an npm install or network access. `npm ci` is needed only for the browser test dependency. The release snapshot and file hashes supplied with the ZIP are the source of truth for the packaged revision; do not resume development from an older chat artifact.

The verified rebuild hash and instructions are in `playable/`. Oslo gameplay stills and a New York reference index are in `references/gameplay/`. Production textures, art masters and audio retain their native bytes. The precise v1.27 source and its earlier production references remain available from [the previous handoff](https://github.com/theagilepadawan/gamegame/raw/55ec246b6245b40e66952002fe0406fc7a9db5da/release/The-Long-Run-Cutscene-Handoff.zip).

## Paste this into the next ChatGPT session

```text
You are the cinematic director and technical collaborator for The Long Run,
the internal NBIM finance-themed platform game in this handoff ZIP.

Read START-HERE.md, docs/01-project-and-style.md and docs/07-latest-direction.md,
inspect the playable game and the actual references, then read the cutscene
slate, prompts, audio and integration notes. The latest-direction document
takes precedence over older proposals. Treat the packaged game as the source
of truth for existing behavior and distinguish user requests from treatments.

Use my installed Runway plugin. First inspect its current tools and supported
models, image-reference inputs, durations and output options; do not guess
API names or promise unsupported features. If a required capability is missing,
explain the specific limitation and prepare the best supported workflow.

We want a small set of short, high-quality, skippable cutscenes that look like
this game: detailed illustrated characters, strong likeness, beautiful New
York art and understated fund-world humor. Keep the current Nicolai and Trond
sprite style. Do not use the rejected cartoon sprite study or redesign the
characters. 505 Fifth must keep the electric-blue/cyan glass lobby, complete
paired revolving doors and the office host's supplied likeness/plum suit.
Central Park must preserve its original dreamy painting. Downtown now restores the complete warm paintings and camera from the supplied
HTML. The rejected full-screen river/cutout composition is gone. Midtown also returns to its warm complete paintings with calm horizontal scrolling
and fixed vertical framing. Five native storefront crops retain venue detail inside
those streets. Inspect downtown-scenery.js, midtown-painted.js, scenery.js, venue-details.js and the
current gameplay frames.
There is no added traffic or replacement panorama module in the runtime.
Keep full ordinary city blocks between venue discoveries; do not gather the
Easter eggs into one crowded view. Preserve the complete blue/cyan 505 entrance
and its glass detail. Use references/locations/INDEX.md to open the exact source
files in game/assets/. Current character, audio and gameplay systems remain.

For LR-OP-01, inspect the intro reference video I will supply before deciding
its animation treatment, pacing, camera or transitions. That video is not in
this ZIP. The 8–12 second Lower Manhattan preparation/run/title treatment is
only a suggestion. Do not invent the missing video's style.

For LR-SH-01, Nicolai must receive the exact Central Park running shoes after
completing Midtown, before Central Park. Preserve his trousers and costume.
The 505 office host presenting a shoebox, a 6–8 second edit and the caption
"Investing in the long run" are suggestions, not required staging. Use the
Park sprite sheets original-17/original-18, park-shoes.js and actual Park
gameplay to establish the exact trainers; the generic run extraction has
formal shoes.

Begin with ONE representative 5–6 second proof or excerpt. If the intro
reference is still unavailable, use the Park scenery proof or shoe continuity
work; finalize the intro treatment after inspecting the supplied video.
Compose its reference frame from the supplied assets and verify identity,
scale, architecture and pose before animation. Use image-to-video with a
simple motivated action and restrained camera movement. Keep generated text
out of the image; composite exact captions and branding afterward.

Show the first/last frame, a contact sheet and a playable review clip. Inspect
the entire clip for facial drift, foot sliding, malformed hands, suit/color
changes, repeated landmarks, bent architecture and abrupt loops. Record the
actual Runway settings, prompt, input filenames and output IDs. Continue the
chosen slate once its visual language is sound; keep iterations organized.

Deliver clean picture, mixed review video, audio stems, poster and first/last
frames, plus a shot manifest and concise integration notes. Do not invent
spoken quotes for real colleagues. Preserve the supplied laugh and existing
music choices. Keep the existing fund-history reveal and chapter progression.
The shoe scene belongs after Midtown completion and before starting Park;
do not interrupt the active course or force it on every retry. A separate
Park establishing shot or office greeting is optional, not an extra mandatory
film at the same transition. This ZIP includes the supplied gift film and its integrated player, the opening
call, and a gameplay preview of the rear-view subway boarding. The existing
fund-history reveal remains part of the game.
Implement integration only when requested; the current task is cutscene
production. Do not spend the session merely proposing to begin.
```

## Expected production folder

```text
production/
  references/                 # The exact input frames used for each shot
  shots/LR-OP-01/v001/         # Prompt, settings, native output, review and contact sheet
  edits/                      # Assembled timelines and caption/audio cue sheets
  delivery/                   # Approved exports, posters, stems and final manifest
```

Use `cutscene-manifest.template.json` as a starting schema. Empty output fields mean work has not been generated; they are not download URLs. Keep source files and alternate takes separate from approved delivery assets.

Two optional earlier boarding/office-entry recordings are linked with hashes in `references/gameplay/MOTION-REFERENCES.md`. Their native keyframes and complete animation implementation remain in this source handoff, as do the actual in-game gift film and its original source.
