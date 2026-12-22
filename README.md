# Bug Run

A pixel-art runner shooter. Each mission drops you on a bug planet: run, jump ledges, pits and obstacles, blast bugs apart piece by piece, beat the boss, then plant the flag on the cliff.

Play: open `index.html` in a browser, or use the GitHub Pages link for this repo.

- **Keyboard:** Space/W jump · hold J/F fire · B/Shift block · E rocket · Q call-in (then arrow keys) · R reload · P pause · M music
- **Experiments** (last card on the map, seen from behind): hold Left/Right or A/D to run anywhere across the field, Space to jump; on a phone the buttons become a joystick on the left (tilt to run, tap to jump, tap again for a double jump) with Call-in, Rocket and Fire on the right. Call-ins work here; Block doesn't.
- **Phone/tablet:** on-screen buttons (Pause is above Jump). Swipe on the game screen to enter call-in codes. Starting a game goes full screen. Turn the phone sideways.

There's no build step: `index.html` loads the game code from `js/` as plain scripts. The bug bodies and the autocannon were painted with Gemini and are embedded in the page as small images; their legs, the trooper and everything else are drawn in code. The sound effects are made live in the browser, and the soundtrack is the m4a files next to the page.

## Development

- `node tools/smoke.mjs` plays each mission headlessly and fails on any error (needs Node and Chromium or Chrome). `--missions all`, `--secs N`, `--shot file.png`.
- `node tools/perf.mjs` measures load time on a slowed-down CPU and network (first visit, repeat visit, offline).
- `git config core.hooksPath .githooks` turns on the hook that bumps the build number on the title screen and the `?v=` on script URLs (needed: the service worker serves saved scripts first).
- `CLAUDE.md` maps the code for AI-assisted work.
