import { ORDER_STATUS, type Order, type OrderImport, type OrderStatus } from '../mock/api';
import { formatDateTimeFull } from './format';
import i18n, { LANGUAGES } from './i18n';

/** The file's columns, in export order; each one's header is `orders.fields.<column>` in the active language. */
const COLUMNS = ['id', 'customer', 'product', 'amount', 'status', 'createdAt'] as const;
type Column = (typeof COLUMNS)[number];

/** Header names that aren't any language's own: what a script or a spreadsheet template is likely to write. */
const NEUTRAL_HEADERS: Record<Column, readonly string[]> = {
  id: ['id', 'order id'],
  customer: ['customer'],
  product: ['product'],
  amount: ['amount'],
  status: ['status'],
  createdAt: ['createdat', 'created at'],
};

/**
 * Every header a column is recognised by, lower-cased: its name and aliases in each of the app's languages (a file
 * may come from a colleague using another one) plus the neutral names.
 */
function headerNames(column: Column): string[] {
  const names = [...NEUTRAL_HEADERS[column]];
  for (const language of LANGUAGES) {
    const t = i18n.getFixedT(language);
    const aliases: Partial<Record<Column, readonly string[]>> = t('orders.csv.headerAliases', { returnObjects: true });
    names.push(t(`orders.fields.${column}`), ...(aliases[column] ?? []));
  }
  return names.map((name) => name.trim().toLowerCase());
}

/** A status cell: the status key itself, or its name in any of the app's languages (a file may come from anyone). */
function statusFromCell(raw: string): OrderStatus | undefined {
  const keys = Object.keys(ORDER_STATUS) as OrderStatus[];
  if ((keys as string[]).includes(raw)) {
    return raw as OrderStatus;
  }
  return keys.find((key) => LANGUAGES.some((language) => i18n.getFixedT(language)(`orders.status.${key}`) === raw));
}

/** "a, b and c" in the active language. */
function list(items: readonly string[]) {
  return new Intl.ListFormat(i18n.language, { type: 'conjunction' }).format(items);
}

/** The header and the status names are written in the active language; the import reads any of them back. */
export function ordersToCsv(rows: readonly Order[]) {
  // Quote only when a value could break the row.
  const lines = [
    COLUMNS.map((column) => i18n.t(`orders.fields.${column}`)).join(','),
    ...rows.map((order) =>
      [
        order.id,
        order.customer,
        order.product,
        order.amount.toFixed(2),
        i18n.t(`orders.status.${order.status}`),
        formatDateTimeFull(order.createdAt),
      ]
        .map((value) => (/[",\r\n]/.test(value) ? `"${value.replaceAll('"', '""')}"` : value))
        .join(','),
    ),
  ];
  // The BOM makes Excel read the file as UTF-8 instead of the system's ANSI code page.
  return `\uFEFF${lines.join('\r\n')}\r\n`;
}

/** RFC 4180-ish: quoted cells may contain commas, quotes and newlines. */
function parseCsv(text: string) {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let quoted = false;
  const source = text.replace(/^\uFEFF/, '');
  for (let i = 0; i < source.length; i++) {
    const char = source[i];
    if (quoted) {
      if (char === '"') {
        if (source[i + 1] === '"') {
          cell += '"';
          i++;
        } else {
          quoted = false;
        }
      } else {
        cell += char;
      }
    } else if (char === '"') {
      quoted = true;
    } else if (char === ',') {
      row.push(cell);
      cell = '';
    } else if (char === '\n' || char === '\r') {
      if (char === '\r' && source[i + 1] === '\n') {
        i++;
      }
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
    } else {
      cell += char;
    }
  }
  if (cell.length > 0 || row.length > 0) {
    row.push(cell);
    rows.push(row);
  }
  return rows.filter((cells) => cells.some((value) => value.trim().length > 0));
}

export interface ParsedOrderCsv {
  rows: OrderImport[];
  errors: string[];
}

/**
 * Reads the file written by `ordersToCsv` (or a hand-made one with the same header), whichever of the app's languages
 * its header is in. An order ID cell updates that order on import; leave it empty to insert a new one. Bad rows are
 * reported and skipped, never half-imported. The messages are in the active language.
 */
export function parseOrderCsv(text: string): ParsedOrderCsv {
  const table = parseCsv(text);
  if (table.length === 0) {
    return { rows: [], errors: [i18n.t('orders.csv.empty')] };
  }
  const header = table[0].map((value) => value.trim().toLowerCase());
  const column = (name: Column) => {
    const aliases = headerNames(name);
    return header.findIndex((value) => aliases.includes(value));
  };
  const idAt = column('id');
  const customerAt = column('customer');
  const productAt = column('product');
  const amountAt = column('amount');
  const statusAt = column('status');
  const createdAtAt = column('createdAt');

  const missing = [
    customerAt === -1 ? i18n.t('orders.fields.customer') : '',
    productAt === -1 ? i18n.t('orders.fields.product') : '',
    amountAt === -1 ? i18n.t('orders.fields.amount') : '',
    statusAt === -1 ? i18n.t('orders.fields.status') : '',
  ].filter(Boolean);
  if (missing.length > 0) {
    return { rows: [], errors: [i18n.t('orders.csv.missingColumns', { columns: list(missing) })] };
  }

  const rows: OrderImport[] = [];
  const errors: string[] = [];
  for (let i = 1; i < table.length; i++) {
    const cells = table[i];
    const line = i + 1;
    const id = idAt >= 0 ? cells[idAt]?.trim() : '';
    const customer = cells[customerAt]?.trim() ?? '';
    const product = cells[productAt]?.trim() ?? '';
    // Currency signs and group separators are dropped: ¥, the full-width ￥ (U+FFE5), commas and spaces.
    const amount = Number((cells[amountAt] ?? '').replace(/[¥\uFFE5,\s]/g, ''));
    const rawStatus = (cells[statusAt] ?? '').trim();
    const status = statusFromCell(rawStatus);
    const issues: string[] = [];
    if (!customer) {
      issues.push(i18n.t('orders.csv.issues.customerEmpty'));
    }
    if (!product) {
      issues.push(i18n.t('orders.csv.issues.productEmpty'));
    }
    if (!Number.isFinite(amount) || amount <= 0) {
      issues.push(i18n.t('orders.csv.issues.amountInvalid'));
    }
    if (!status) {
      issues.push(i18n.t('orders.csv.issues.statusUnknown'));
    }
    let createdAt: number | undefined;
    const rawCreatedAt = createdAtAt >= 0 ? (cells[createdAtAt] ?? '').trim() : '';
    if (rawCreatedAt) {
      createdAt = new Date(rawCreatedAt.includes('T') ? rawCreatedAt : rawCreatedAt.replace(' ', 'T')).getTime();
      if (Number.isNaN(createdAt)) {
        issues.push(i18n.t('orders.csv.issues.createdAtInvalid'));
      }
    }
    if (issues.length > 0 || !status) {
      errors.push(i18n.t('orders.csv.row', { line, issues: list(issues) }));
      continue;
    }
    rows.push({ id: id || undefined, customer, product, amount, status, createdAt });
  }
  return { rows, errors };
}
