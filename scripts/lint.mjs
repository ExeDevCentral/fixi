import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, extname } from 'node:path';

const ROOT = process.cwd();
const SRC_DIR = join(ROOT, 'src');
const VALID_EXTS = new Set(['.ts', '.tsx', '.js', '.jsx']);

/** @type {{ file: string; line: number; rule: string; message: string }[]} */
const issues = [];

function walk(dir) {
  const entries = readdirSync(dir);
  const files = [];
  for (const entry of entries) {
    const full = join(dir, entry);
    const st = statSync(full);
    if (st.isDirectory()) {
      files.push(...walk(full));
    } else if (VALID_EXTS.has(extname(entry))) {
      files.push(full);
    }
  }
  return files;
}

const files = walk(SRC_DIR);

for (const file of files) {
  const rel = file.slice(ROOT.length + 1);
  const content = readFileSync(file, 'utf8');
  const lines = content.split('\n');

  lines.forEach((line, idx) => {
    const lineNo = idx + 1;

    if (/@ts-ignore|@ts-nocheck/.test(line)) {
      issues.push({
        file: rel,
        line: lineNo,
        rule: 'no-ts-suppression',
        message: 'Avoid @ts-ignore / @ts-nocheck; fix the underlying type.',
      });
    }

    if (/\bdebugger\b/.test(line)) {
      issues.push({
        file: rel,
        line: lineNo,
        rule: 'no-debugger',
        message: 'Remove debugger statement.',
      });
    }

    if (/dangerouslySetInnerHTML/.test(line)) {
      issues.push({
        file: rel,
        line: lineNo,
        rule: 'no-dangerous-html',
        message: 'Avoid dangerouslySetInnerHTML to prevent XSS.',
      });
    }
  });

  // Check multi-line <a ... target="_blank" ...> has rel="noopener noreferrer"
  const anchorMatches = content.matchAll(/<a\b[\s\S]*?>/g);
  for (const match of anchorMatches) {
    const tag = match[0];
    if (/target=["']_blank["']/.test(tag) && !/rel=["'][^"']*noopener[^"']*["']/.test(tag)) {
      const lineNo = content.slice(0, match.index).split('\n').length;
      issues.push({
        file: rel,
        line: lineNo,
        rule: 'a11y-sec-noopener',
        message: 'Links with target="_blank" must include rel="noopener noreferrer".',
      });
    }
  }

  // Check multi-line <img ...> has alt attribute
  const imgMatches = content.matchAll(/<img\b[\s\S]*?>/g);
  for (const match of imgMatches) {
    const tag = match[0];
    if (!/\balt=/.test(tag)) {
      const lineNo = content.slice(0, match.index).split('\n').length;
      issues.push({
        file: rel,
        line: lineNo,
        rule: 'a11y-img-alt',
        message: '<img> elements must include an alt attribute.',
      });
    }
  }
}

if (issues.length > 0) {
  console.error(`\nFixi lint found ${issues.length} issue(s):\n`);
  for (const issue of issues) {
    console.error(`  ${issue.file}:${issue.line} [${issue.rule}] ${issue.message}`);
  }
  process.exit(1);
}

console.log(`Fixi lint passed (${files.length} source files checked, 0 issues).`);
