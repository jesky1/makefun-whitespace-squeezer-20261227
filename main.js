'use strict';
const fs = require('fs');
const path = require('path');
const inDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const name = fs.readdirSync(inDir).find((f) => f.endsWith('.in'));
const buf = fs.readFileSync(path.join(inDir, name));
const out = Buffer.allocUnsafe(buf.length);
let o = 0;
let i = 0;
const n = buf.length;
let lineStart = true;
let pending = false;
for (; i < n; i++) {
  const c = buf[i];
  if (c === 32 || c === 9) { if (!lineStart) pending = true; }
  else if (c === 10) { pending = false; out[o++] = 10; lineStart = true; }
  else { if (pending) { out[o++] = 32; pending = false; } lineStart = false; out[o++] = c; }
}
fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, name.replace(/\.in$/, '.out')), out.subarray(0, o));
