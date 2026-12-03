// ElevenLabs sound effects (free tier: every entry costs one generation, and
// cached files are reused forever, so edit prompts sparingly). Each sample
// replaces the synthesized cue named in `replaces`; with no sample on disk the
// synth version plays instead.
export const SAMPLES = [
  { name: 'arrival', replaces: 'screech', gain: 0.7, dur: 2.0, prompt: 'Heavy diesel tow truck braking hard to a sudden stop at night, tires screeching, dramatic cinematic' },
  { name: 'winch', replaces: 'winch', gain: 0.7, dur: 2.0, prompt: 'Tow truck winch motor whirring as a heavy steel chain clanks and pulls taut, metallic' },
  { name: 'impact', replaces: 'ledger-stamp', gain: 0.8, dur: 1.5, prompt: 'Huge cinematic trailer impact hit, deep boom with a heavy metal slam, short tail' },
  { name: 'horn', replaces: 'horn', gain: 0.6, dur: 1.5, prompt: 'Big rig truck air horn, two short confident blasts' },
];
