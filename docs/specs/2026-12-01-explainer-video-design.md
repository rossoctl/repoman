# RepoMan Explainer Video — Design

Date: 2026-12-01
Status: Approved

## Goal

A 30–60 second (target ~40 s) animated promo that gets maintainers and
developers who already use AI agent harnesses to install RepoMan on their
GitHub organization with one command. Tone: humorous and dramatic, with
technical rigor. Premise: RepoMan is the repo man who comes for the broken
things in your org.

## Audience and success criteria

- Audience: maintainers and developers familiar with agent harnesses
  (Claude Code, Codex, Pi, others).
- Success: a viewer watching muted understands what RepoMan does, sees the
  four featured programs, believes the numbers, and leaves with the install
  command.
- Every on-screen claim is true or labeled ILLUSTRATION.

## Deliverables

1. `video/out/repoman-explainer-16x9.mp4`: 1920×1080, 30 fps, H.264
   yuv420p, AAC audio, ~40 s, loudness normalized to about −14 LUFS.
2. A contact sheet and per-beat stills from the final render.
3. Later (out of scope for this spec's first pass): 1:1 and 9:16 layouts
   and a README GIF, produced as re-layouts, not crops.
4. Later (optional): a narrated voice-over cut, decided after reviewing the
   first cut and ElevenLabs usage.

## Constraints

- Muted-first: captions carry the story; no voice-over in the first cut.
- No private infrastructure identifiers, real people, or non-public repo
  names on screen. Repo "cars" use generic labels (`api`, `docs`, `web`).
- ElevenLabs is free tier: at most 5 sound-effect generations, each cached
  by prompt hash; the tool refuses to call the API when a cached file exists.
- The API key is read at runtime from the file named by
  `ELEVENLABS_KEY_FILE` (default `~/.elevenlabs-repoman-key.txt`). It is
  never copied, logged, or committed.
- Render outputs, `node_modules`, and audio cache are gitignored.
- The contact-sheet QA loop is capped at 60 minutes.

## Story (beat sheet)

Total ~40 s. Captions are all-caps slab type.

| # | Time | Beat | On screen | Sound |
|---|---|---|---|---|
| 1 | 0–3 s | Cold open | Night lot of repo cars, flickering streetlight, clock at 4:00. "IT'S 4 A.M. YOUR ORG IS FALLING APART." | Low drone, lamp buzz |
| 2 | 3–6 s | Arrival | Tow truck with REPO/MAN on the door skids in. Logo stamps: "THE REPOSITORY REPOSSESSION UTILITY". | Screech, stamp, beat starts |
| 3 | 6–11 s | link-health | A car with a broken-chain "404" badge is hooked and hauled. Terminal: `link-health · 2 broken · issue filed · fix PR opened`. "DEAD LINKS? REPOSSESSED." | Winch, clunk |
| 4 | 11–16 s | dep-bump | Dependabot PR car gets a mustard wheel boot: "HIGH · SLA 7d · 19d OVERDUE". "STALE BUMPS? ON THE CLOCK." | Ticks, clamp |
| 5 | 16–21 s | pr-review | PR car carrying `.claude/settings.json` gets a "MUST-FIX" ticket, then "NEVER AUTO-APPROVED". | Paper slap, stamp |
| 6 | 21–25 s | weekly report | A clipboard drops onto the boss's desk: "WEEKLY REPORT · merged PRs · CI health · action items". "THEN IT TELLS THE BOSS (YOU)." | Thud, page flip |
| 7 | 25–27 s | Silence | Music drops out. A human cursor clicks Merge. "YOU STILL CLICK MERGE." | Near silence, one click |
| 8 | 27–32 s | The ledger | Three stamps, each with its own sub-label: "1,689 PR REVIEWS" / "735 PRs · 11 repos · 2 GitHub orgs"; "2,531 LINKS CHECKED PER SCAN" / "8 repos"; "37 OVERDUE DEPENDABOT PRS FLAGGED" / "of 64 open". Footer: "as of Nov–Dec 2026". | Loudest hit |
| 9 | 32–40 s | End card | Dawn over the same, now tidy lot. "YES! REPOSSESS MY REPOSITORIES!" · `/plugin marketplace add rossoctl/repoman` · "Agent Skills spec · Claude Code · Codex · Pi · and more" · "Open source · Apache-2.0 · $0" · github.com/rossoctl/repoman. | Resolve chord, horn |

Terminal lines in beats 3–5 carry a small ILLUSTRATION tag.

### Ledger figures and sources

| Figure | Source | As of |
|---|---|---|
| 1,689 PR reviews, 735 PRs, 11 repos, 2 GitHub orgs | Clawgenti review impact page (10 rossoctl repos plus one llm-d-incubation repo, 42 of the 1,689 reviews) | 2026-12-01 |
| 2,531 links checked per scan, 8 repos | `automation-health/link-health.md` in rossoctl/automation (rossoctl only) | 2026-11-11 |
| 37 of 64 open Dependabot PRs past SLA | `automation-health/automation-health.md` in rossoctl/automation (rossoctl only) | 2026-11-12 |

Excluded on purpose: estimated hours saved, PRs auto-opened, cumulative
issue counts that span the September counter reset, and broken-link trend
lines.

### Install claim

Only the Claude Code command is shown literally. The other harnesses are a
compatibility line based on the Agent Skills specification.

## Look

- Source: the RepoMan 90s print ad.
- Palette (one meaning per colour for the whole video):
  - cream `#F3EEDD` paper base, ink `#141414`
  - mustard `#E8B931` = RepoMan's action
  - magenta `#C8326E` = broken or overdue
  - navy `#1B2233` night overlay, lifting to a dawn wash in beat 9
- Type: condensed slab-sans headlines from a local font (Impact or
  similar, with fallback), monospace for terminals. No network fonts.
- Texture: subtle halftone grain, slight line wobble, stamps with rough
  edges and a ~2° tilt.
- Hero: flat side-view tow truck, mustard cab, black outlines, REPO/MAN on
  the door, animated hook and cable. Repo cars are rounded boxes with plates.
- Motion: spring easing with overshoot on stamps, cuts on the beat grid,
  one camera panning a single consistent lot, seeded randomness.

## Sound

- Music: code-synthesized 100 BPM 90s-promo loop (bass, stab, hats). Cuts
  sit on its grid. It drops out for beat 7 and hits hardest on beat 8.
- SFX: synthesized in code first. ElevenLabs only replaces an effect that
  sounds wrong, within the 5-generation budget.
- Mix: rendered offline, normalized with ffmpeg `loudnorm` to about −14 LUFS.

## Architecture

All under `video/` in the repoman repo.

```
video/
  index.html            preview: click to play with sound, ?t=12.5 freezes, scrubber
  package.json          playwright dependency only
  src/
    timeline.js         single source of truth: beats, start, duration, captions
    main.js             frame loop; draw(t) dispatches to the active scene
    kit/                rng (seeded), springs/easing, camera, grain,
                        draw helpers: truck, car, stamp, terminal, slab text,
                        layout(w, h) safe-area coordinates, text-box registry
    scenes/NN-name.js   one pure draw(ctx, t) per beat, no wall-clock reads
    audio/score.js      OfflineAudioContext render of the full track from the timeline
  tools/
    render.mjs          Playwright frames -> ffmpeg H.264; audio WAV; mux + loudnorm
    sfx.mjs             cached ElevenLabs sound-effect fetch
    qa.sh               contact sheet, beat stills, ffprobe and loudness checks
  assets/sfx/           cached effects (gitignored)
  out/                  renders and QA artifacts (gitignored)
  QA-LOG.md             one line per QA iteration
```

### Render flow

1. Headless Chromium loads `index.html?render=1`.
2. For frame i in 0..N−1, set t = i/30, draw, and send the PNG to ffmpeg's
   stdin.
3. The page renders the score offline and returns WAV bytes, written to
   `out/`.
4. ffmpeg muxes video and audio and applies `loudnorm`.

### Error handling

- The render fails on any page error or console error, any non-zero ffmpeg
  exit, or a frame count that differs from the timeline.
- `sfx.mjs` fails if the key file is missing and no cached file exists, and
  never prints the key.
- `qa.sh` checks every command's exit status and exits non-zero on any
  failed check.

## QA

- Contact sheet (24 tiles) and one midpoint still per beat, from the MP4.
- `ffprobe`: duration within the timeline ±0.1 s, 30 fps, 1920×1080, audio
  stream present.
- Loudness: integrated about −14 LUFS, beat 8 is the loudest window, and
  beat 7 the quietest.
- Text bounds: scenes register text boxes; the render fails if any box
  leaves the 5% safe area or overlaps another box in the same frame.
- Loop: look at the sheet, fix, re-render, log the change in `QA-LOG.md`;
  stop at 60 minutes.

## Review gates

1. Three style frames (beats 1, 4, 9) as PNGs, approved before animation.
2. First full render plus contact sheet.
3. Final render after the QA loop.

## Out of scope

- A 1:1 cut, and a 9:16 cut with scenes laid out natively. Scene coordinates
  are fixed to 1920x1080, so either needs a re-layout. The GIF and a 9:16
  cut that frames the 16:9 render were added after this spec was approved.
- Voice-over.
- Fixing the automation-health dashboard discrepancies.
