# api-money-format-doctor

A tiny zero-dependency CLI that grades API documentation for money and currency fields. It helps payment, billing, marketplace, and SaaS teams avoid ambiguity around cents, decimals, rounding, zero-decimal currencies, refunds, taxes, and FX conversion.

## Why people use it

Money docs should answer:

- Is `amount` cents, dollars, decimal, or string?
- Is `currency` ISO 4217?
- How are JPY/KRW zero-decimal currencies handled?
- Are floating-point numbers allowed?
- What rounding mode is used?
- Can amounts be negative for refunds or credits?
- How are tax, discount, subtotal, and total computed?

`api-money-format-doctor` turns those into a repeatable score.

## Run

```bash
npx api-money-format-doctor docs/money.md
npx api-money-format-doctor README.md --min-score 90
npx api-money-format-doctor docs/money.md --json
```

No dependencies. Node.js 18+.

## What it checks

- Money representation: integer minor units, cents, decimal strings, `amount_cents`
- ISO 4217 currency codes
- Precision, scale, fraction digits, zero-decimal currencies
- Rounding mode: half-up, half-even, truncate, floor, ceil
- Negative amounts, refunds, credits, chargebacks, balance adjustments
- Field inventory for amount, subtotal, tax, discount, total, unit price, fee, balance
- Validation errors for invalid currency, too many decimals, unsafe floats, disallowed negatives
- Concrete JSON and curl examples
- Zero-decimal currencies such as JPY/KRW
- FX conversion, exchange rate, settlement currency
- Tax, discount, line item, and total allocation
- Sorting/filtering/range comparison behavior
- Compatibility and versioning for money format changes

## CLI

```text
api-money-format-doctor <README.md|docs.md> [--min-score 80] [--json] [--expect-fail]
```

Exit codes:

- `0` passes the minimum score
- `1` fails the minimum score
- `2` invalid CLI usage or unreadable file

## Development

```bash
npm test
npm run check
```

## License

MIT
