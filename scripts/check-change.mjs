import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).trim();
const read = (file) => readFileSync(file, 'utf8').replaceAll('\r\n', '\n').trim();
const base = process.env.BASE_SHA || 'HEAD^';
const title = process.env.PR_TITLE ?? git('log', '-1', '--format=%s').replace(/ \(#\d+\)$/, '');
const previous = JSON.parse(git('show', base + ':package.json')).version;
const version = JSON.parse(read('package.json')).version;
const lock = JSON.parse(read('package-lock.json'));
assert.equal(lock.version, version);
assert.equal(lock.packages[''].version, version);

const log = read('CHANGELOG.md');
const header = '# Changelog\n\n';
const start = header + '## ' + version + '\n\n';
assert.ok(log.startsWith(start), 'Put the new version first in CHANGELOG.md');
const boundary = log.indexOf('\n\n## ', start.length);
assert.ok(boundary > start.length, 'Keep the previous versions');
if (git('ls-tree', base, '--', 'CHANGELOG.md')) {
  assert.equal(
    header + log.slice(boundary + 2),
    git('show', base + ':CHANGELOG.md'),
    'Preserve release history',
  );
}

const entries = log.slice(start.length, boundary).split('\n');
assert.equal(entries[0], '- ' + title, 'Match the first entry to the PR or squash title');
const levels = entries.map((entry) => {
  const match =
    /^- (feat|fix|perf|docs|test|ci|build|chore|refactor|style|revert)(?:\([\w./-]+\))?(!)?: \S/.exec(
      entry,
    );
  assert.ok(match, 'Use a Conventional Commit subject for each entry: ' + entry);
  return match[2] ? 0 : match[1] === 'feat' ? 1 : 2;
});
const level = Math.min(...levels);
assert.equal(levels[0], level, 'Lead with the most significant change');
const parts = previous.split('.').map(Number);
parts[level]++;
parts.fill(0, level + 1);
assert.equal(version, parts.join('.'), 'Use the next major, minor or patch version');
