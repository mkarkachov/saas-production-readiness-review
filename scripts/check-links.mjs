#!/usr/bin/env node
/**
 * Checks internal Markdown links and image references resolve to files that
 * exist, and that in-page anchors point at a real heading.
 *
 * External http(s) links are listed but not fetched: network checks are
 * non-deterministic and CI should be deterministic.
 *
 * Usage: node scripts/check-links.mjs
 */

import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join, relative, resolve } from 'node:path';

const scriptDir = dirname(fileURLToPath(import.meta.url));
const repoRoot = join(scriptDir, '..');
const IGNORED_DIRS = new Set(['.git', 'node_modules', '.github/workflows']);

/** @returns {string[]} absolute paths of Markdown files */
function findMarkdown(dir) {
  const found = [];
  for (const entry of readdirSync(dir)) {
    if (entry === '.git' || entry === 'node_modules') continue;
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) {
      if (IGNORED_DIRS.has(entry)) continue;
      found.push(...findMarkdown(full));
    } else if (entry.endsWith('.md')) {
      found.push(full);
    }
  }
  return found;
}

/**
 * GitHub-style anchor slug for a heading.
 * @param {string} heading
 */
function slug(heading) {
  return heading
    .toLowerCase()
    .replace(/`/g, '')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[*~]/g, '')
    .trim()
    .replace(/[^\w\- ]/g, '')
    .replace(/ /g, '-');
}

/** @param {string} content */
function headingSlugs(content) {
  const slugs = new Set();
  const counts = new Map();
  for (const line of stripFenced(content).split('\n')) {
    const match = /^#{1,6}\s+(.*)$/.exec(line);
    if (!match) continue;
    const base = slug(match[1]);
    const seen = counts.get(base) ?? 0;
    counts.set(base, seen + 1);
    slugs.add(seen === 0 ? base : `${base}-${seen}`);
  }
  return slugs;
}

/** Removes fenced code blocks so example links inside them are not checked. */
function stripFenced(content) {
  return content.replace(/^```[\s\S]*?^```/gm, '');
}

const files = findMarkdown(repoRoot);
const contentCache = new Map();
/** @param {string} path */
function contentOf(path) {
  if (!contentCache.has(path)) contentCache.set(path, readFileSync(path, 'utf8'));
  return contentCache.get(path);
}

let errorCount = 0;
let checked = 0;
let external = 0;

for (const file of files) {
  const content = stripFenced(contentOf(file));
  const lines = content.split('\n');

  for (const [index, line] of lines.entries()) {
    const linkPattern = /!?\[[^\]]*\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g;
    let match;
    while ((match = linkPattern.exec(line)) !== null) {
      const target = match[1];

      if (/^(https?:|mailto:)/.test(target)) {
        external += 1;
        continue;
      }
      if (target.startsWith('#')) {
        checked += 1;
        const anchor = target.slice(1).toLowerCase();
        if (!headingSlugs(contentOf(file)).has(anchor)) {
          console.error(`${relative(repoRoot, file)}:${index + 1}: anchor "${target}" has no matching heading in this file`);
          errorCount += 1;
        }
        continue;
      }

      checked += 1;
      const [pathPart, anchorPart] = target.split('#');
      const resolved = resolve(dirname(file), decodeURIComponent(pathPart));

      if (!existsSync(resolved)) {
        console.error(`${relative(repoRoot, file)}:${index + 1}: link target does not exist: ${target}`);
        errorCount += 1;
        continue;
      }
      if (anchorPart && resolved.endsWith('.md')) {
        if (!headingSlugs(contentOf(resolved)).has(anchorPart.toLowerCase())) {
          console.error(`${relative(repoRoot, file)}:${index + 1}: anchor "#${anchorPart}" not found in ${relative(repoRoot, resolved)}`);
          errorCount += 1;
        }
      }
    }
  }
}

console.log(`Checked ${checked} internal link${checked === 1 ? '' : 's'} across ${files.length} Markdown files (${external} external links listed, not fetched).`);

if (errorCount > 0) {
  console.error(`\nLink check failed: ${errorCount} broken reference${errorCount === 1 ? '' : 's'}.`);
  process.exit(1);
}
console.log('Link check passed.');
