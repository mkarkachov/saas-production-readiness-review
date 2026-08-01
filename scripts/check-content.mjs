#!/usr/bin/env node
/**
 * Deterministic content checks for public release. Four groups:
 *
 *   1. Formatting hygiene   — line endings, tabs, trailing whitespace, final newline.
 *   2. Placeholder markers  — unresolved TODO / FIXME / XXX outside code spans.
 *   3. Secret patterns      — proportionate pattern matching for credentials.
 *   4. Repository policy    — synthetic-data notice on every example document,
 *                             no personal email addresses, no emoji.
 *
 * This supplements the dedicated Git-history scan in CI. It is a cheap local gate
 * that catches obvious cases before they reach a public repository.
 *
 * Usage: node scripts/check-content.mjs
 */

import { readFileSync, readdirSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join, relative, sep } from 'node:path';

const scriptDir = dirname(fileURLToPath(import.meta.url));
const repoRoot = join(scriptDir, '..');

const TEXT_EXTENSIONS = ['.md', '.csv', '.json', '.mjs', '.yml', '.yaml', '.editorconfig'];
const SKIP_DIRS = new Set(['.git', 'node_modules']);

const SYNTHETIC_NOTICE =
  'This is a synthetic reference scenario based on common engineering patterns. It does not describe or reproduce a specific client system.';

/**
 * Secret patterns. Each has a name and a regex. Kept narrow to limit false
 * positives — broad entropy heuristics are noisy and get ignored, which defeats
 * the purpose of the check.
 */
const SECRET_PATTERNS = [
  { name: 'private key block', regex: /-----BEGIN (?:RSA |EC |OPENSSH |PGP )?PRIVATE KEY-----/ },
  { name: 'AWS access key id', regex: /\b(?:AKIA|ASIA)[0-9A-Z]{16}\b/ },
  { name: 'GitHub token', regex: /\bgh[pousr]_[A-Za-z0-9]{16,}\b/ },
  { name: 'Slack token', regex: /\bxox[abprs]-[A-Za-z0-9-]{10,}\b/ },
  { name: 'Google API key', regex: /\bAIza[0-9A-Za-z_-]{35}\b/ },
  { name: 'Stripe secret key', regex: /\b(?:sk|rk)_(?:live|test)_[0-9A-Za-z]{16,}\b/ },
  { name: 'JWT', regex: /\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\b/ },
  { name: 'database connection string with credentials', regex: /\b(?:postgres|postgresql|mysql|mongodb(?:\+srv)?|redis|amqp):\/\/[^\s:/@]+:[^\s:/@]+@/ },
  {
    name: 'assigned secret value',
    regex: /\b(?:api[_-]?key|secret[_-]?key|access[_-]?token|client[_-]?secret|password|passwd)\b\s*[:=]\s*["'][^"'\s]{8,}["']/i,
  },
  { name: 'authorization header with value', regex: /\bAuthorization:\s*(?:Bearer|Basic)\s+[A-Za-z0-9+/_=-]{16,}/ },
];

const MARKER_REGEX = /\b(TODO|FIXME|XXX|HACK)\b/;

/** Email addresses on these domains are reserved for documentation and are allowed. */
const ALLOWED_EMAIL_DOMAINS = /(?:example\.(?:com|org|net)|invalid|test)$/i;
const EMAIL_REGEX = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g;

const EMOJI_REGEX = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{1F000}-\u{1F0FF}]/u;

/** @returns {string[]} absolute paths */
function walk(dir) {
  const found = [];
  for (const entry of readdirSync(dir)) {
    if (SKIP_DIRS.has(entry)) continue;
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) {
      found.push(...walk(full));
    } else if (TEXT_EXTENSIONS.some((ext) => entry.endsWith(ext))) {
      found.push(full);
    }
  }
  return found;
}

/** Removes fenced blocks and inline code spans so documentation about markers is not flagged. */
function stripCode(content) {
  return content.replace(/^```[\s\S]*?^```/gm, '').replace(/`[^`\n]*`/g, '');
}

const files = walk(repoRoot);
const errors = [];
const notes = [];

for (const file of files) {
  const label = relative(repoRoot, file);
  const raw = readFileSync(file, 'utf8');
  const isSelf = label === join('scripts', 'check-content.mjs');

  // 1. Formatting hygiene.
  if (raw.includes('\r')) {
    errors.push(`${label}: contains CR characters; use LF line endings`);
  }
  if (raw.length > 0 && !raw.endsWith('\n')) {
    errors.push(`${label}: missing final newline`);
  }
  if (raw.endsWith('\n\n')) {
    errors.push(`${label}: ends with a blank line`);
  }

  const lines = raw.split('\n');
  for (const [index, line] of lines.entries()) {
    const at = `${label}:${index + 1}`;
    if (/[ \t]$/.test(line)) {
      errors.push(`${at}: trailing whitespace`);
    }
    if (line.includes('\t') && !label.endsWith('.editorconfig')) {
      errors.push(`${at}: tab character; use spaces`);
    }
    if (EMOJI_REGEX.test(line) && !isSelf) {
      errors.push(`${at}: emoji found; this repository does not use them`);
    }
  }

  // 2. Placeholder markers, outside code spans. TBD- prefixed owner placeholders
  //    are intentional and documented in docs/finding-data-model.md.
  if (!isSelf) {
    const prose = stripCode(raw).split('\n');
    for (const [index, line] of prose.entries()) {
      const match = MARKER_REGEX.exec(line);
      if (match) {
        errors.push(`${label}:${index + 1}: unresolved "${match[1]}" marker`);
      }
    }
  }

  // 3. Secret patterns.
  if (!isSelf) {
    for (const { name, regex } of SECRET_PATTERNS) {
      const match = regex.exec(raw);
      if (match) {
        const line = raw.slice(0, match.index).split('\n').length;
        errors.push(`${label}:${line}: possible ${name} — do not commit credentials, even expired or example ones`);
      }
    }
  }

  // 4a. No personal email addresses.
  if (!isSelf) {
    for (const match of stripCode(raw).matchAll(EMAIL_REGEX)) {
      const address = match[0];
      const domain = address.split('@')[1];
      if (!ALLOWED_EMAIL_DOMAINS.test(domain)) {
        const line = raw.slice(0, raw.indexOf(address)).split('\n').length;
        errors.push(`${label}:${line}: email address "${address}" — this repository publishes no contact addresses`);
      }
    }
  }

  // 4b. Every example document carries the synthetic-data notice.
  if (label.startsWith(`examples${sep}`) && label.endsWith('.md') && !raw.includes(SYNTHETIC_NOTICE)) {
    errors.push(`${label}: missing the synthetic reference scenario notice (see AGENTS.md)`);
  }
}

// The CSV in the example directory cannot carry a prose notice without corrupting
// the data, so confirm the directory README states it on the register's behalf.
const exampleReadme = join(repoRoot, 'examples', 'fictional-saas', 'README.md');
try {
  const content = readFileSync(exampleReadme, 'utf8');
  if (!content.includes('risk-register.csv')) {
    errors.push('examples/fictional-saas/README.md: must reference risk-register.csv, which cannot carry its own notice');
  }
} catch {
  errors.push('examples/fictional-saas/README.md: not found');
}

console.log(`Checked ${files.length} text files.`);
for (const note of notes) console.log(`  note: ${note}`);

if (errors.length > 0) {
  console.error('');
  for (const error of errors) console.error(`error: ${error}`);
  console.error(`\nContent check failed: ${errors.length} issue${errors.length === 1 ? '' : 's'}.`);
  process.exit(1);
}
console.log('Content check passed.');
