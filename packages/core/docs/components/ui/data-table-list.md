# DataTableList

> Internal sub-component of DataTable. Not exported to consumers.

## Usage

This component is used internally by `<DataTable>` and should not be imported directly.
See [DataTable](./data-table.md) for the public API.

## Composability
- **Internal only.** Renders the rows of the phone list (a title, a value on the right, the details under them) and the line with the totals.
- Customization routes through `meta.mobile`, `meta.mobileLabel` and `meta.align` on the columns.

## Changes

### Unreleased
- **Added** with the phone forms of DataTable.
