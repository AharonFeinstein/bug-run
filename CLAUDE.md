# Bug Run: notes for Claude

Pixel-art runner shooter in plain browser JS. No build step, no dependencies, no framework: `index.html` loads the
scripts in `js/` as classic `<script>` tags. Hosted on GitHub Pages; `sw.js` is a service worker that serves saved
files first (see Rules).

## Verify every change

```sh
node tools/smoke.mjs                      # mission 0 for 8 s; exits 1 on any uncaught error or console.error
node tools/smoke.mjs --missions all --secs 5 --shot /tmp/s.png   # every planet, plus a screenshot to look at
node tools/smoke.mjs --eval "S.en.length" # print any expression after the run; all game globals are reachable
node tools/smoke.mjs --setup "setTimeout(()=>{S.call=1;openCall();[...'DLURR'].forEach(dir)},2000)"
                                          # run code once a mission starts (here: call in the mech once the intro drop is over)
```

It serves the folder, drives headless Chromium (Playwright's cached shell, or `$CHROME`) over DevTools, holds fire,
jumps and fires rockets. It also checks that every painted image in `BUGART` decodes, has a transparent
background and has no magenta key colour left. Look at the screenshot for visual changes: the test can't judge art.

```sh
node tools/perf.mjs                       # load time on a 4x slower CPU and a 1.6 Mbit/s link: first visit, repeat, offline
```

Run it after anything that adds work at load (new sprites, new files). Reference (build 32): title screen drawn at
~0.8 s on a first visit and ~0.2 s on a repeat visit, main thread blocked ~0.2-0.5 s with no task over ~120 ms.
`tools/browser.mjs` is the shared headless-Chromium driver for both tools.

## Files (load order = this order; see the `<script>` tags in index.html)

| file | what's in it |
|---|---|
| `js/core.js` | `BUILD` tag, `W H G PX` (480x270 screen, ground y, player x), canvas `cv`/`x`, `mkc`, `lazy()`/`warm()`, `bake()` pixel-art baker, palette snap, `flash`, shape helpers `el poly ln rc` |
| `js/art-units.js` | Trooper sprite, the breakable enemy rig system (`mkRig`, `RIG`, `drawFoe`, `partImg`, `lost`), drawn bugs and robots |
| `js/bugart-data.js` | **Data only**, loaded `async` last: `BUGART`, base64 PNGs painted with Gemini, ~70 KB on one line. Don't read it; grep for keys (`ac sw cr sp br fl bo mk`). Its last line calls `loadArt()` |
| `js/art-painted.js` | Cuts `BUGART` images into breakable parts (`sprRig`, `artBugs`), armoured legs, the painted boss (`bossRig`, `bossBreak`) |
| `js/art-world.js` | Pods, props, icons, bug-planet backgrounds, terrain and obstacles (`genWorld`, `gAt`, `OBS`, `obsUpdate`, `drawTerrain`) |
| `js/art-robots.js` | Robot side (tank boss, dropship, city), `PLANETS` (mission list), `sel`, indoor rescue levels (`mkIndoor`, `CRATE`) |
| `js/audio.js` | WebAudio `SFX` and jingles, the m4a soundtrack (`TRKS`, `pickTrack`, `musStart/Stop`: plays only once fully loaded, no chiptune fallback), **and** the full-screen toggle |
| `js/behind.js` | The Experiments level (`PLANETS` entry with `exp`), seen from behind: `S.bh` state, `bhEnter`/`bhStage`/`bhUpdate`/`bhDraw`, its code-drawn sprites `BHA`, tuning in `BHC`. Its touch joystick is in input.js (`bhPad`, `stk*`, `body.bhv` styles) |
| `js/game.js` | Game state and simulation: `reset()` builds `S`, `start`, `pick`, combat (`breakPart`, `hurtE`, `hurtP`, `explode`), `spawn`, `update(dt)` |
| `js/draw.js` | `txt`, `draw()`, HUD, title / game-over / won screens, the `frame()` main loop |
| `js/input.js` | Keyboard, touch buttons, swipe call-in codes, starts the loop |

## How the code works

- `state` is `'title' | 'play' | 'pause' | 'over' | 'won'`. All per-run data lives in the global `S` (made by
  `reset()` in game.js): `S.p` player, `S.en` enemies, `S.bl` bullets, `S.eb` enemy bullets, `S.pt` particles,
  `S.gib` flying pieces, `S.boss`, `S.end` (flag-planting ending), `S.hold` (flag defence), `S.code` (call-in entry).
- Sprites are baked into offscreen canvases with `bake(w,h,g=>{...})`, then blitted. Enemies are rigs of separately
  baked parts; `e.m` is a bitmask of parts already shot off.
- **Heavy sprite sets are lazy** (`lazy(o,k,fn)` in core.js): built the first time they're read, or in idle time by
  `warm()` once the painted art has loaded, so the title screen appears fast on phones. Enemy rigs (`mkRig`,
  `sprRig` both register lazily in `RIG`), `TANK`, `BOS`, `IND`/`PIL` and `DV[3]` work this way. `start()` calls
  `prep(planet)` to build what that planet needs before the mission. A new big sprite set should be lazy too, and
  added to `prep()` if a planet needs it at once; cheap sprites can stay plain `const X=bake(...)`.
- Coordinates are game pixels (480x270); world x is screen x plus `S.scroll`.

## Rules and gotchas

- **One global scope.** Every top-level name in `js/*.js` is shared. Names must be unique across files: a second
  `function foo` in a later file silently replaces the first. (This happened: two `star` functions, so the flag's
  star never drew. That one is now `starShape`.) Grep for a name before adding it.
- **Load order matters for top-level code.** Code that runs at load (sprite baking, `const X=bake(...)`) can only use
  things from the same or earlier files. Functions called later, from `frame()`, can use anything.
- **Style:** the code is deliberately compact (short names, dense lines). Match it; don't reformat files.
  Long lines make the Edit tool's `old_string` easy to keep unique: quote a distinctive fragment, not the whole line.
- **Build tag:** `.githooks/pre-commit` bumps `const BUILD` in `js/core.js` when `index.html` or `js/` is staged.
  Don't edit it by hand. Hooks are enabled with `git config core.hooksPath .githooks`.
- **Script versions:** the same hook stamps `?v=<build>` onto every `js/` script URL in index.html. sw.js serves saved
  files first, so a js change only reaches players through a commit (new `?v`). Never hand-edit the `?v=`.
- **Service worker** (`sw.js`): the page is network-first with a 3 s fallback to the saved copy; everything else is
  saved-copy-first. It ignores `localhost`, so local edits on a localhost server always show (the tools use
  127.0.0.1 to test it). Unversioned files (music, font, icons) never refresh unless `C` in sw.js is bumped.
- **New js file:** add its `<script src="js/x.js?v=N">` tag in index.html in the right place (the hook keeps `N`).
- `README.md` lists the controls; update it when controls change. The in-page help (`<dl>` in index.html) explains
  enemies and pods; update it with gameplay changes.
- `mockups/` is gitignored scratch: the Gemini sprite workflow (`mockups/gemini/gen.py`, `mockups/process2.js`, not
  `process.js`, which leaves magenta). Big source images and spare m4a tracks in the root are gitignored too.
