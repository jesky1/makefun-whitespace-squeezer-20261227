'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');
const fc = require('fast-check');
const KIT = path.join(__dirname, '..', 'kit', 'u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36-kit');
function oracle(buf) {
  return Buffer.from(buf.toString('latin1').split('\n').map((l) => l.replace(/^[ \t]+|[ \t]+$/g, '').replace(/[ \t]+/g, ' ')).join('\n'), 'latin1');
}
function run(buf) {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'ws-'));
  fs.mkdirSync(path.join(d, 'in')); fs.mkdirSync(path.join(d, 'out'));
  fs.writeFileSync(path.join(d, 'in', 't.in'), buf);
  execFileSync(process.execPath, [path.join(__dirname, 'main.ts')], { env: { ...process.env, MAKEFUN_INPUT_DIR: path.join(d, 'in'), MAKEFUN_OUTPUT_DIR: path.join(d, 'out') } });
  return fs.readFileSync(path.join(d, 'out', 't.out'));
}
let pass = 0, fail = 0;
for (const f of fs.readdirSync(path.join(KIT, 'examples/input'))) {
  const inp = fs.readFileSync(path.join(KIT, 'examples/input', f));
  const ref = fs.readFileSync(path.join(KIT, 'examples/reference', f.replace(/\.in$/, '.out')));
  const got = run(inp);
  if (got.equals(ref)) { pass++; console.log('PASS', f, inp.length, '->', got.length); }
  else { fail++; console.log('FAIL', f); }
}
// empty + edges
for (const [label, s] of [['empty', ''], ['only-blanks', '  \t \n\t\n  '], ['no-final-lf', ' a  b '], ['unicode', '  x 　 y \n﻿ z']]) {
  const b = Buffer.from(s, 'utf8');
  const ok = run(b).equals(oracle(b));
  console.log(ok ? 'PASS' : 'FAIL', label); ok ? pass++ : fail++;
}
// property: random bytes from alphabet incl specials + utf8 fragments
fc.assert(fc.property(fc.array(fc.constantFrom(32, 9, 10, 97, 98, 0x0b, 0x0c, 0xc2, 0xa0, 0xe2, 0x80, 0xa8, 0xef, 0xbb, 0xbf, 0x85), { maxLength: 400 }), (arr) => {
  const b = Buffer.from(arr);
  return run(b).equals(oracle(b));
}), { numRuns: 300, seed: 42 });
console.log('property fast-check: 300 runs PASS (seed 42)');
console.log(`TOTAL ${pass} pass ${fail} fail`);
process.exit(fail ? 1 : 0);
