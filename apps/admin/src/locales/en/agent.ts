import type { Catalog } from '../catalog';
import type { agent as source } from '../zh-CN/agent';

export const agent: Catalog<typeof source> = {
  assistantName: 'Koi Assistant',
  turns: {
    filtersQuestion: 'Where are the order list filters stored? Are they still there after a refresh?',
    filtersAnswer: `All filters live in the URL’s query parameters, so a refresh, a shared link or the browser’s Back button restores them exactly as they were.

### Supported parameters

- \`id\`: exact match on the order ID
- \`customer\`: the customer name contains the text
- \`status\`: \`pending\` / \`paid\` / \`shipped\` / \`cancelled\`
- \`from\`, \`to\`: creation date range, formatted as \`YYYY-MM-DD\`
- \`page\`, \`pageSize\`: pagination; the page size accepts only 10 / 20 / 50

\`\`\`text
/orders?customer=Carter&status=paid&from=2026-10-01&page=2
\`\`\`

The filter form itself is manual: nothing is written to the URL until you click “Search” or press Enter, so a query isn’t sent on every keystroke.`,
    csvQuestion: 'And if I export the orders to CSV, will the text come out garbled when I open it in Excel?',
    csvAnswer: `No. The export writes a UTF-8 BOM, so Excel recognizes the encoding when you double-click the file.

Three things to know about importing:

1. Rows are upserted by order ID: an existing order is updated, and a new one is created otherwise.
2. Malformed rows are skipped, and once the import finishes a toast reports how many were skipped.
3. Fields are matched by the header in the first row, so the column order doesn’t matter.

> The exported file has a BOM. When you use “Data → From Text/CSV”, still choose UTF-8 so Excel doesn’t have to guess again.`,
  },
};
