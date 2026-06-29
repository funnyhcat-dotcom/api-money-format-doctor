import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { auditMoneyFormatDocs, formatReport, parseArgs } from '../src/index.js';

const good = readFileSync(new URL('../examples/good.md', import.meta.url), 'utf8');
const bad = readFileSync(new URL('../examples/bad.md', import.meta.url), 'utf8');

test('good money format docs score highly', () => {
  const report = auditMoneyFormatDocs(good, { minScore: 90 });
  assert.equal(report.passed, true);
  assert.equal(report.score, 100);
});

test('bad docs fail with recommendations', () => {
  const report = auditMoneyFormatDocs(bad, { minScore: 80 });
  assert.equal(report.passed, false);
  assert.ok(report.score < 25);
  assert.ok(report.recommendations.some(r => r.includes('integer minor units')));
});

test('warnings catch money rough edges', () => {
  const report = auditMoneyFormatDocs('amount price money currency decimal fraction precision USD EUR JPY refund credit chargeback.', { minScore: 1 });
  assert.ok(report.warnings.length >= 3);
});

test('formats readable report', () => {
  assert.match(formatReport(auditMoneyFormatDocs(bad)), /api-money-format-doctor score/);
});

test('parses args', () => {
  assert.deepEqual(parseArgs(['docs.md', '--min-score', '90', '--json']), { file: 'docs.md', minScore: 90, json: true, help: false, expectFail: false });
});
