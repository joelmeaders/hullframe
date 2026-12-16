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
const history = git('show', base + ':CHANGELOG.md');
assert.ok(history.startsWith(header), 'Missing changelog header');
const suffix = '\n\n' + history.slice(header.length);
assert.ok(log.endsWith(suffix), 'Preserve release history');
const updates = log.slice((header + '## ').length, -suffix.length).split('\n\n## ');
assert.ok(
  log.startsWith(start + '- ' + title + '\n'),
  'Match the first entry to the PR or squash title',
);

const parts = previous.split('.').map(Number);
for (const update of updates.reverse()) {
  const [release, separator, ...entries] = update.split('\n');
  assert.equal(separator, '', 'Leave a blank line after the version');
  assert.ok(entries.length, 'List the changes for ' + release);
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
  parts[level]++;
  parts.fill(0, level + 1);
  assert.equal(release, parts.join('.'), 'Use the next major, minor or patch version');
}
