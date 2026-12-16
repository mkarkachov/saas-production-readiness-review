#!/usr/bin/env node
/**
 * Structural Markdown checks. Deliberately small: a handful of rules that catch
 * real rendering problems, rather than a full linter's opinion set.
 *
 *   - exactly one level-1 heading per file, and it comes first
 *   - heading levels do not skip (no h2 followed by h4)
 *   - fenced code blocks are closed
 *   - table rows have a consistent number of columns
 *
 * A YAML front matter block at the very top of a file is metadata, not body
 * content, and is skipped. Agent skill files need one.
 *
 * Repeated headings are deliberately allowed: the findings documents reuse
 * "Observation", "Evidence", and so on for every finding, and GitHub disambiguates
 * the anchors with a numeric suffix. scripts/check-links.mjs resolves them the same
 * way, so links stay correct.
 *
 * Usage: node scripts/check-markdown.mjs
 */

import { readFileSync, readdirSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join, relative } from 'node:path';

const scriptDir = dirname(fileURLToPath(import.meta.url));
const repoRoot = join(scriptDir, '..');
const SKIP_DIRS = new Set(['.git', 'node_modules']);

function walk(dir) {
  const found = [];
  for (const entry of readdirSync(dir)) {
    if (SKIP_DIRS.has(entry)) continue;
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) found.push(...walk(full));
    else if (entry.endsWith('.md')) found.push(full);
  }
  return found;
}

/** Splits into lines, marking which are inside a fenced code block. */
function annotate(content) {
  const lines = content.split('\n');
  let inFence = false;
  let fenceMarker = '';
  return lines.map((text) => {
    const fence = /^\s*(`{3,}|~{3,})/.exec(text);
    if (fence) {
      if (!inFence) {
        inFence = true;
        fenceMarker = fence[1][0];
      } else if (fence[1][0] === fenceMarker) {
        inFence = false;
      }
      return { text, inFence: true, isFence: true };
    }
    return { text, inFence, isFence: false };
  });
}

/** Counts table columns, ignoring escaped pipes and pipes inside inline code. */
function columnCount(line) {
  const cleaned = line.replace(/`[^`]*`/g, 'x').replace(/\\\|/g, 'x');
  const trimmed = cleaned.trim().replace(/^\|/, '').replace(/\|$/, '');
  return trimmed.split('|').length;
}

const files = walk(repoRoot);
const errors = [];

for (const file of files) {
  const label = relative(repoRoot, file);
  const lines = annotate(readFileSync(file, 'utf8'));

  let h1Count = 0;
  let previousLevel = 0;
  let sawHeading = false;
  let sawContent = false;
  let inHtmlComment = false;
  let tableColumns = null;

  // Front matter runs from a first line of `---` to the next line of `---`.
  let frontMatterEnd = -1;
  if (lines[0]?.text.trim() === '---') {
    frontMatterEnd = lines.findIndex((l, i) => i > 0 && l.text.trim() === '---');
    if (frontMatterEnd === -1) {
      errors.push(`${label}:1: front matter block is not closed`);
    }
  }

  for (const [index, line] of lines.entries()) {
    const at = `${label}:${index + 1}`;

    if (index <= frontMatterEnd) continue;

    if (line.inFence) {
      tableColumns = null;
      continue;
    }

    // HTML comments are guidance in templates, not body content.
    if (inHtmlComment) {
      if (line.text.includes('-->')) inHtmlComment = false;
      continue;
    }
    if (line.text.trimStart().startsWith('<!--')) {
      if (!line.text.includes('-->')) inHtmlComment = true;
      continue;
    }

    const heading = /^(#{1,6})\s+(.+?)\s*$/.exec(line.text);
    if (heading) {
      const level = heading[1].length;
      const title = heading[2];

      if (level === 1) {
        h1Count += 1;
        if (sawContent && h1Count === 1) {
          errors.push(`${at}: level-1 heading appears after body content`);
        }
      }
      if (!sawHeading && level > 1) {
        errors.push(`${at}: document starts with a level-${level} heading; the first heading should be level 1`);
      }
      if (sawHeading && level > previousLevel + 1) {
        errors.push(`${at}: heading level jumps from ${previousLevel} to ${level}`);
      }

      previousLevel = level;
      sawHeading = true;
      tableColumns = null;
      continue;
    }

    const isTableRow = /^\s*\|.*\|\s*$/.test(line.text);
    if (isTableRow) {
      const count = columnCount(line.text);
      if (tableColumns === null) {
        tableColumns = count;
      } else if (count !== tableColumns) {
        errors.push(`${at}: table row has ${count} columns, expected ${tableColumns}`);
      }
    } else if (line.text.trim() === '') {
      tableColumns = null;
    }

    if (line.text.trim() !== '') {
      sawContent = true;
    }
  }

  const unclosed = lines.filter((l) => l.isFence).length % 2 !== 0;
  if (unclosed) {
    errors.push(`${label}: unclosed fenced code block`);
  }
  if (h1Count === 0) {
    errors.push(`${label}: no level-1 heading`);
  }
  if (h1Count > 1) {
    errors.push(`${label}: ${h1Count} level-1 headings; use exactly one`);
  }
}

console.log(`Checked ${files.length} Markdown files.`);

if (errors.length > 0) {
  console.error('');
  for (const error of errors) console.error(`error: ${error}`);
  console.error(`\nMarkdown check failed: ${errors.length} issue${errors.length === 1 ? '' : 's'}.`);
  process.exit(1);
}
console.log('Markdown check passed.');
