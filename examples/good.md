# Money and currency fields

The API represents money in integer minor units by default. For USD, `amount_cents: 1299` means `$12.99`. Decimal strings are used only for high-precision quote endpoints and are named `amount_decimal`.

## Field inventory

| Field | Representation | Meaning |
|---|---|---|
| `amount_cents` | integer minor units | Total payment amount. |
| `subtotal_cents` | integer minor units | Sum of line items before tax and discount. |
| `tax_cents` | integer minor units | Tax amount after line-item allocation. |
| `discount_cents` | integer minor units | Discount amount, positive value. |
| `total_cents` | integer minor units | Final payable amount. |
| `unit_price_decimal` | decimal string | High precision unit price before rounding. |
| `fee_cents` | integer minor units | Platform fee. |
| `balance_cents` | signed integer minor units | Account balance. |

## Currency codes and precision

Every money object includes an ISO 4217 `currency` code such as `USD`, `EUR`, `GBP`, or `JPY`. Most currencies have two fraction digits. Zero-decimal currencies such as `JPY` and `KRW` have no minor units, so `amount_cents: 500` means ¥500, not ¥5.00. The API rejects unsupported currency codes.

```json
{
  "amount_cents": 1299,
  "currency": "USD",
  "subtotal_cents": 1500,
  "tax_cents": 99,
  "discount_cents": 300,
  "total_cents": 1299
}
```

## Rounding rules

Line item `unit_price_decimal` values are multiplied by quantity, then rounded to minor units using half-up rounding unless a currency-specific rule says otherwise. The API never accepts floating-point JSON numbers for money because binary floats can lose precision. Decimal values with too many decimal places return validation errors; they are not silently truncated.

## Negative amounts, refunds, and credits

Charges and invoices use positive amounts. Refunds, credits, chargebacks, and balance adjustments can use negative amounts only on fields that explicitly allow signed values, such as `balance_cents`. Refund request bodies use a positive `amount_cents` and the operation type determines the credit/debit direction.

## Validation errors

```json
{
  "error": {
    "code": "invalid_money",
    "message": "Invalid amount or currency",
    "details": [
      { "field": "currency", "reason": "invalid currency; expected ISO 4217" },
      { "field": "amount_cents", "reason": "must be an integer minor unit" },
      { "field": "unit_price_decimal", "reason": "too many decimals" },
      { "field": "amount_cents", "reason": "negative amount is not allowed for charges" }
    ]
  }
}
```

Invalid currencies return `400`. Money validation failures return `422`.

## Examples

```bash
curl -X POST 'https://api.example.com/v1/charges' \
  -H 'Content-Type: application/json' \
  --data '{"amount_cents":1299,"currency":"USD"}'
```

## FX, taxes, discounts, and comparisons

Multi-currency payments include `settlement_currency`, `exchange_rate`, and the conversion timestamp. FX conversion uses the locked exchange rate shown in the quote. Tax and discount allocation happens per line item before totals are computed. Sorting, filtering, and range queries compare normalized integer minor units using `gte`, `lte`, `min`, and `max`.

## Compatibility

Changing money representation, rounding mode, precision, or currency support is a breaking format change. New fields may be added in a backward compatible version, but changing `amount_cents` to decimal strings requires a versioned migration and deprecation window.
