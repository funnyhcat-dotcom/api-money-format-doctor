const CHECKS = [
  { id: 'representation', points: 12, message: 'Defines money representation.', test: t => /(minor unit|minor units|cents|integer|decimal|string amount|amount_cents|amount_decimal)/i.test(t) },
  { id: 'currency-code', points: 10, message: 'Documents currency codes.', test: t => /(currency|ISO 4217|USD|EUR|JPY|GBP|currency code)/i.test(t) },
  { id: 'precision-scale', points: 9, message: 'Explains precision/scale.', test: t => /(precision|scale|decimal places|fraction digits|zero-decimal|two decimal|minor units)/i.test(t) },
  { id: 'rounding', points: 9, message: 'Documents rounding rules.', test: t => /(round|rounding|banker's|half up|half even|truncate|floor|ceil)/i.test(t) },
  { id: 'negative-refunds', points: 7, message: 'Covers negative amounts/refunds.', test: t => /(negative|refund|credit|debit|chargeback|balance adjustment)/i.test(t) },
  { id: 'field-inventory', points: 8, message: 'Lists money fields.', test: t => /(amount|subtotal|tax|discount|total|unit_price|balance|fee)/i.test(t) && /(field|table|meaning|schema)/i.test(t) },
  { id: 'validation-errors', points: 9, message: 'Shows validation errors.', test: t => /(400|422|invalid amount|invalid currency|too many decimals|error|validation)/i.test(t) && /```json/i.test(t) },
  { id: 'examples', points: 9, message: 'Includes concrete examples.', test: t => /(curl|```json|```bash|POST\s+\/)/i.test(t) && /(amount|currency|USD|amount_cents)/i.test(t) },
  { id: 'zero-decimal', points: 6, message: 'Mentions zero-decimal currencies.', test: t => /(zero-decimal|zero decimal|JPY|KRW|minor unit exponent|no minor units)/i.test(t) },
  { id: 'fx-conversion', points: 6, message: 'Covers FX/conversion if applicable.', test: t => /(exchange rate|FX|conversion|converted|multi-currency|settlement currency)/i.test(t) },
  { id: 'tax-discount', points: 5, message: 'Covers tax/discount totals.', test: t => /(tax|discount|subtotal|total|line item|allocation)/i.test(t) },
  { id: 'sorting-filtering', points: 4, message: 'Mentions sorting/filtering ranges.', test: t => /(sort|filter|range|min|max|gte|lte|greater than|less than)/i.test(t) },
  { id: 'compatibility', points: 6, message: 'Mentions compatibility/versioning.', test: t => /(version|backward compatible|breaking|deprecat|migration|format change)/i.test(t) }
];

export function parseArgs(argv) {
  const options = { file: '', minScore: 80, json: false, help: false, expectFail: false };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') options.help = true;
    else if (arg === '--json') options.json = true;
    else if (arg === '--expect-fail') options.expectFail = true;
    else if (arg === '--min-score') {
      const n = Number(argv[++i]);
      if (!Number.isFinite(n) || n < 0 || n > 100) throw new Error('--min-score must be 0-100');
      options.minScore = n;
    } else if (arg.startsWith('--')) throw new Error(`Unknown option: ${arg}`);
    else if (!options.file) options.file = arg;
    else throw new Error(`Unexpected argument: ${arg}`);
  }
  return options;
}

export function auditMoneyFormatDocs(documentText, options = {}) {
  const text = String(documentText || '');
  const checks = CHECKS.map(c => ({ id: c.id, points: c.points, passed: c.test(text), message: c.message }));
  const earned = checks.filter(c => c.passed).reduce((s, c) => s + c.points, 0);
  const possible = checks.reduce((s, c) => s + c.points, 0);
  const score = Math.round((earned / possible) * 100);
  const minScore = options.minScore ?? 80;
  const warnings = buildWarnings(text);
  return { score, minScore, passed: score >= minScore, earned, possible, checks, warnings, recommendations: checks.filter(c => !c.passed).map(c => recommendationFor(c.id)) };
}

function buildWarnings(text) {
  const warnings = [];
  if (/(amount|price|money|currency)/i.test(text) && !/(minor unit|cents|decimal|string amount|integer)/i.test(text)) warnings.push('Money docs should define exact representation: integer minor units, decimal string, or another format.');
  if (/(decimal|fraction|precision)/i.test(text) && !/(round|rounding|truncate|half)/i.test(text)) warnings.push('Decimal money docs should define rounding/truncation behavior.');
  if (/(currency|USD|EUR|JPY)/i.test(text) && !/(ISO 4217|zero-decimal|minor unit|fraction digits)/i.test(text)) warnings.push('Currency docs should reference ISO 4217 and minor-unit differences.');
  if (/(refund|credit|chargeback|negative)/i.test(text) && !/(sign|negative|positive|balance)/i.test(text)) warnings.push('Refund/credit docs should define sign conventions for negative and positive amounts.');
  return warnings;
}

function recommendationFor(id) {
  return {
    representation: 'Define whether amounts are integer minor units, decimal strings, major-unit numbers, or named fields like amount_cents.',
    'currency-code': 'Document ISO 4217 currency codes and examples such as USD, EUR, JPY, and GBP.',
    'precision-scale': 'Explain precision, scale, fraction digits, minor-unit exponents, and zero-decimal currencies.',
    rounding: 'Document rounding mode: half-up, half-even, truncate, floor, ceil, or currency-specific rules.',
    'negative-refunds': 'Explain negative amounts, refunds, credits, debits, chargebacks, and balance adjustment sign conventions.',
    'field-inventory': 'Add a table for amount, subtotal, tax, discount, total, unit_price, fee, and balance fields.',
    'validation-errors': 'Show 400/422 JSON errors for invalid currency, too many decimals, unsafe float, negative disallowed, and out-of-range amounts.',
    examples: 'Add JSON/curl examples with amount, amount_cents, amount_decimal, currency, taxes, discounts, and totals.',
    'zero-decimal': 'Document zero-decimal currencies like JPY/KRW and how minor units work for them.',
    'fx-conversion': 'Explain FX rates, conversion timestamps, settlement currency, and multi-currency behavior where applicable.',
    'tax-discount': 'Clarify subtotal, tax, discount, total, line-item rounding, and allocation rules.',
    'sorting-filtering': 'Document sorting/filtering/range comparisons for monetary fields.',
    compatibility: 'Mention compatibility/versioning for money format, precision, rounding, or currency support changes.'
  }[id] || `Improve ${id}.`;
}

export function formatReport(report) {
  const lines = [`${report.passed ? '✅' : '❌'} api-money-format-doctor score: ${report.score}/100 (minimum ${report.minScore})`, ''];
  for (const c of report.checks) lines.push(`${c.passed ? '✅' : '❌'} ${c.id} (+${c.points}) — ${c.message}`);
  if (report.warnings.length) lines.push('', 'Warnings:', ...report.warnings.map(w => `- ${w}`));
  if (report.recommendations.length) lines.push('', 'Recommendations:', ...report.recommendations.map(r => `- ${r}`));
  return lines.join('\n');
}
