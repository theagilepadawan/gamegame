# Version 1.31 — ’Twas the Night Before Christmas Earnings

[Title playback and controls](../release/Oslo-v131-title-browser.json) · [Bankplassen arrival and complete course](../release/Oslo-v131-course-browser.json) · [Entrance recording](../release/Oslo-v131-arrival.mp4)

The harbour postcard reads **’Twas the Night Before Christmas Earnings**. The victory screen shows **Bankplassen · Christmas Eve** and the single-line greeting **God jul!**. A collision still shows the relevant obstacle advice. In a 960 × 540 game viewport, the renderer centers the rear walk on the left entrance at x=639.54. The boots cross the sill at y=380.02 and the cap clears the lintel by five game units. Nicolai stays fully visible until the bronze doors cover him. The silent recording uses the released standalone HTML. [Compare the doorway at the same point in the animation](../release/Oslo-v131-entry-detail.jpg).

Run `node tests/christmas-physics.mjs` to check the six supporting-foot contacts, doorway alignment, clearance and door timing. The four playthroughs cover two viewport widths, street and balcony routes, and grounded and late-jump arrivals. The standard New York entrance, handheld entrance, Endless difficulty and standalone checks also passed.

## Version 1.30 — Winter at Bankplassen

The [winter release verification](verification-v130.md) covers the title, the sleigh, the street population, soundtrack and office arrival.

## Version 1.29 — Winter wardrobe, parcels and snow

The [Christmas delivery verification record](verification-v129.md) covers the updated game, assets and release.

## Version 1.28 — Christmas in Oslo

The [Oslo verification record](verification-v128.md) covers the seasonal course, delivery, and release.

## Version 1.27 — Endless pace levels and skill crossings

See [the version 1.27 verification record](verification-v127.md) for pace boundaries,
raised/moving gap landings, double-jump routes and real grounded triple-jump
bonus routes. [Implementation](endless-v127.md) ·
[Proposed next pass](endless-next-version.md).

## Version 1.26 — Entrance depth and Endless challenge rhythm

See [the version 1.26 verification record](verification-v126.md) for the subtle
entrance fade, constant acceleration, four new challenge families and mandatory
slide passages. [Implementation](endless-v126.md).

## Version 1.25 — Grete Direct Line and Endless IPO encounters

See [the version 1.25 verification record](verification-v125.md) for the GDL ring,
accessible translation, unique Story captions, faster Endless ramp and varied
recurring IPO encounters. [Implementation and dialogue](comms-and-endless-v125.md).

The preceding district-art release is retained below for reference.

See [the version 1.24 verification record](verification-v124.md) for native art,
registration, live lettering, collision-enabled route witnesses, varied moving
obstacles, briefing audio and mobile/offline checks. The approved humour
recommendations are now implemented. [Implementation](obstacles-v124.md).

The [version 1.23 record](verification-v123.md) covers the retained clean title
thumbs-up and fixed spotlight. The new call holds surprise on the first reply
and during Grete's answer, then uses the smile for Nicolai's final line. Music
is paused throughout the conversation; the supplied reaction cue still plays.

See [the previous verification record](verification-v122.md) for the retained
checks. The larger retro call triggers and holds Nicolai’s surprised reaction
only on his first reply. His approved rear-view walk now enters 505 as well as
the subway. Midtown and Park receive fairer obstacle placement, supported ledge
rewards and sharper finance captions while keeping their existing artwork.

See [the lettering verification record](verification-v1201.md) for the retained lettering.
The [version 1.20 record](verification-v120.md) covers the retained story polish.
The [version 1.19 record](verification-v119.md) covers the retained film and
finish structures; [version 1.19.2](verification-v1192.md) covers title autoplay.

The opening call uses the approved sketch-style Grete portrait and a Nicolai
portrait refined from the supplied photographs, within the larger retro comms
layout. Local speech and blink patches hold each head and body still. The
approved title thumbs-up follows the call. Downtown ends at the recessed 6
train, whose destination board reads “Union Square,” aligned with its perspective.

Midtown completion opens results immediately. Only “Next: Central Park” plays
the cropped user-supplied gift film, with the original quiet piano cue “A change
of pace.” Its actual ending or Skip starts Central Park. Direct map selection
of Central Park bypasses the film.

Title music attempts autoplay directly. When the browser requires a gesture,
the first ordinary click, touch release or keypress starts it. The separate
music-start button is removed. Suspended audio is not reported as audible.

The current city paintings, camera, remaining Easter-egg positions, gameplay
sprites, Story/Endless progression and original source assets are retained.
The previous release evidence is in [version 1.18](verification-v118.md).
