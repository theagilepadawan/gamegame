# The Long Run — NBIM Arcade

[Download the playable game](release/The-Long-Run-NBIM.zip?raw=1).

This version starts exclusively from the supplied **The-Long-Run-New-York-NBIM-Arcade (1).html**. The source hash is recorded in `BASELINE.json`. All 40 original art, audio, font and identity source assets are preserved byte for byte; the runtime uses new scenery and venue art where described below.

## Version 1.31.2 — ’Twas the Night Before Christmas Earnings

Unzip the playable game and open **The-Long-Run-Christmas-in-Oslo.html**. On the harbour postcard, greet Nicolai or start the run. *Jingle Jamboree* plays on the Christmas title. *Winter Level Chorus* accompanies the run from Bjørvika to Bankplassen, where Nicolai walks into the left bronze doorway. Open the present on the “God jul!” screen.

[Christmas title](release/Oslo-v131-title-desktop.jpg?raw=1) · [Centered route progress](release/Oslo-v131-hud-patch.jpg?raw=1) · [Christmas present](release/Oslo-v131-gift.jpg?raw=1) · [Bankplassen arrival in v1.31.0](release/Oslo-v131-arrival.mp4?raw=1) · [Doorway detail](release/Oslo-v131-entry-detail.jpg?raw=1) · [Editable game source](release/The-Long-Run-Cutscene-Handoff.zip?raw=1) · [Native artwork](release/Oslo-v131-Masters.zip?raw=1) · [Release checksums](release/SHA256SUMS.txt)

## Version 1.30 — Winter at Bankplassen

Unzip the playable game and open **The-Long-Run-Christmas-in-Oslo.html**. The Christmas menu plays *Jingle Jamboree*. On the harbourfront, **Greet Nicolai** plays his recorded laugh and a hand-painted wave. Choose **Start the delivery** to hear *Winter Level Chorus*. A walker and terrier, two friends with warm drinks and a commuter share the route. Watch the sky over the waterfront around the halfway mark. The last parcel goes through the bronze doors marked **Norges Bank** at Bankplassen 2.

The canonical development server opens on the New York Story menu. Use `/?mode=oslo` for a direct Christmas entry. The standalone seasonal edition remembers a mode you pick. The winter menu works in portrait and landscape. Gameplay uses landscape on a phone.

[The front page in motion](release/Oslo-v130-front-page.mp4?raw=1) · [Winter delivery clip](release/Oslo-v130-winter-delivery.mp4?raw=1) · [Entrance before and after](release/Oslo-v130-entrance-comparison.jpg?raw=1) · [Verification](docs/verification-v130.md)

For editing, extract the [v1.30 game source](https://github.com/theagilepadawan/gamegame/raw/989027ed45d260c750bb8b3bf1c4600681932a7b/release/The-Long-Run-Cutscene-Handoff.zip) and [v1.30 native artwork](release/Oslo-v130-Masters.zip?raw=1) into the same folder. Run `node build.mjs` in the extracted `game/` directory. [Release checksums](release/SHA256SUMS.txt)

## Version 1.29 — Grete’s Christmas delivery

Choose **Christmas in Oslo** and **Start the delivery**. Jump the wheeled parcels, slide under the hanging garlands and carry Grete’s gift across Oslo to Bankplassen. The signs hang from above and leave an open passage under the lights. Grete sends a delivery note when you clear particular parcels. Returning to Story restores your New York runner and chapter.

Nicolai wears an illustrated garnet coat with shearling trim, embroidered cuffs, brass buttons and leather boots. Layered snow drifts across the harbour and the promenade. Reduced-motion mode keeps the route clear of animated snow.

[Gameplay clip](release/Oslo-v129-delivery.mp4?raw=1) · [Costume and parcel details](release/Oslo-v129-details.jpg?raw=1) · [Nicolai’s run cycle](release/Oslo-v129-run-cycle.webp?raw=1) · [All 32 poses](release/Oslo-v129-costume-poses.png?raw=1) · [Verification](docs/verification-v129.md)

## Version 1.28 — Christmas in Oslo

The seasonal chapter introduced the route from Bjørvika past City Hall to Bankplassen, optional elevated paths and a rear-view office arrival. It is available on a fresh profile. [Oslo references](docs/oslo-references.md) · [Original verification](docs/verification-v128.md)

## Version 1.27 — Jump the spread

Endless difficulty now advances with each half-step pace increase. Four new
seeded gap families add raised landings, double-jump crossings, moving and
crumbling steps, and a high bonus route earned with a true triple-jump chain.
Landing windows tighten and combinations grow as the run advances.
[Implementation](docs/endless-v127.md) · [Verification](docs/verification-v127.md) ·
[Recommendations for the next version](docs/endless-next-version.md).

## Version 1.26 — Keep the pace

Nicolai fades gently into the subway and 505 as he walks inside. Endless now
accelerates at a constant rate, without a late-run slowdown. Four new seeded
challenge families combine mandatory slides, hurdles and varied gaps, with
clear landing and recovery space. Story courses retain their existing physics.
[Implementation](docs/endless-v126.md) · [Verification](docs/verification-v126.md).

## Version 1.25 — Grete Direct Line and changing markets

The opening call rings with the supplied vibration/ringtone mix while GDL
expands into Grete Direct Line. Hellandussen has an accessible translation,
the dialogue omits redundant clock references, and Story prop captions no
longer repeat within a chapter. Music stays paused throughout the call.

Endless accelerates slightly faster and occasionally offers an IPO Hype Machine
encounter. Its seeded price branches, warning times and safe passages vary;
later encounters increase the challenge. Clearing it awards leaderboard points
and returns smoothly to the same course position and pace.
[Implementation](docs/comms-and-endless-v125.md) · [Verification](docs/verification-v125.md).

## Version 1.24 — District props and a 06:00 rendezvous

Twelve newly painted obstacles give each district its own materials and visual
jokes, with native proportions, varied sizes and crisp lettering in the actual
plaques. The approved finance-caption pass is implemented. Fourteen authored
overheads now move at varied speeds; Endless receives spaced, seeded movers.
[Art and gameplay details](docs/obstacles-v124.md).

Grete calls at 06:00: an undisclosed “???” can meet Nicolai in Central Park at
07:00. She arranges his joggers at 505. Music pauses for the call; the supplied
reaction sound remains. Nicolai holds surprise for his first reply and smiles
for “Let’s see if active management can beat a taxi.”
[Verification](docs/verification-v124.md).

## Version 1.23 — A clean send-off in the spotlight

Nicolai and Trond lift one arm smoothly from the original title idle, hold a
thumbs-up and start the selected chapter. The jacket no longer has a transparent
mask seam; palm registration removes the double-hand dissolve. A stationary,
soft-edged spotlight keeps the character clear while the menu dims, then clears
before gameplay. The existing faces, outfits, shoes and map stay registered.
[Verification](docs/verification-v123.md).

The [complete finance-humour review](docs/finance-humor-review-v123.md) covers all
35 obstacle captions, plus signs, pickups and the five Endless ticker families.
Those recommendations were approved and applied in version 1.24.

## Version 1.22 — A clearer call and fairer courses

The larger retro comms screen holds Nicolai’s exclamation and surprised face
on his first reply, starting only when the reader advances into it. His approved
rear-view walk now also enters 505’s blue lobby. Midtown and Park have staggered
route obstacles, supported ledge challenges and jump-shaped reward trails;
uncollectible coins on the other route fade when the route is chosen. New
finance wording keeps the existing painted props. [Verification](docs/verification-v122.md).

## Version 1.21 — Boarding and a change of plan

Nicolai runs to the subway doorway, turns his back to the viewer and walks
slowly into the carriage. Twelve dedicated poses, grounded foot registration,
restrained perspective and the original handrail establish the depth.

Grete's first Central Park line triggers a gold exclamation above Nicolai and
the supplied reaction sound, through the existing effects mixer. Both pause
with a hidden tab; Skip cancels the cue. [Verification](docs/verification-v121.md).

## Version 1.20.1 — Destination lettering

Moved “Union Square” down five pixels in the train artwork's native coordinate
space, keeping the type size, perspective and horizontal placement.
[Verification](docs/verification-v1201.md).

## Version 1.20 — A quieter call and a change of pace

The opening call uses the approved minimal ink-cartoon Grete artwork and a
new Nicolai portrait refined against the user's photographs, retaining his
blue checked blazer and open collar. A spare two-portrait layout replaces
the route diagram and layered panels. Six dialogue beats, local expressions,
Skip and the title thumbs-up remain.

Midtown now shows results immediately. Its gift film plays only when the
player presses **Next: Central Park**, accompanied by a short, quiet piano cue.
Finishing or skipping the film starts Central Park. Selecting Central Park
directly from the map never plays the film. The train display now says
**Union Square**, with lettering aligned to the painted destination board.
[Verification](docs/verification-v120.md).

## Version 1.19.2 — Clean title screen

Removed the separate **Play opening music** button. Music still attempts
autoplay on load and resumes on the first real click, touch or keypress when
the browser requires it. Automatic playback on return from a level, the
existing sound controls, and saved mute/volume are retained. Page-generated
keypresses do not unlock browser audio permission.

[Verification](docs/verification-v1192.md).

## Version 1.19.1 — Opening music on the first touch

Title music starts automatically where the browser allows audible autoplay.
Otherwise a clear **Play opening music** control appears, and the first ordinary
title-screen touch or key starts the track. Touch release is now handled, fixing
the case where a second tap was needed. A suspended audio context no longer
silences direct media or reports playback as audible. Saved mute and volume
remain in effect until the player explicitly enables music.

Fresh browser profiles can still require a real user gesture; the game cannot
override that policy. [Audio verification](docs/verification-v1191.md).

## Version 1.19 — A call, a commute and a change of shoes

Nicolai's opening Story chapter begins with a short, colour conversation with
Grete: the investment meeting has moved to a walk in Central Park. Players
advance six lines or skip; the approved large title thumbs-up follows the call.
Stationary painted portraits use small mouth and blink patches. Trond's launch,
chapter browsing and Endless remain as before.

Downtown now ends at a recessed green 6 train, reached through an angled iron
station portal and a shallow stone approach. Feet and shadow follow the steps;
foreground architecture hides the runner as he boards. A blended stone
foundation connects the station to the existing street. Midtown has one 505
entrance, exclusively at the finish, with its host at the right. Its background
paintings and the other venues retain their placement and native assets.

After the Midtown arrival, the supplied four-second running-shoe gift video
plays before results. The encoded black top band is cropped out; all 121 frames
remain. The silent film uses softly ducked Midtown music, with Skip, hidden-tab
pause/resume and failure recovery. Both film and portraits are embedded offline.

Title music now attempts direct media autoplay before creating a Web Audio
graph. Where audible autoplay is permitted it begins without input. Where the
browser blocks it, the sound control reads **TAP / Start music**; the first tap
starts playback rather than muting. Saved mute and the user's volume persist.

[Verification and implementation notes](docs/verification-v119.md).

## Version 1.18 — A personal send-off and a proper destination

Confirming **Play** now gives the large title-screen character a relaxed
thumbs-up, held for two seconds before departure. Their original face, outfit,
body and shoes are preserved. The map keeps its familiar travel animation.
A voice-cue hook is ready for the user's forthcoming recording.

Three new detailed entrances complete the chapters: the Listing Bell pavilion,
Midtown's blue-lit 505 FIFTH entrance with its welcoming host, and Central Park's
Long View arcade. Each stands at the far right of the course.
The runner enters the structure and passes behind its stonework before results.
Mid-air arrivals land naturally. Reduced motion skips the decorative movement.
The warm scenery, venue placement, soundtrack and existing progression remain.

[Research, art direction and integration notes](docs/finish-and-launch-v118.md).

## Version 1.17 — Ready to run

Both map figures are 12.5% larger. Browsing keeps the familiar run between
destinations. Confirming **Play** gives a small thumbs-up, held for two seconds,
then starts the chapter automatically. There is no lowering animation. The
gesture uses new registered frames matching each approved runner; reduced
motion starts directly. Escape or a changed selection cancels the launch.

The title screen plays the supplied **Why talking to people is a superpower x
Mellow Lounge**, with a gentle fade-in and slightly softer volume. Its full
name appears in the five-second Now playing card. The recording loops, respects
mute and music volume, and stops when chapter music begins. Browsers that block
audible autoplay begin it on the first menu interaction.

## Version 1.16 — A little Manhattan and Trond's reveal

The chapter map now uses a crisp illustrated Manhattan, with Liberty Island,
One World Trade Center, Wall Street and the Brooklyn Bridge in Downtown;
Empire State, Chrysler and Grand Central in Midtown; and Central Park's lake,
Bow Bridge and Belvedere Castle. It is a schematic journey map, drawn as SVG
so the landmarks stay sharp on high-density screens.

Both map runners prepare briefly, follow the route with strides tied to distance,
and settle gently at their destination. Idle stays still. Reduced motion skips
the trip. Trond's first unlock immediately replaces the question marks, shows a
short warm reveal on results, and introduces his slot on the main menu. Selecting
him persists across reloads. Gameplay art, scenery and physics are retained.

## Version 1.15.1 — Kabin detail and classic obstacles

Kabin retains its accepted entrance placement and now includes the original
Norwegian flag and storefront detail. A cached Retina composite preserves the
native storefront pixels instead of reducing them before display. The warm
striped barriers and copper market boards return, with the current slope
alignment, readable Endless widths and moving hoist retained. The main 16-bit
track is displayed as **Downtown Good Company**; the recording and composer
credit are unchanged.

## Version 1.15 — Endless variety and mobile polish

The first Endless hills now arrive after a short safe lead, with irregular seeded
crests and valleys instead of a long fade into barely visible slopes. Gap-heavy
encounters stay in circulation. Single- and double-jump spans, uneven landing
banks and broad stepping-platform chasms appear earlier; wider gaps become more
common with distance. Opening obstacle widths now preserve the artwork's readable
proportions instead of shrinking with the starting speed.

Short landscape screens get a reflowed Story heading, a roomier chapter/Play layout
and larger touch targets. Phone gameplay has a fixed 7.14% closer view, with no
jump-driven zoom; the home view and minimum approach space remain intact.

The five-second music card has a custom vector record/sleeve, a clear “Now playing”
label, larger song text and a restrained fade. Actual playback still controls it.
`longRun.performance` exposes measured rolling FPS, frame/CPU p95, renderer,
resolution and zoom. Drawing follows requestAnimationFrame; physics uses fixed
120 Hz steps. The existing pixel-ratio cap adapts from 2.25 toward 1 under sustained
slow frames. These settings are not a guarantee of 60 FPS on every device.

The accepted city/Park artwork, Easter eggs and pending asset choices remain.
See [release verification](docs/verification.md) for test evidence and limitations.

## Version 1.14 — Story, Endless and asset choices

Story now focuses on the three chapters: no score HUD, result grades, high-score
records or leaderboard entry. Finish Opening Bell, Midtown and Central Park to
unlock Endless; existing completed profiles retain access. The next chapter
remains the default after a win. Old saved Story scores are left untouched.

Endless uses a stronger continuous terrain profile and fourteen seeded section
families. Unequal landing banks, continuously varied gap widths, stepping islands
and wide chasms replace the short uniform gaps. Broad platforms span the longer
chasms. Roofs are spaced farther apart, with mandatory ground hurdles placed
after them instead of beneath low platforms. Speed and combinations increase
with distance while recovery space remains. The seed still reproduces a route
independently of screen size, collection decisions and frame timing.

Choosing an upper Story route no longer deletes the scenery underneath it.
The unchosen branch remains visible behind the active route while preserving
the previous collision and reward rules. Downtown, Midtown and Park paintings,
venue detail, warm lighting, camera motion, runners and default obstacle art
are unchanged from version 1.13.

A minimal now-playing card appears for five seconds on each run/results page
and soundtrack change. It follows actual playback, including exclusive
Contrarian music, and hides when muted or paused. Track titles are editable in
`scripts/now-playing.js`: Midtown is “Good Company Never Dies”, Central Park is
“Diversified Ballad”, and Contrarian is “Good ol’ Company”, as supplied by the user.

[Review five city and five park art directions](release/The-Long-Run-Asset-Choices.zip?raw=1).
Unzip and open `index.html`: A is the actual old art, B–E are new proposals.
Each appears in detail and at gameplay size. The selector only copies choices
for discussion; none of the alternatives replaces runtime art yet. The Park
proposals cover benches and branches only. The separate `asset-options/`
folder contains the native concept atlases, lossless crops and review page.

[Cutscene production handoff](release/The-Long-Run-Cutscene-Handoff.zip?raw=1)
contains the current editable game, native references, audio, proposed shot
slate, Runway prompts and integration notes. Start with `START-HERE.md` inside.
The source rebuild is verified against the playable download. If including
both source and compiled HTML exceeds 100 MiB, the duplicate HTML is omitted
with exact rebuild instructions; the ready-to-play ZIP remains separate.
Unselected asset proposals are provided in the separate art review ZIP.

## Story and Endless

- **Story and Endless:** Daily Challenge and the separate Contrarian practice option are removed. The existing Contrarian pickup/event remains in gameplay.
- **Chapter journey:** a scrollable world map, touch dragging, mouse wheel, arrows and keyboard navigation, with clear progress, locked chapters and a miniature of the selected playable runner.
- **Progression:** wins in Opening Bell and Midtown default to Next chapter, including after the fund-history reveal and when using a controller. The Central Park finale defaults to Main menu. Losing a chapter defaults to Retry chapter.
- **Story courses:** fixed chapter terrain; seed and New world controls belong to Endless. Switching modes preserves the chosen Endless seed.
- **Landmark continuity:** Story follows a finite route without mirroring or repeating its landmarks. Endless continues through the original anonymous street tail without returning to WTC, Brooklyn Bridge or named venues; the current gameplay generator varies independently of that scenery loop.

The NBIM branding, music, both runners and their animations, unlocks, fund-history reveal, pickups, jetpack, boss, Endless leaderboard and environmental effects remain from the supplied build. Leaderboards remain local unless a remote service is explicitly configured.

## Play the download

Unzip `The-Long-Run-NBIM.zip` and open `The-Long-Run-NBIM.html` in a current browser. The HTML includes all game code, fonts, music and art. For an intranet or website, host that HTML as a normal static file. No build step or external CDN is needed to play it.

## Work on the source

Requires Node.js 20 or newer. The build and local server have no dependencies.

```sh
npm start
```

Open the URL printed by the server. `index.html`, `game.css`, `scripts/` and `assets/` are the editable source. `scripts/engine.js` contains the bundled game and Pixi runtime, formatted for maintenance. `scripts/downtown-scenery.js` restores the supplied complete street paintings; `scripts/midtown-painted.js` restores the warm Midtown paintings; `scripts/scenery.js` delegates all three districts; `scripts/venue-details.js` patches only six storefront areas once, at native source resolution. `scripts/park-scenery.js` preserves the original Park backdrop, `scripts/chapter-menu.js` controls the chapter map, and `scripts/endless-generator.js` owns seeded Endless generation. Retired panorama/traffic modules remain in the repository for history but are absent from the runtime and its asset dependency list.

```sh
npm run build
```

The self-contained release is written to `release/The-Long-Run-NBIM.html`. New image/audio files under `assets/` are embedded automatically when referenced by a literal relative path in the source.

After validating that build, `python tools/package-game.py` creates the playable ZIP with a short README, verifies its CRC and embedded HTML, and updates `release/SHA256SUMS.txt`. ZIP timestamps and file modes are fixed for reproducible packaging. After generating the matching cutscene handoff and current previews, run `python tools/package-game.py --checksums-only` to refresh their checksums. It excludes older preview versions and a handoff whose version or playable HTML does not match.

## Browser checks

```sh
npm ci
npx playwright install chromium
npm test
```

The current browser suite checks modes, map navigation, the actual uploaded Downtown layout and native non-venue pixels, warm Midtown composition, fixed backdrop positions during real jumps/flight, the office host, props, Park water, physical gaps and offline packaging. `tests/guidance-obstacles.mjs` checks collision-enabled traversal of the two moving hazards across both runners and all movement phases. Earlier composition/traffic tests remain historical where they describe modules no longer loaded. The release verification records which checks actually ran. Browser tests use `/usr/bin/chromium`; `CHROMIUM_PATH`, `PLAYWRIGHT_MODULE` and `TEST_URL` can select another installation or hosted build for the existing suites.

The Endless generation and independent collision-enabled fairness checks run directly in Node:

```sh
node tests/endless-generation.mjs
node tests/endless-fairness.mjs
```

Progress and local scores use the browser's local storage. The original `?unlock=all` URL option remains available for demonstrations; ordinary play retains chapter and runner unlocks.
