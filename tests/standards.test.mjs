// Mechanical project rules as checks, so a review does not have to remember them
// (CODING_STANDARDS.md holds the judgement rules; what a machine can decide lives here).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));

function filesUnder(dir, extensions) {
  const found = [];
  for (const name of readdirSync(join(root, dir))) {
    const path = join(dir, name);
    if (statSync(join(root, path)).isDirectory()) found.push(...filesUnder(path, extensions));
    else if (extensions.some((ext) => name.endsWith(ext))) found.push(path);
  }
  return found;
}

/** Lines of a file that match, as "path:line" strings. */
function hits(paths, pattern) {
  const out = [];
  for (const path of paths) {
    readFileSync(join(root, path), 'utf8').split('\n').forEach((line, i) => {
      if (pattern.test(line)) out.push(`${relative(root, join(root, path))}:${i + 1}`);
    });
  }
  return out;
}

test('the daemon has no runtime or dev dependencies', () => {
  const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
  for (const key of ['dependencies', 'devDependencies', 'optionalDependencies', 'peerDependencies']) {
    assert.equal(pkg[key], undefined, `package.json must not have "${key}"; a new package needs the owner's say`);
  }
});

test('the page never writes HTML strings into the document', () => {
  const pattern = /\.(innerHTML|outerHTML)\s*[+]?=|insertAdjacentHTML\s*\(|document\.write\s*\(/;
  assert.deepEqual(hits(filesUnder('public', ['.mjs', '.js', '.html']), pattern), [],
    'text from sessions goes into the page as text, never as HTML');
});

test('only the two opener modules start other programs, and never through a shell', () => {
  const src = filesUnder('src', ['.mjs']);
  const importers = hits(src, /from\s+['"]node:child_process['"]|require\(\s*['"](node:)?child_process['"]\s*\)/)
    .map((hit) => hit.split(':')[0])
    .sort();
  assert.deepEqual([...new Set(importers)], ['src/vscode.mjs', 'src/windows.mjs']);
  // A bare call only: `/re/.exec(text)` is the regex method and is fine.
  assert.deepEqual(hits(src, /(?<![.\w])exec(Sync)?\s*\(|(?<![.\w])spawn(Sync)?\s*\(|shell:\s*true/), [],
    'use execFile with an argument list');
});
