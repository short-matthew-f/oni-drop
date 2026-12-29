# [Oni Drop](https://short-matthew-f.github.io/oni-drop/)

Hold anywhere on the table to fire. Slide left and right to aim. The masks climb toward the red line. Each escape costs a heart, and an escaped king ends the run.

* Kunai pierce, shuriken come in pairs, and bombs explode on impact. Change weapon at any point.
* Gold pegs double power and violet pegs split shots. Bounce to charge Storm, then tap the blue bolt to strike the board.
* Start with 25 seconds. Gain time for cleared waves and pick a temporary charm every three clears. Every fifth wave has a guardian. Blue wards absorb hits. Storm strips them all.
* Tap the wave number for the map. Follow twelve realms of 65 waves each, ending with the Eclipse Dragon at wave 780. Every cleared wave saves your place. If you fall fighting a guardian on your furthest wave, the surviving guardian keeps its remaining health. You can also replay earlier stretches from the map.
* Each realm has its own green-ringed special peg, starting in wave 6. Defeat the three-stage guardian at the end of a realm to carry that peg elsewhere. Swap back to local pegs between runs. After the dragon you can continue in Endless.
* Coins carry over even when the gate falls. Each column in the Forge is a permanent upgrade path. Buy one rank to reach the next node once you've seen the required wave.
* On a keyboard use arrows or A/D, Space to drop, 1–3 for weapons, X for Storm, F for Forge and P to pause.

Progress is local to this browser. Install from your phone's share menu for fullscreen play. After the first successful download the game can run offline. Updates are downloaded in the background and wait for a break in play.

## Ascensions

Tap the wave counter, then **Ascensions**. Between runs you can try a single practice wave, including the path's bonus. Practice never spends campaign coins or unlocks anything.

Defeat the Eclipse Dragon on Classic wave 780 to choose a path. Each ascension starts with an empty Forge and wallet on wave 1 and grants a permanent bonus to every path, including Classic. Finish its 120 waves to unlock the next choice. Each path has its own upgrades, realm pegs, checkpoint and Endless record. Switch freely between unlocked paths outside combat.

| Path | How to play | Shared bonus |
|---|---|---|
| Rebound | Drag anywhere to move the paddle. Catch falling weapons and spent blue shots to return them at triple power, recover a little energy and charge Storm. | +1 starting heart and +15% damage |
| Volley | Aim and release a fan. Enemies and the clock freeze between shots. Switch weapons or use Storm while planning. | +5 seconds per run and +25% kill coins |
| Watchtower | Choose a weapon and tap a peg above the pink line. Three towers start the battle. Tap to refit and recharge a tower, or tap another peg to replace the oldest, marked 1. Towers fire twice as fast for seven seconds after placement. | +25% Storm charge and +30% Storm damage |

On a keyboard use the arrows and Space to position a tower, release Space to fire a volley, or press Space and move with the arrows to catch shots. Finish all three ascensions to earn Phoenix. Once per run when the gate falls it refills hearts, charges Storm and knocks back an escaping boss.

## Run locally

Run `node test.mjs`, `node update-test.mjs`, then `node build.mjs`. Serve the resulting folder with `python3 -m http.server --directory _site 8080`. No external runtime dependencies. GitHub Pages builds from main.

## Campaign length

The target is 3–4 hours from a new save to the first dragon clear. The in-game battle clock counts live combat only. The table below estimates a whole playthrough, including transitions and choices. These are accelerated simulations, with no idle time or offline progress.

| Play style | Combat minutes | Between waves | Estimated decisions | Estimated total |
|---|---:|---:|---:|---:|
| Aim bombs | 143 | 12.5 | 49 | 3h 24m |
| Switch weapons | 154 | 12.5 | 49 | 3h 36m |
| Aim shuriken | 155 | 12.5 | 49 | 3h 37m |
| Sweep with kunai and Storm | 170 | 12.5 | 51 | 3h 54m |
| Sweep with kunai, first charm, no manual Storm | 173 | 12.5 | 51 | 3h 56m |

Run `node pace.mjs casual --budget=human --seed=42`. Replace `casual` with `aim`, `bomb`, `mix`, or `sweep` for the other paths. The simulation uses normal fixed-step physics, earned coins, the Forge suggestion and the regular retry point. It budgets 5 seconds per charm, 5 per loss or 9 per realm clear, 4 per shop visit and 3 per purchase. Use `--budget=fast` to compare faster taps. A sixth run with independently chosen damage upgrades and carried Spark pegs (`bomb --seed=5 --pin=3 --shop=power --budget=human`) estimated 3h 28m. Real play will vary.

## Playtest notes

* v3 ascensions, release `2df0e53749185363`. Run `node ascend-pace.mjs 1 42 normal` for Rebound, 2 for Volley or 3 for Watchtower. Simulating each as the first path took 22, 28 and 26 combat minutes respectively. With the first charm, no manual Storm and no tower refits (`casual`), the same paths took 33, 34 and 46 combat minutes. These are optional after the original campaign. Planning, setup, wave transitions and shopping are extra.
* Tests covered all six unlock orders. An early Phoenix revival let an escaped boss count as defeated. The regression check requires the boss to remain alive at its previous health. Rounding each Volley independently also hid several Quick Hands ranks, so each weapon carries fractional shots forward.
* In phone-sized Chromium, a second tab could erase a new path when the old tab closed. The single-path save now imports into a separate multi-path slot and stale tabs stop writing. Verified the two-tab case, offline reload, legacy wallet and upgrades, saving deployed towers, and trial isolation. Physical iOS testing remains open.

* v2 campaign, release `752f0f899b879ccb`. The previous checkpoint shortcut left an aiming player at wave 21 with 63 consecutive runs without a new clear. We changed the health curve, retained boss damage and moved the default retry to the first uncleared wave. A 960-wave trial ran over four hours for a casual sweep, so we kept 65 waves per realm. The five seed 42 paths in the table had at most one consecutive run without progress.
* An earned save with over 100 weapons on screen obscured enemies on a 390×844 emulated phone. We moved enemies in front of shots and shortened trails during volleys. The touch test cleared the final battle and reloaded in Endless at wave 781. Browser checks also covered realm rewards, switching pegs, replay selection and a return to the furthest wave. The campaign simulations do not measure human attention or time away from the game.


* v1 prototype, automated. Holding still with shuriken charged nearly two Storms a second and beat aiming. Cap rewards at twelve distinct pegs per projectile and account for volleys when charging. In the revised fresh-save simulations, aiming at the lead mask every 280 ms reached wave 4 on average. Holding center reached wave 2 or 3.
* v1 phone build 1dce0d37bdfe7807, Chromium touch emulation. A blind tester swept with kunai, earned 59 coins on wave 3, bought damage and two energy ranks, and returned with 29 seconds. The tester missed the energy refill. Show the time reward on each clear and suggest Spirit well after an energy loss. Separate the wave record and earnings in the report.
* The same build passed offline reload, rotation both ways in a live run, restoring a paused run, choosing a charm, buying a permanent rank with earned coins and reloading. Checked the controls at twelve sizes including 320×568. Physical iOS testing remains open.

See [art notes](ART.md) for the background prompt and bundled font licenses.
