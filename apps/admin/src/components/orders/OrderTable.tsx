import { Badge } from '@tuuject/koi-react/badge';
import { IconButton } from '@tuuject/koi-react/button';
import { Checkbox } from '@tuuject/koi-react/checkbox';
import { Skeleton } from '@tuuject/koi-react/skeleton';
import { css } from '@tuuject/koi-react/styled-system/css';
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableEmpty,
  TableHeader,
  TableHeaderCell,
  TableRow,
} from '@tuuject/koi-react/table';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { formatDateTimeFull, formatMoney } from '../../lib/format';
import { ORDER_STATUS, type Order } from '../../mock/api';
import { EditIcon, EyeIcon, TrashIcon } from '../icons';
import { TechText } from '../TechText';

const s = {
  skeleton: css({ display: 'inline-block', maxWidth: '100%', verticalAlign: 'middle', borderRadius: 'sm' }),
};

const checkboxSkeleton = css({ width: '4', height: '4', borderRadius: 'sm' });

interface OrderTableProps {
  rows: readonly Order[];
  loading: boolean;
  skeletonRows: number;
  selectedIds: ReadonlySet<string>;
  onToggleRow: (id: string, checked: boolean) => void;
  onToggleAll: (checked: boolean) => void;
  onDetail: (order: Order) => void;
  onEdit: (order: Order) => void;
  onDelete: (order: Order) => void;
  empty?: ReactNode;
}

/** The Table parts rather than DataTable: the list needs selection, which DataTable deliberately leaves out. */
export function OrderTable({
  rows,
  loading,
  skeletonRows,
  selectedIds,
  onToggleRow,
  onToggleAll,
  onDetail,
  onEdit,
  onDelete,
  empty,
}: OrderTableProps) {
  const { t } = useTranslation();
  const allSelected = rows.length > 0 && rows.every((order) => selectedIds.has(order.id));

  return (
    <Table
      aria-busy={loading || undefined}
      layout="fixed"
      className={css({
        // Columns stop squeezing below this; the table's container scrolls sideways instead. The fixed widths below
        // fit the longest of the shipped languages, not just Chinese: German's "Bestellnummer" header and its single-word
        // statuses ("Abgeschlossen") on one line, a two-word status wrapping at its space at worst. Recheck them with
        // `KOI_LANG=de-DE pnpm shots:admin pages` when a column's copy changes.
        minWidth: '1040px',
      })}
    >
      <TableCaption>{t('orders.list.caption')}</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHeaderCell align="center" style={{ width: 48 }}>
            <Checkbox
              checked={allSelected}
              disabled={loading}
              onCheckedChange={(checked) => onToggleAll(checked)}
              aria-label={t('orders.list.selectAll')}
            />
          </TableHeaderCell>
          <TableHeaderCell style={{ width: 144 }}>{t('orders.fields.id')}</TableHeaderCell>
          {/* Customer and product have no width, so they split the spare room instead of it pooling into one wide gap. */}
          <TableHeaderCell>{t('orders.fields.customer')}</TableHeaderCell>
          <TableHeaderCell>{t('orders.fields.product')}</TableHeaderCell>
          <TableHeaderCell align="end" style={{ width: 112 }}>
            {t('orders.fields.amount')}
          </TableHeaderCell>
          <TableHeaderCell align="center" style={{ width: 160 }}>
            {t('orders.fields.status')}
          </TableHeaderCell>
          <TableHeaderCell style={{ width: 184 }}>{t('orders.fields.createdAt')}</TableHeaderCell>
          <TableHeaderCell align="end" style={{ width: 132 }}>
            {t('orders.list.actions')}
          </TableHeaderCell>
        </TableRow>
      </TableHeader>
      <TableBody>
        {loading ? (
          Array.from({ length: skeletonRows }, (_, i) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: static placeholder rows never reorder
            <TableRow key={i}>
              <TableCell align="center">
                <Skeleton className={checkboxSkeleton} />
              </TableCell>
              <TableCell>
                <Skeleton as="span" className={s.skeleton}>
                  SO-24100
                </Skeleton>
              </TableCell>
              <TableCell>
                <Skeleton as="span" className={s.skeleton}>
                  {t('orders.sample.customer')}
                </Skeleton>
              </TableCell>
              <TableCell>
                <Skeleton as="span" className={s.skeleton}>
                  {t('orders.sample.product')}
                </Skeleton>
              </TableCell>
              <TableCell align="end">
                <Skeleton as="span" className={s.skeleton}>
                  {formatMoney(199)}
                </Skeleton>
              </TableCell>
              <TableCell align="center">
                <Skeleton as="span" className={s.skeleton}>
                  <Badge>{t('orders.status.completed')}</Badge>
                </Skeleton>
              </TableCell>
              <TableCell>
                <Skeleton as="span" className={s.skeleton}>
                  2026-01-18 10:58:15
                </Skeleton>
              </TableCell>
              <TableCell align="end">
                <Skeleton as="span" className={s.skeleton}>
                  {t('orders.actions.detail')} {t('orders.actions.edit')} {t('orders.actions.delete')}
                </Skeleton>
              </TableCell>
            </TableRow>
          ))
        ) : rows.length === 0 ? (
          <TableEmpty colSpan={8}>{empty}</TableEmpty>
        ) : (
          rows.map((order) => (
            <TableRow key={order.id} selected={selectedIds.has(order.id)}>
              <TableCell align="center">
                <Checkbox
                  checked={selectedIds.has(order.id)}
                  onCheckedChange={(checked) => onToggleRow(order.id, checked)}
                  aria-label={t('orders.list.selectOrder', { id: order.id })}
                />
              </TableCell>
              <TableCell>
                <TechText>{order.id}</TechText>
              </TableCell>
              <TableCell>
                <span dir="auto">{order.customer}</span>
              </TableCell>
              <TableCell>
                <span dir="auto">{order.product}</span>
              </TableCell>
              <TableCell align="end">{formatMoney(order.amount)}</TableCell>
              <TableCell align="center">
                <Badge tone={ORDER_STATUS[order.status].badge}>{t(`orders.status.${order.status}`)}</Badge>
              </TableCell>
              <TableCell>
                <TechText>{formatDateTimeFull(order.createdAt)}</TechText>
              </TableCell>
              {/* No vertical padding, so the 36px buttons fit the 48px row. */}
              <TableCell align="end" paddingBlock="none">
                <span
                  className={css({
                    // No gap between the icon buttons; -2 pulls most of the last one's inset back out, so its icon
                    // lines up with the end-aligned header.
                    display: 'flex',
                    justifyContent: 'flex-end',
                    marginInlineEnd: '-2',
                  })}
                >
                  <IconButton label={t('orders.actions.detail')} icon={<EyeIcon />} onClick={() => onDetail(order)} />
                  <IconButton label={t('orders.actions.edit')} icon={<EditIcon />} onClick={() => onEdit(order)} />
                  <IconButton
                    color="error"
                    label={t('orders.actions.delete')}
                    icon={<TrashIcon />}
                    onClick={() => onDelete(order)}
                  />
                </span>
              </TableCell>
            </TableRow>
          ))
        )}
      </TableBody>
    </Table>
  );
}
