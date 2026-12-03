import { typedAt, typingDone } from '../typing.js';
import { prog } from './ease.js';

// Terminal options for a typed command: the cursor is solid while typing and
// blinks once the command is complete; output lines start at outStart.
export function typing(s, local, outStart, outDur) {
  const reveal = prog(local, outStart, outDur);
  const blinkOn = Math.floor(local * 3) % 2 === 0;
  return {
    typed: typedAt(s, local),
    cursor: !typingDone(s, local) || (reveal === 0 && blinkOn),
    reveal,
  };
}
