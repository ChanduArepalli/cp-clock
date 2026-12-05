# Contributing to CP Clock

Thanks for helping! Bug reports, ideas and new characters are all welcome.

## Getting started

```bash
npm install
npm run tauri dev
```

For quick work on a character you can also run `npm run dev` and open `http://localhost:1420/?model=<name>` in a browser.
In the browser console, `cpClock.play('wave')` (or any move name) plays a move straight away.

## Adding a character

1. Create `src/characters/<name>.js` exporting a build function, for example `buildPanda(opts)`.
2. The function returns an object with:

   | Field | Meaning |
   |---|---|
   | `root` | the `THREE.Group` added to the scene (feet on `y = 0`) |
   | named joints | groups the moves rotate or move, e.g. `body`, `neck`, `shL`, `elR` |
   | `rest` | the resting value of every animated channel, e.g. `{ 'body.py': 0.7, 'neck.rx': 0 }` |
   | `actions` | your moves: `{ idle, wave, celebrate, ... }`, each `{ duration(), pose(t, ctx, state, doc), fx?(t, doc), props?, bubble? }` |
   | `autoMoves` | moves picked at random while idle |
   | `danceMove` | the move played when the timer ends (`wave` is played when you switch tabs) |
   | `eyes`, `brows` | lists of meshes for blinking (can be empty) |
   | `propNames` | props shown only during some moves |
   | `view`, `shadow` | camera framing and ground shadow size (optional) |
   | `tick(time)` | optional, runs every frame (flags waving, butterflies, flames) |
   | `noBubbles` | `true` to hide speech bubbles |

   Channel names are `joint.axis`: `x`, `y`, `z` rotate, `rx`/`ry`/`rz` rotate too, and `py` moves up and down. Values are blended smoothly, so a move only needs to return target values.

3. Register it in `MODELS` in `src/engine/character.js`.
4. Add an `<option>` for it in the Character list in `index.html`.
5. Add a screenshot to `docs/screenshots/` and a row to the table in `README.md`.

The existing characters are good examples: `doctor.js` (simple), `deer.js` (own skeleton and moves) and `venkatesha.js` (a scene with no skeleton).

## Pictures and artwork

This is an open-source project, so **only add pictures you have the right to share**: your own artwork, artwork made for the project, or public-domain works. Please say where a picture comes from in your pull request.

Sacred and religious figures should be shown respectfully, with calm motion and no speech bubbles.

## Pull requests

- Keep changes focused; one character or fix per pull request is easiest to review.
- Run `npm run build` and check the app with `npm run tauri dev` before opening the pull request.
- Include a screenshot or short screen recording for anything visual.
