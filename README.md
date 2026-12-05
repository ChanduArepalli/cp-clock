<p align="center"><img src="docs/logo.svg" width="120" alt="CP Clock logo"></p>

# CP Clock

A small, open-source desktop clock, timer and stopwatch with an animated 3D character standing on top.
The window has no box or frame: it is fully transparent, so only the character and a frosted-glass clock float over your desktop.

Built with [Tauri 2](https://tauri.app) and [Three.js](https://threejs.org) for **Windows**, **macOS** and **Linux**, on both Intel/AMD (x64) and ARM chips.

<p align="center">
  <img src="docs/screenshots/character-dentist.jpg" width="200" alt="Dentist · Green Scrubs">
  <img src="docs/screenshots/character-clinic.jpg" width="200" alt="Dental Clinic + Patient">
  <img src="docs/screenshots/character-ai.jpg" width="200" alt="AI Assistant">
  <img src="docs/screenshots/character-mechanical.jpg" width="200" alt="Mechanical Engineer · Workshop">
</p>

<p align="center"><b>Website:</b> <a href="https://cp-clock.chanduarepalli.com">cp-clock.chanduarepalli.com</a> · <b>Download:</b> <a href="https://github.com/ChanduArepalli/cp-clock/releases/latest">latest release</a></p>

## Features

- **Clock, timer and stopwatch** in a dark frosted-glass panel, with rolling digit animations
- **Animated 3D characters** that move on their own, react when you switch tabs, and celebrate when the timer ends
- **Your own picture**: upload any PNG and it becomes a 3D piece: the same picture on the front and back, joined by a solid edge coloured from the picture (rotate, sway or still)
- **Your own 3D model**: upload any glTF/GLB model (from Blender, Mixamo, Sketchfab, Ready Player Me…). It is scaled to fit and stood on the clock, and its own animations play: clips named idle, walk, wave or dance are used at the right moments
- **Teams-style pop-up**: a small widget appears only when you can't see the main clock (minimised, hidden, covered by other windows or on another screen). It floats above every app, on every desktop/Space and over full-screen apps, and follows you to the monitor you are using
- **Settings**: character, 12 h / 24 h / auto clock, pop-up on/off, window size (Small / Normal / Large), seconds on/off, five date formats, and a country picker that shows the time in that country
- **Tray / menu-bar icon**: open, turn the pop-up on or off, keep the main clock on top, quit
- A soft chime when the timer ends; closing the window hides it to the tray

## Characters

| | Character | What it does |
|---|---|---|
| <img src="docs/screenshots/character-dentist.jpg" width="110"> | **Dentist · Green Scrubs** (default) | Tooth-print surgical cap, glasses, headlight, mask, gloves. Thinks, walks, checks your teeth with a dental mirror, brushes a giant smiling tooth; floss dance when the timer ends |
| <img src="docs/screenshots/character-doctor.jpg" width="110"> | **Doctor · White Coat** | Stethoscope and head mirror. Listens with the stethoscope, wipes the screen; dances when the timer ends |
| <img src="docs/screenshots/character-clinic.jpg" width="110"> | **Dental Clinic + Patient** | A patient with toothache in a dental chair. Ouch → open wide → drill → tooth pulled → all better; both cheer when the timer ends |
| <img src="docs/screenshots/character-dalmatian.jpg" width="110"> | **Dog · Dalmatian** | A spotty Dalmatian on its rug with a bed, bowl and tennis ball. Wags, sits, offers a paw when you switch tabs, fetches the ball, naps; zoomies when the timer ends. No speech bubbles |
| <img src="docs/screenshots/character-retriever.jpg" width="110"> | **Dog · Golden Retriever** | Same tricks as the Dalmatian, with a feathery golden coat and tail |
| <img src="docs/screenshots/character-cat.jpg" width="110"> | **Cat · Ginger Tabby** | A striped ginger cat. Grooms its paw, stretches, bats a ball of yarn, curls up to nap, slow-blinks at you; chases the yarn when the timer ends |
| <img src="docs/screenshots/character-deer.jpg" width="110"> | **Baby Deer · Garden** | A young male deer with real deer proportions on a floating garden. Walks, grazes, sniffs flowers, watches a butterfly, leaps for joy. No speech bubbles |
| <img src="docs/screenshots/character-civil.jpg" width="110"> | **Civil Engineer · Site** | Hard hat and hi-vis vest on a site corner. Looks through a survey instrument, reads blueprints, measures with a tape; throws the hat up when the timer ends |
| <img src="docs/screenshots/character-software.jpg" width="110"> | **Software Engineer · Desk** | Seated at a desk with a live code monitor. Types, debugs, sips coffee, talks to a rubber duck, stretches; deploys when the timer ends |
| <img src="docs/screenshots/character-mechanical.jpg" width="110"> | **Mechanical Engineer · Workshop** | Coveralls and a working gear machine. Tightens bolts, inspects, turns the crank (the gears really turn); the machine runs with steam when the timer ends |
| <img src="docs/screenshots/character-ai.jpg" width="110"> | **AI Assistant** | A friendly white robot with a glass visor face and glowing core that floats above a charging pad (no legs; it glides from side to side). Thinks with orbiting data points, answers on a hologram panel, scans; celebrates when the timer ends |
| <img src="docs/screenshots/character-christian.jpg" width="110"> | **Christian · Cross & Dove** | A wooden cross with gold edges on stone steps, church candles and drifting petals. A white dove with an olive branch hovers above and flies slow circles around the cross. No speech bubbles |
| <img src="docs/screenshots/character-muslim.jpg" width="110"> | **Muslim · Crescent & Mosque** | A white mosque with a green dome and minarets on a base with a 786 plaque, a golden crescent and star kept upright and still above it, softly glowing lanterns, twinkling stars. No figures, no speech bubbles |
| <img src="docs/screenshots/character-hindu.jpg" width="110"> | **Hindu · Om** | A big, thick golden Om floating in front of a soft sun glow with rays that slowly brightens and fades. It sways gently, glows warmly now and then (and when the timer ends) and bows when you switch tabs. No speech bubbles |
| <img src="docs/screenshots/character-buddhist.jpg" width="110"> | **Buddhist · Dharma Wheel** | A golden eight-spoked Dharma wheel on a lotus that turns slowly, incense smoke and falling Bodhi leaves; a full "turning of the wheel" with a soft glow. No speech bubbles |
| <img src="docs/screenshots/character-venkatesha.jpg" width="110"> | **Om Namo Venkatesaya** | Sudarshana Chakra (spinning), Namam and Shankha on a lotus, with diyas and falling petals. An aarti circles it as part of the animation |
| <img src="docs/screenshots/character-christmas.jpg" width="110"> | **Christmas Tree** | A decorated tree on a snowy mound with a glowing star, baubles, twinkling string lights, presents, Santa with his sack, a snowman and falling snow. Santa waves and laughs "Ho ho ho"; when the timer ends the lights flash in rainbow colours and the presents hop |
| <img src="docs/screenshots/character-newyear.jpg" width="110"> | **New Year · Fireworks** | The coming year in gold (it updates itself; in December it shows next year) with fireworks, confetti, party lights and two champagne glasses that clink. Big fireworks finale when the timer ends |
| <img src="docs/screenshots/character-image.jpg" width="110"> | **My Image (PNG)** | Upload any PNG / JPG / WebP (transparent PNGs look best). The same picture shows on the front and back, joined by a solid edge in the picture's own colours, with a light sweep. Motion: Rotate, Sway or Still. The picture stays on your computer |
| | **My 3D Model (GLB)** | Upload a `.glb` (or a `.gltf` with everything embedded, up to 80 MB; Draco and Meshopt compression supported). It is scaled to fit, centred and stood on the floor. If the file has animations, clips whose names contain *idle*, *walk*, *wave*/*greet* and *dance*/*jump*/*cheer* play at those moments (otherwise the first clip loops). Models without animation rotate, sway or stay still. The file stays on your computer. Only use models whose licence lets you use them |

More characters are planned in [`MODELS-CHECKLIST.md`](MODELS-CHECKLIST.md).

## Screenshots

<p align="center">
  <img src="docs/screenshots/settings.jpg" width="200" alt="Settings">
  <img src="docs/screenshots/timer.jpg" width="200" alt="Timer">
  <img src="docs/screenshots/stopwatch.jpg" width="200" alt="Stopwatch">
  <img src="docs/screenshots/popup.jpg" width="150" alt="Pop-up widget">
</p>

(The coloured gradient in the screenshots stands in for your desktop, which shows through the transparent window.)

## Download

Installers are published on the [Releases](../../releases/latest) page and on the [website](https://cp-clock.chanduarepalli.com):

| System | File | Works on |
|---|---|---|
| **Windows 10 / 11** | `CP Clock_x.y.z_x64-setup.exe` (or `.msi`) | Most PCs (Intel / AMD) |
| | `CP Clock_x.y.z_arm64-setup.exe` | ARM laptops (Snapdragon, Surface Pro X) |
| **macOS 12+** | `CP Clock_x.y.z_universal.dmg` | One file for Apple Silicon (M1–M4) and Intel Macs |
| **Linux** | `CP Clock_x.y.z_amd64.AppImage` · `_amd64.deb` · `-1.x86_64.rpm` | Intel / AMD PCs (AppImage runs on any distro) |
| | `CP Clock_x.y.z_aarch64.AppImage` · `_arm64.deb` · `-1.aarch64.rpm` | ARM64 (e.g. Raspberry Pi 5) |

The installers are not code-signed yet, so the first launch shows a warning: on Windows choose *More info → Run anyway*; on Mac right-click the app and choose *Open*; on Linux make the AppImage executable (`chmod +x`) and run it. On Linux the transparent window needs a desktop with a compositor (GNOME, KDE and most others have one).

## Run from source

Requirements: [Node.js](https://nodejs.org) 20+, [Rust](https://rustup.rs), and the [Tauri prerequisites](https://tauri.app/start/prerequisites/) for your system (on Mac: `xcode-select --install`).

```bash
npm install
npm run tauri dev      # run the app with live reload
npm run tauri build    # build an installer for this computer
npm run dev            # preview just the window in a browser (no tray or pop-up)
npm run dev:site       # the website, with a live 3D preview of every character
npm run build:site     # build the website into dist-site/
```

In the browser preview you can pick a character with `?model=`, for example `http://localhost:1420/?model=deer`.

## Publish on GitHub (installers + website)

You don't need a Windows PC or a Linux machine: GitHub builds all the installers in the cloud (Windows x64 + ARM64, Mac universal, Linux x64 + ARM64), and the website is hosted on Netlify, which rebuilds it by itself on every push. Nothing to maintain.

1. Run the one-time setup with your GitHub name and repo name:
   ```bash
   ./scripts/setup-github.sh ChanduArepalli/cp-clock
   ```
   It copies the workflows from `github/workflows/` into `.github/workflows/`, points the website and this README at your repo, and makes the first git commit (it does not push).
2. Create an empty repo named `cp-clock` on GitHub, then:
   ```bash
   git remote add origin https://github.com/ChanduArepalli/cp-clock.git
   git push -u origin main
   ```
3. **Website (Netlify, one time)**: on [app.netlify.com](https://app.netlify.com) choose *Add new site → Import an existing project → GitHub* and pick `cp-clock`. Netlify reads `netlify.toml`, so just press **Deploy**. From then on every push to `main` updates the site automatically, and the download buttons always point at the newest release. (Prefer GitHub Pages? See the note at the top of `.github/workflows/pages.yml`.)

   **Own domain (`cp-clock.chanduarepalli.com`)**:
   1. In Netlify: *Domain management → Add a domain* → enter `cp-clock.chanduarepalli.com` → confirm.
   2. At your DNS provider for `chanduarepalli.com`, add one record:

      | Type | Name / Host | Value / Target | TTL |
      |---|---|---|---|
      | `CNAME` | `cp-clock` | `<your-site-name>.netlify.app` | Auto / 3600 |

      (Use the exact `…netlify.app` name Netlify shows for your site. If your DNS is behind Cloudflare, set the record to **DNS only** (grey cloud) so Netlify can issue the certificate.)
   3. Back in Netlify, wait for the domain to show as verified, then under *HTTPS* press **Verify DNS configuration**. Netlify issues a free Let's Encrypt certificate automatically, usually within minutes. Make `cp-clock.chanduarepalli.com` the **primary domain**, and the `netlify.app` address will redirect to it.
4. **Installers**: push a tag such as `git tag v0.1.0 && git push origin v0.1.0` (or run *Actions → Build installers → Run workflow*). About ten minutes later a **draft** release appears with the `.exe`, `.msi`, `.dmg`, `.AppImage`, `.deb` and `.rpm` files. Open it and press **Publish**; the website's download buttons then point straight at those files.

## Website analytics (optional)

To see how many people visit the website, from where, and which downloads they click: create a free Google Analytics 4 property at [analytics.google.com](https://analytics.google.com), copy its Measurement ID (`G-…`) into `GA_ID` in `site/config.js`, and push. With `GA_ID` empty, no analytics code is loaded. The site also sends `download_click` (with the platform) and `character_preview` events. If you expect visitors from the EU/UK, add a cookie-consent banner before turning it on.

## Project structure

```
index.html, mini.html        main window and pop-up widget
src/main.js                  clock, timer, stopwatch, settings, window sync, sound
src/styles.css               glass panel, digits, settings, layout
src/engine/character.js      3D stage, lights, move system, model switching
src/engine/icons.js          SVG icons for the speech bubbles
src/characters/              one file per character
  dentist.js  doctor.js  clinic.js  pets.js  deer.js  civil.js  software.js
  mechanical.js  ai.js  christian.js  muslim.js  hindu.js  buddhist.js
  venkatesha.js  christmas.js  newyear.js  image.js  model3d.js
  scenery.js                 shared petals and lamp flicker
src-tauri/                   the desktop app: windows, tray, pop-up rules, settings sync
public/draco/                Draco decoder for compressed 3D models (works offline)
site/                        the website (index.html, site.js, site.css, config.js)
netlify.toml                 Netlify build settings for the website
github/workflows/            build.yml (installers for every platform) and pages.yml (optional GitHub Pages); setup copies them into .github/
scripts/setup-github.sh      one-time GitHub setup
docs/screenshots/            images used in this README
MODELS-CHECKLIST.md          characters that are done and planned
```

## Add a character

Each character is a single file in `src/characters/` that returns a 3D group and its moves. See [CONTRIBUTING.md](CONTRIBUTING.md) for the step-by-step guide.

## Contributing

Ideas, bug reports and new characters are welcome. Please read [CONTRIBUTING.md](CONTRIBUTING.md) first, especially the note about using only pictures you have the right to share.

## License

[MIT](LICENSE)
