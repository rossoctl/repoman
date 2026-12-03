# RepoMan explainer video

A 40 second, 1920x1080, 30 fps animated explainer drawn on an HTML canvas with a
code-synthesized score. Headless Chromium (Playwright) renders it frame by frame
and ffmpeg encodes the MP4 and the README GIF.

## Prerequisites

- Node.js (developed on Node 25)
- `ffmpeg` and `ffprobe` on `PATH`
- The Impact and Menlo fonts installed locally. macOS ships both. The render refuses
  to start without them, since a fallback face would change every layout.
- Dependencies and the Playwright browser:

```sh
npm install
npx playwright install chromium
```

## Commands

Run these from this `video/` directory.

| Command | What it does |
|---|---|
| `npm run serve` | Serves a preview page with a scrubber. Click the canvas to play with sound. |
| `npm run still -- <t> <out.png>` | Renders one frame at `t` seconds and fails on layout problems. |
| `npm run render` | Full render to `out/repoman-explainer-16x9.mp4`. |
| `npm run qa` | Contact sheet, beat stills, and loudness checks into `out/qa/`. |
| `npm run gif` | README GIF at `out/repoman-explainer.gif` from the full render. |
| `npm run vertical` | 9:16 cut at `out/repoman-explainer-9x16.mp4`: the full render framed by a headline and the install line. |
| `npm test` | The test suite. |

Render options:

- `--from S --to S` renders a sub-range. Sub-ranges are video only, with no audio.
- `--no-samples` renders the synth-only score even when samples are present.
- `--out PATH` writes somewhere other than `out/`.

`tools/gif.sh <in.mp4> <out.gif> [--start S] [--width PX] [--fps N]` defaults to
`--start 2 --width 800 --fps 10`. The loop starts once the opening headline has
settled, and the skipped head plays at the end, so static previews show the headline.
To update the README asset, copy `out/repoman-explainer.gif` to
`../docs/assets/repoman-explainer.gif`.

The render fails on any text box outside the 5% safe area, overlapping text from
another group, a frame count that does not match the timeline, or a soundtrack that
is not exactly 40 seconds long. The test suite also checks that frames drawn out of
order come out pixel-identical.

## Sound effects

The score is fully synthesized by default. Four optional ElevenLabs effects (arrival,
winch, impact, horn) replace their synth versions when present in `assets/sfx/`.
That directory is gitignored, so a fresh clone renders synth only.

To fetch them, put an ElevenLabs API key in `~/.elevenlabs-repoman-key.txt`, or point
`ELEVENLABS_KEY_FILE` at another file, and run:

```sh
node tools/sfx-all.mjs
```

Files are cached by prompt and duration, so a cached effect costs no API call. Each
uncached effect uses one generation from the account's quota. Check the ElevenLabs
terms for your plan before publishing a render that uses them.
