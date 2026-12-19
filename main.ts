// Fastest Log Secret Redactor: mask API keys, emails and card numbers.
// Sequential semantics, in this exact order:
//   1. /(sk|pk|mfk)_[A-Za-z0-9_-]{12,}/g            -> [KEY]
//   2. /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g -> [EMAIL]
//   3. /\b(?:\d{4}[- ]?){3}\d{4}\b/g                -> [CARD]
// Passes 1 and 3 use the patterns verbatim. Pass 2 uses a scanner anchored
// on '@' (indexOf) that reproduces the regex's leftmost-match behaviour
// exactly: a match holds exactly one '@', matches ordered by start are
// ordered by their '@', the local part is the maximal run of local-part
// characters before the '@' (clamped to the end of the previous match),
// and the domain end is set by the rightmost dot that still has at least
// one domain character before it and at least two letters after it, taking
// all consecutive letters (the regex's greedy domain + backtracking).
// The email regex itself is the slow path on log text (it retries at every
// word character); the anchored scanner is linear and far faster.
// The file is handled as latin1 so every byte maps to one character: all
// pattern characters are ASCII, bytes >= 128 are non-word characters just
// like the non-ASCII characters they encode, and writing latin1 back
// reproduces every untouched byte exactly (UTF-8, CRLF, no trailing LF).
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';

// Character-class tables (latin1 text: every char code is <= 255).
// LOCAL = [A-Za-z0-9._%+-], DOMAIN = [A-Za-z0-9.-], LETTER = [A-Za-z].
const LOCAL = new Uint8Array(256);
const DOMAIN = new Uint8Array(256);
const LETTER = new Uint8Array(256);
for (let c = 48; c <= 57; c++) LOCAL[c] = DOMAIN[c] = 1;
for (let c = 65; c <= 90; c++) LOCAL[c] = DOMAIN[c] = LETTER[c] = 1;
for (let c = 97; c <= 122; c++) LOCAL[c] = DOMAIN[c] = LETTER[c] = 1;
LOCAL[46] = LOCAL[95] = LOCAL[37] = LOCAL[43] = LOCAL[45] = 1;
DOMAIN[46] = DOMAIN[45] = 1;

const inDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const name = readdirSync(inDir)[0];
const id = name.endsWith('.in') ? name.slice(0, -3) : name;

let text = readFileSync(inDir + '/' + name).toString('latin1');
text = text.replace(/(sk|pk|mfk)_[A-Za-z0-9_-]{12,}/g, '[KEY]');
text = redactEmails(text);
text = text.replace(/\b(?:\d{4}[- ]?){3}\d{4}\b/g, '[CARD]');

const outPath = outDir + '/' + id + '.out';
try {
  writeFileSync(outPath, Buffer.from(text, 'latin1'));
} catch {
  mkdirSync(outDir, { recursive: true });
  writeFileSync(outPath, Buffer.from(text, 'latin1'));
}

function redactEmails(s: string): string {
  let at = s.indexOf('@');
  if (at < 0) return s;
  const n = s.length;
  let parts: string[] | null = null;
  let last = 0;
  let resume = 0;
  while (at >= 0) {
    let i = at - 1;
    while (i >= resume && LOCAL[s.charCodeAt(i)]) i--;
    const start = i + 1;
    let end = -1;
    if (start < at) {
      let j = at + 1;
      while (j < n && DOMAIN[s.charCodeAt(j)]) j++;
      for (let d = j - 1; d >= at + 2; d--) {
        if (s.charCodeAt(d) === 46) {
          let t = d + 1;
          while (t < j && LETTER[s.charCodeAt(t)]) t++;
          if (t - d >= 3) { end = t; break; }
        }
      }
    }
    if (end > 0) {
      if (parts === null) parts = [];
      parts.push(s.slice(last, start), '[EMAIL]');
      last = end;
      resume = end;
      at = s.indexOf('@', end);
    } else {
      at = s.indexOf('@', at + 1);
    }
  }
  if (parts === null) return s;
  parts.push(s.slice(last));
  return parts.join('');
}
