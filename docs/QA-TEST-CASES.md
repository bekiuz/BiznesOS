# BiznesOS — QA test cases

This checklist covers the current browser-only MVP. Run it in a fresh browser profile first, then repeat key cases with existing local data.

## Inventory and sales

| ID | Scenario | Expected result |
| --- | --- | --- |
| INV-01 | Add a product with a name, positive price, and zero stock | Product is saved; stock remains zero |
| INV-02 | Add a product with an empty name or non-positive price | Input is rejected; no product is added |
| INV-03 | Record a sale for a quantity within available stock | Stock decreases by the sold quantity and revenue increases |
| INV-04 | Record a sale larger than available stock | Sale is rejected and stock is unchanged |
| INV-05 | Enter a fractional or zero sale quantity | Sale is rejected |
| INV-06 | Receive additional stock | Stock increases by the entered positive whole number |
| INV-07 | Delete a product | Confirmation is shown before deletion |
| INV-08 | Use a product name containing <, >, &, or quotes | Name is displayed as text; no HTML is executed |

## Expenses

| ID | Scenario | Expected result |
| --- | --- | --- |
| EXP-01 | Save a valid expense | Expense appears in history and totals update |
| EXP-02 | Submit an empty title, invalid amount, or missing date | Expense is rejected with a helpful status message |
| EXP-03 | Filter by month | Only expenses from the selected month are shown |
| EXP-04 | Export expenses to CSV | File opens in spreadsheet software and text is treated as data |
| EXP-05 | Import a valid backup | Preview/confirmation is shown before existing data is replaced |
| EXP-06 | Import malformed or structurally invalid JSON | Import is rejected; existing expenses remain unchanged |

## Backup and recovery

| ID | Scenario | Expected result |
| --- | --- | --- |
| BK-01 | Export a backup with products and sales | JSON includes both collections and a format/version marker |
| BK-02 | Restore a valid backup | Both collections are restored together |
| BK-03 | Restore a file with missing or wrong-shaped collections | File is rejected without changing current data |
| BK-04 | Cancel the restore confirmation | Current data remains unchanged |
| BK-05 | Reload the page after saving | Previously saved local data is still present in the same browser |

## Browser and responsive checks

- Test at a narrow mobile width and at desktop width.
- Confirm all form controls have visible labels or accessible names.
- Confirm keyboard users can reach buttons, inputs, and links.
- Confirm status messages are announced through the page's live region.
- Test with local storage disabled or full; show a useful error rather than silently losing changes.
- Confirm CSV exports neutralize spreadsheet formula prefixes in every user-controlled text field.

## Product limitations to keep visible

- Data is stored in the current browser only; there is no account or cross-device sync.
- This MVP is not a fiscal POS or a full accounting system.
- Revenue is not profit. Profit requires cost-of-goods and operating expenses to be modelled consistently.
- Do not claim a test passed until it has been run and its result recorded.

## Test record

Record the browser/version, date, test IDs executed, pass/fail result, and any issue link. Do not put customer data, passwords, API keys, or other secrets in test evidence.
