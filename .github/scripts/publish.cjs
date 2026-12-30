'use strict';
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const { createHash } = require('node:crypto');
const { readFileSync, appendFileSync } = require('node:fs');
const pkg = require('../../package.json');
const { GITHUB_REPOSITORY: repo, GITHUB_SHA: sha, GITHUB_REF: ref, REPAIR, GITHUB_OUTPUT } = process.env;
const feed = pkg.build.publish[0];
assert.equal(repo, feed.owner + '/' + feed.repo);
assert.equal(ref, 'refs/heads/main');
assert.match(sha, /^[a-f0-9]{40}$/);
const tag = 'v' + pkg.version;
const exe = 'GENESIS-Setup-' + pkg.version + '-x64.exe';
const names = [exe, exe + '.blockmap', 'latest.yml'];
const gh = (...args) => execFileSync('gh', args, { encoding: 'utf8' }).trim();
const view = () => JSON.parse(gh('release', 'view', tag, '--json', 'assets,isDraft,isPrerelease,body'));
const releases = JSON.parse(gh('api', '--paginate', '--slurp', 'repos/' + repo + '/releases?per_page=100')).flat();
const previous = releases.find(r => !r.draft && !r.prerelease && r.tag_name !== tag && /^v\d+\.\d+\.\d+$/.test(r.tag_name) && r.assets.some(a => a.name === 'latest.yml'));
appendFileSync(GITHUB_OUTPUT, 'previous=' + (previous?.tag_name || '') + '\n');
const current = releases.filter(r => r.tag_name === tag);
assert.ok(current.length <= 1, 'Há várias releases com esta tag.');
const existing = current.length ? view() : null;
if (existing && !existing.isDraft && !existing.isPrerelease && names.every(name => existing.assets.some(a => a.name === name && a.size > 0 && a.state === 'uploaded'))) {
  console.log(tag + ' já publicada. Binários preservados.');
  process.exit(0);
}
assert.equal(gh('api', 'repos/' + repo + '/commits/main', '--jq', '.sha'), sha, 'A main mudou durante o build.');
const source = 'Código do instalador: https://github.com/' + repo + '/tree/' + sha;
if (existing) {
  assert.ok(REPAIR === 'true' && !existing.isPrerelease, 'Release incompleta. Revise e execute com repair.');
  assert.ok(existing.isDraft || !existing.assets.some(a => a.name === 'latest.yml'), 'Canal ativo: revisão manual necessária.');
} else {
  assert.notEqual(REPAIR, 'true', 'Tag de reparo não encontrada.');
  const refs = JSON.parse(gh('api', 'repos/' + repo + '/git/matching-refs/tags/' + tag));
  const exact = refs.find(r => r.ref === 'refs/tags/' + tag);
  if (exact) assert.equal(exact.object.sha, sha, 'Tag aponta para outro commit.');
  gh('release', 'create', tag, '--draft', '--target', sha, '--title', 'GENESIS Alpha ' + tag, '--notes-file', 'novidades.txt');
}
for (const name of names) {
  const file = 'dist/' + name;
  const bytes = readFileSync(file);
  const digest = 'sha256:' + createHash('sha256').update(bytes).digest('hex');
  const old = existing?.assets.find(a => a.name === name);
  if (old?.digest !== digest) gh('release', 'upload', tag, file, ...(old ? ['--clobber'] : []));
  const remote = view().assets.find(a => a.name === name);
  assert.equal(remote?.state, 'uploaded');
  assert.equal(remote.size, bytes.length);
  assert.equal(remote.digest, digest);
  console.log('SHA-256 confirmado:', name);
}
const notes = (existing?.body || readFileSync('novidades.txt', 'utf8')).trimEnd();
gh('release', 'edit', tag, '--notes', notes + '\n\n' + source, '--draft=false', '--latest');
assert.equal(view().isDraft, false);
assert.equal(gh('api', 'repos/' + repo + '/releases/latest', '--jq', '.tag_name'), tag);
console.log('Release publicada:', tag);
