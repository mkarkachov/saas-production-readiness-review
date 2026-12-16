#!/usr/bin/env node
/**
 * Validates a risk-register CSV against schemas/risk-register.schema.json and a
 * small set of internal consistency rules. For the worked example it also
 * checks that the register and prose finding cite the same declared evidence.
 *
 * Usage:
 *   node scripts/validate-risk-register.mjs [file...]
 *
 * With no arguments it validates the template and the worked example. A file
 * argument is resolved against the current working directory, so a register
 * kept outside this repository can be validated by its own path.
 *
 * Zero runtime dependencies on purpose. The schema support implemented here is a
 * deliberate subset of JSON Schema: type, required, additionalProperties, enum,
 * pattern, minLength, maxLength. That covers what the register needs. If the
 * schema ever grows beyond this subset, the script fails loudly rather than
 * silently skipping a constraint.
 */

import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join, relative, resolve } from 'node:path';

const scriptDir = dirname(fileURLToPath(import.meta.url));
const repoRoot = join(scriptDir, '..');

const DEFAULT_FILES = [
  'templates/risk-register.csv',
  'examples/fictional-saas/risk-register.csv',
];

const SUPPORTED_KEYWORDS = new Set([
  'description',
  'type',
  'enum',
  'pattern',
  'minLength',
  'maxLength',
]);

/**
 * Parses RFC 4180 style CSV. Handles quoted fields, embedded commas, embedded
 * newlines, and doubled quotes.
 * @param {string} text
 * @returns {string[][]}
 */
function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;
  let i = 0;

  const normalised = text.replace(/\r\n/g, '\n').replace(/\r/g, '\n');

  while (i < normalised.length) {
    const char = normalised[i];

    if (inQuotes) {
      if (char === '"') {
        if (normalised[i + 1] === '"') {
          field += '"';
          i += 2;
          continue;
        }
        inQuotes = false;
        i += 1;
        continue;
      }
      field += char;
      i += 1;
      continue;
    }

    if (char === '"') {
      inQuotes = true;
      i += 1;
      continue;
    }
    if (char === ',') {
      row.push(field);
      field = '';
      i += 1;
      continue;
    }
    if (char === '\n') {
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
      i += 1;
      continue;
    }
    field += char;
    i += 1;
  }

  if (inQuotes) {
    throw new Error('unterminated quoted field: the file ends inside a quoted value');
  }
  if (field !== '' || row.length > 0) {
    row.push(field);
    rows.push(row);
  }

  return rows;
}

/**
 * Validates one object against the subset of JSON Schema described above.
 * @param {Record<string, string>} obj
 * @param {any} schema
 * @returns {string[]} error messages
 */
function validateAgainstSchema(obj, schema) {
  const errors = [];
  const properties = schema.properties ?? {};

  for (const key of schema.required ?? []) {
    if (!(key in obj)) {
      errors.push(`missing required column "${key}"`);
    }
  }

  if (schema.additionalProperties === false) {
    for (const key of Object.keys(obj)) {
      if (!(key in properties)) {
        errors.push(`unexpected column "${key}"`);
      }
    }
  }

  for (const [key, rules] of Object.entries(properties)) {
    for (const keyword of Object.keys(rules)) {
      if (!SUPPORTED_KEYWORDS.has(keyword)) {
        throw new Error(
          `schema uses keyword "${keyword}" on "${key}", which this validator does not implement`,
        );
      }
    }

    if (!(key in obj)) continue;
    const value = obj[key];

    if (rules.type === 'string' && typeof value !== 'string') {
      errors.push(`${key}: expected a string`);
      continue;
    }
    if (value.trim() === '') {
      errors.push(`${key}: must not be empty`);
      continue;
    }
    if (rules.enum && !rules.enum.includes(value)) {
      errors.push(`${key}: "${value}" is not an allowed value (expected one of: ${rules.enum.join(', ')})`);
    }
    if (rules.pattern && !new RegExp(rules.pattern).test(value)) {
      errors.push(`${key}: "${truncate(value)}" does not match required pattern ${rules.pattern}`);
    }
    if (rules.minLength !== undefined && value.length < rules.minLength) {
      errors.push(`${key}: too short (${value.length} characters, minimum ${rules.minLength}) — is this field actually filled in?`);
    }
    if (rules.maxLength !== undefined && value.length > rules.maxLength) {
      errors.push(`${key}: too long (${value.length} characters, maximum ${rules.maxLength})`);
    }
  }

  return errors;
}

/** Likelihood x impact starting grid, from docs/prioritization-model.md. */
const GRID = {
  'Almost certain': { Negligible: 'Low', Minor: 'Medium', Moderate: 'High', Major: 'Critical', Severe: 'Critical' },
  Likely: { Negligible: 'Low', Minor: 'Medium', Moderate: 'High', Major: 'High', Severe: 'Critical' },
  Possible: { Negligible: 'Low', Minor: 'Low', Moderate: 'Medium', Major: 'High', Severe: 'High' },
  Unlikely: { Negligible: 'Informational', Minor: 'Low', Moderate: 'Low', Major: 'Medium', Severe: 'High' },
  Rare: { Negligible: 'Informational', Minor: 'Informational', Moderate: 'Low', Major: 'Low', Severe: 'Medium' },
};

/**
 * Internal consistency rules that a schema cannot express. These encode the
 * judgement rules from docs/finding-data-model.md and docs/prioritization-model.md.
 * @param {{ row: Record<string, string>, line: number }[]} entries
 * @returns {{ errors: string[], warnings: string[] }}
 */
function checkConsistency(entries) {
  const errors = [];
  const warnings = [];
  const seen = new Map();

  for (const { row, line } of entries) {
    const id = row.finding_id ?? `row ${line}`;
    const where = `${id} (line ${line})`;

    if (seen.has(row.finding_id)) {
      errors.push(`${where}: duplicate finding_id, already used on line ${seen.get(row.finding_id)}. Identifiers must be stable and unique.`);
    } else {
      seen.set(row.finding_id, line);
    }

    if (row.status === 'Insufficient evidence' && row.confidence === 'High') {
      errors.push(`${where}: status is "Insufficient evidence" but confidence is "High". If the evidence supports high confidence, the status is wrong.`);
    }

    if (row.priority === 'Critical' && row.timing !== 'Now') {
      errors.push(`${where}: priority is "Critical" but timing is "${row.timing}". Critical findings belong in the Now horizon or the priority is overstated.`);
    }

    if (row.priority === 'Informational' && row.timing === 'Now') {
      errors.push(`${where}: priority is "Informational" but timing is "Now". Informational findings require no action.`);
    }

    if (row.status === 'Resolved' && row.timing === 'Now') {
      warnings.push(`${where}: status is "Resolved" but timing is still "Now" — stale row?`);
    }

    const gridPriority = GRID[row.likelihood]?.[row.impact];
    if (gridPriority && gridPriority !== row.priority) {
      warnings.push(
        `${where}: priority "${row.priority}" differs from the grid position for ${row.likelihood} x ${row.impact} ("${gridPriority}"). ` +
          `That is allowed, but the written finding must explain the adjustment.`,
      );
    }
  }

  const nowCount = entries.filter(({ row }) => row.timing === 'Now').length;
  if (nowCount > 6) {
    warnings.push(`${nowCount} findings are timed "Now". A Now list this long is unlikely to be executed by a small team — consider whether some are really Next.`);
  }

  const hasGoodNews = entries.some(({ row }) => row.priority === 'Informational' || row.status === 'Accepted risk');
  if (entries.length >= 5 && !hasGoodNews) {
    warnings.push('No finding is Informational or an accepted risk. A register where nothing is in reasonable condition is worth a second look.');
  }

  return { errors, warnings };
}

/** @param {string} text */
function evidenceIds(text) {
  return new Set([...text.matchAll(/EV-\d+/g)].map((match) => match[0]));
}

/**
 * The example is one deliverable represented in several files. Keep its
 * evidence references aligned; a syntactically valid register is not enough.
 * @param {{ row: Record<string, string>, line: number }[]} entries
 * @returns {string[]}
 */
function checkExampleTraceability(entries) {
  const errors = [];
  const exampleDir = join(repoRoot, 'examples', 'fictional-saas');
  const context = readFileSync(join(exampleDir, 'product-context.md'), 'utf8');
  const findings = readFileSync(join(exampleDir, 'findings.md'), 'utf8');
  const declared = new Set(
    [...context.matchAll(/^\| (EV-\d+) \|/gm)].map((match) => match[1]),
  );
  const proseById = new Map();

  for (const match of findings.matchAll(/^## (PRR-\d+) —[\s\S]*?(?=^## PRR-|^## Areas)/gm)) {
    const evidence = match[0].match(
      /^### Evidence\n\n([\s\S]*?)(?=\n### Interpretation)/m,
    )?.[1];
    if (!evidence) {
      errors.push(`${match[1]}: prose finding has no Evidence section`);
      continue;
    }
    proseById.set(match[1], evidenceIds(evidence));
  }

  const registerIds = new Set(entries.map(({ row }) => row.finding_id));
  for (const id of proseById.keys()) {
    if (!registerIds.has(id)) errors.push(`${id}: prose finding has no register row`);
  }

  for (const { row } of entries) {
    const id = row.finding_id;
    const registerEvidence = evidenceIds(row.evidence_ref);
    const proseEvidence = proseById.get(id);
    if (!proseEvidence) {
      errors.push(`${id}: register row has no prose finding`);
      continue;
    }

    const missingFromRegister = [...proseEvidence].filter(
      (evidence) => !registerEvidence.has(evidence),
    );
    const missingFromProse = [...registerEvidence].filter(
      (evidence) => !proseEvidence.has(evidence),
    );
    if (missingFromRegister.length > 0 || missingFromProse.length > 0) {
      errors.push(
        `${id}: evidence references differ between findings.md and risk-register.csv` +
          `${missingFromRegister.length > 0 ? `; absent from register: ${missingFromRegister.join(', ')}` : ''}` +
          `${missingFromProse.length > 0 ? `; absent from prose: ${missingFromProse.join(', ')}` : ''}`,
      );
    }

    for (const evidence of new Set([...registerEvidence, ...proseEvidence])) {
      if (!declared.has(evidence)) {
        errors.push(`${id}: ${evidence} is not declared in product-context.md`);
      }
    }
  }

  return errors;
}

/** @param {string} value */
function truncate(value) {
  return value.length > 60 ? `${value.slice(0, 57)}...` : value;
}

function validateFile(absolute, schema) {
  const inRepo = relative(repoRoot, absolute);
  const label = inRepo.startsWith('..') ? absolute : inRepo;
  let rows;

  try {
    rows = parseCsv(readFileSync(absolute, 'utf8'));
  } catch (error) {
    return { label, errors: [`could not parse: ${error.message}`], warnings: [], count: 0 };
  }

  const nonEmpty = rows.filter((row) => row.some((cell) => cell.trim() !== ''));
  if (nonEmpty.length === 0) {
    return { label, errors: ['file is empty'], warnings: [], count: 0 };
  }

  const header = nonEmpty[0];
  const expected = schema.required;
  const errors = [];
  const warnings = [];

  if (header.length !== expected.length || header.some((col, i) => col !== expected[i])) {
    errors.push(
      `header does not match the schema column order.\n    expected: ${expected.join(',')}\n    found:    ${header.join(',')}`,
    );
    return { label, errors, warnings, count: 0 };
  }

  const entries = [];
  for (const [index, row] of nonEmpty.slice(1).entries()) {
    const line = index + 2; // header is line 1
    if (row.length !== header.length) {
      errors.push(`line ${line}: has ${row.length} fields, expected ${header.length}. Check for an unquoted comma.`);
      continue;
    }
    const obj = Object.fromEntries(header.map((key, i) => [key, row[i]]));
    entries.push({ row: obj, line });
    for (const message of validateAgainstSchema(obj, schema)) {
      errors.push(`${obj.finding_id || `line ${line}`} (line ${line}): ${message}`);
    }
  }

  const consistency = checkConsistency(entries);
  errors.push(...consistency.errors);
  warnings.push(...consistency.warnings);

  if (label === join('examples', 'fictional-saas', 'risk-register.csv')) {
    errors.push(...checkExampleTraceability(entries));
  }

  return { label, errors, warnings, count: entries.length };
}

function main() {
  const files = process.argv.slice(2);
  const targets =
    files.length > 0
      ? files.map((file) => resolve(process.cwd(), file))
      : DEFAULT_FILES.map((file) => join(repoRoot, file));
  const schema = JSON.parse(readFileSync(join(repoRoot, 'schemas/risk-register.schema.json'), 'utf8'));

  let failed = false;

  for (const target of targets) {
    const result = validateFile(target, schema);

    if (result.errors.length > 0) {
      failed = true;
      console.error(`FAIL ${result.label}`);
      for (const message of result.errors) console.error(`  error: ${message}`);
    } else {
      console.log(`ok   ${result.label} (${result.count} finding${result.count === 1 ? '' : 's'})`);
    }

    for (const message of result.warnings) {
      console.log(`  note: ${message}`);
    }
  }

  if (failed) {
    console.error('\nRisk register validation failed.');
    process.exit(1);
  }
  console.log('\nRisk register validation passed. Notes are advisory and do not fail the build.');
}

main();
