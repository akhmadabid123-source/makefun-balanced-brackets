import { readFileSync, writeFileSync, readdirSync } from "node:fs";

// One verdict per line: true when the line's brackets () [] {} are
// balanced and correctly nested, ignoring every other character.
// Only LF ends a line (U+2028, VT, FF, NUL etc. are ordinary), and
// every line including empty ones and the last gets a verdict, so a
// verdict is emitted at each LF in the file.
const name = readdirSync("/input")[0];
const input = readFileSync("/input/" + name, "utf8");
const verdicts: string[] = [];
const stack: number[] = []; // expected closing char codes, innermost last
const closerFor = new Int8Array(128); // opener code -> its closing code
closerFor[40] = 41;
closerFor[91] = 93;
closerFor[123] = 125;
let ok = true;

for (let i = 0; i < input.length; i++) {
  const code = input.charCodeAt(i);
  if (code === 10) {
    verdicts.push(ok && stack.length === 0 ? "true" : "false");
    stack.length = 0;
    ok = true;
  } else if (!ok) {
    // Line already failed: skip straight to its LF.
    const next = input.indexOf("\n", i);
    if (next === -1) break;
    i = next - 1;
  } else if (code < 128 && closerFor[code] !== 0) {
    stack.push(closerFor[code]);
  } else if (code === 41 || code === 93 || code === 125) {
    if (stack.pop() !== code) ok = false;
  }
}
writeFileSync(
  "/output/" + name.replace(/\.in$/, ".out"),
  verdicts.length ? verdicts.join("\n") + "\n" : "",
);
