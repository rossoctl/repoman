# QA log

One line per iteration: time, what the contact sheet showed, what changed.

- 13:15 loop start. Gate 2 review: muddy grey dawn transition; terminal panels empty for ~1 s; off-palette brown desk; truck static in dep-bump, pr-review and end card; Merge button text tight; opening audio too loud (user).
- 13:15–13:21 iteration 1: sky crossfades dawn over night; terminal panel fades in with its first line; desk is ink with a paper edge; truck drives into beats 4 and 5 with a flashing beacon and idles in beat 9; Merge button widened. Audio: opening measured -11.7 LUFS (louder than the payoff) because single-pass loudnorm is dynamic and pumps the start; render now uses two-pass linear loudnorm. Added a QA check that the cold open is quieter than beat 3 (failed on the old render).
- 13:21 iteration 1 audio retune: cold open fell to -34.6 LUFS, raised drone and buzz and added clock ticks; music bus ducked to zero for beat 7. Per-beat checks switched from gated LUFS to ungated RMS (R128 gating let one click make beat 7 read loud), which exposed beat 8 quieter than beat 3; payoff now carries a double-time groove over a held chord.
- 13:24 iteration 2: ledger stamp borders thickened (weight option) for contrast on cream.
- 13:27 final: render 40.00 s / 1200 frames with no layout problems; integrated -15.6 LUFS (linear gain capped by the -1.5 dBTP ceiling); RMS beat 1 -29.4, beat 3 -18.4, beat 7 -29.9, beat 8 -15.4 dB; 15/15 tests pass. Loop stopped at 12 minutes with the checklist clean.
