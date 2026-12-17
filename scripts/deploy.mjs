import { execSync } from 'node:child_process';
import { writeFileSync, mkdtempSync, cpSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const run = (cmd, opts = {}) =>
  execSync(cmd, { stdio: 'inherit', ...opts });

console.log('1. Building Astro site...');
run('npm run build');

const remoteUrl = execSync('git remote get-url origin').toString().trim();
const tempDir = mkdtempSync(join(tmpdir(), 'maxluqing-blog-deploy-'));

try {
  console.log('2. Preparing gh-pages artifact...');
  cpSync('dist', tempDir, { recursive: true });
  writeFileSync(join(tempDir, '.nojekyll'), '');

  run('git init -b gh-pages', { cwd: tempDir });
  run('git config user.name "maxluqing"', { cwd: tempDir });
  run('git config user.email "11956208+maxluqing@users.noreply.github.com"', { cwd: tempDir });
  run('git add -A', { cwd: tempDir });
  run('git commit -m "deploy: update blog"', { cwd: tempDir });
  run(`git remote add origin ${remoteUrl}`, { cwd: tempDir });

  console.log('3. Pushing to gh-pages...');
  run('git push -f origin gh-pages', { cwd: tempDir });
  console.log('Done! Live at https://maxluqing.github.io');
} finally {
  rmSync(tempDir, { recursive: true, force: true });
}
