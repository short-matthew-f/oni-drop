# [Oni Drop](https://short-matthew-f.github.io/oni-drop/)

Hold anywhere on the table to fire. Slide left and right to aim. The masks climb toward the red line. Each escape costs a heart, and an escaped king ends the run.

* Kunai pierce, shuriken come in pairs, and bombs explode on impact. Change weapon at any point.
* Gold pegs double power and violet pegs split shots. Bounce to charge Storm, then tap the blue bolt to strike the board.
* Start with 25 seconds. Gain time for cleared waves and pick a temporary charm every three clears. Every fifth wave has an Oni King. Clearing that wave unlocks a starting checkpoint in the Forge.
* Coins carry over even when the gate falls. Each column in the Forge is a permanent upgrade path. Buy one rank to reach the next node once you've seen the required wave.
* On a keyboard use arrows or A/D, Space to drop, 1–3 for weapons, X for Storm, F for Forge and P to pause.

Progress is local to this browser. Install from your phone's share menu for fullscreen play. After the first successful download the game can run offline. Updates are downloaded in the background and wait for a break in play.

## Run locally

Run `node test.mjs`, `node update-test.mjs`, then `node build.mjs`. Serve the resulting folder with `python3 -m http.server --directory _site 8080`. No external runtime dependencies. GitHub Pages builds from main.

## Playtest notes

* v1 prototype, automated. Holding still with shuriken charged nearly two Storms a second and beat aiming. Cap rewards at twelve distinct pegs per projectile and account for volleys when charging. In the revised fresh-save simulations, aiming at the lead mask every 280 ms reached wave 4 on average. Holding center reached wave 2 or 3.
* v1 phone build 1dce0d37bdfe7807, Chromium touch emulation. A blind tester swept with kunai, earned 59 coins on wave 3, bought damage and two energy ranks, and returned with 29 seconds. The tester missed the energy refill. Show the time reward on each clear and suggest Spirit well after an energy loss. Separate the wave record and earnings in the report.
* The same build passed offline reload, rotation both ways in a live run, restoring a paused run, choosing a charm, buying a permanent rank with earned coins and reloading. Checked the controls at twelve sizes including 320×568. Physical iOS testing remains open.

See [art notes](ART.md) for the background prompt and bundled font licenses.
