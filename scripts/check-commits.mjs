// Fails when a commit title on this branch breaks the repository's style: a short English imperative ("Add Empty",
// "Move component dimensions into tokens"), with no Conventional Commits type or scope ("feat:", "admin:"). The body
// says what changed, why, and how it was verified; that part needs judgment and is not checked.
// Checks the non-merge commits in origin/main..HEAD, or every commit when there is no origin/main (a fresh copy).
// CI needs the full history (fetch-depth: 0) for the range. Usage: node scripts/check-commits.mjs
import { execFileSync } from 'node:child_process';

const git = (...args) => execFileSync('git', args, { encoding: 'utf8' });
let range = 'HEAD';
try {
  git('rev-parse', '--verify', '--quiet', 'origin/main^{commit}');
  range = 'origin/main..HEAD';
} catch {
  // No origin/main: a copy without a remote. Its whole history is this work.
}

const MAX = 72;
const commits = git('log', '--no-merges', '--format=%h%x00%s%x00', range)
  .split('\0\n')
  .filter(Boolean)
  .map((entry) => entry.split('\0'));

let bad = 0;
for (const [sha, subject] of commits) {
  const prefix = subject.match(/^[\w./-]+(\([^)]*\))?!?:\s/)?.[0];
  const problems = [
    prefix && `drop the "${prefix.trim()}" prefix: titles name the change, not its type or area`,
    !/^[A-Z]/.test(subject.slice(prefix?.length ?? 0)) && 'start with a capitalized imperative verb ("Add", "Fix")',
    !/^[\x20-\x7e]*$/.test(subject) && 'write the title in English (ASCII only)',
    subject.length > MAX && `keep it to ${MAX} characters (now ${subject.length})`,
    /\.\s*$/.test(subject) && 'drop the trailing period',
  ].filter(Boolean);
  for (const problem of problems) {
    console.error(`${sha} "${subject}": ${problem}`);
    bad++;
  }
}

if (bad > 0) {
  console.error(
    `\n${bad} commit-title problem(s). Reword before pushing: \`git commit --amend\` for the last commit, a rebase for older ones.`,
  );
  process.exit(1);
}
console.log(`Commit titles hold in ${commits.length} commit(s) (${range}).`);
