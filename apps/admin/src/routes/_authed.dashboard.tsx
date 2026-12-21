import { useQuery } from '@tanstack/react-query';
import { createFileRoute } from '@tanstack/react-router';
import { Badge } from '@tuuject/koi-react/badge';
import { Card } from '@tuuject/koi-react/card';
import { DataTable, type DataTableColumn } from '@tuuject/koi-react/data-table';
import { PageHeader } from '@tuuject/koi-react/page-header';
import { Skeleton } from '@tuuject/koi-react/skeleton';
import { css } from '@tuuject/koi-react/styled-system/css';
import { sizes } from '@tuuject/koi-tokens/dimensions';
import { useTranslation } from 'react-i18next';
import { AppLink } from '../components/AppLink';
import { ArrowRightIcon } from '../components/icons';
import { TechText } from '../components/TechText';
import { formatDateTime, formatMoney, formatNumber } from '../lib/format';
import { type DashboardStats, fetchRecentOrders, fetchStats, ORDER_STATUS, type Order } from '../mock/api';

export const Route = createFileRoute('/_authed/dashboard')({
  staticData: { titleKey: 'dashboard' },
  component: DashboardPage,
});

const s = {
  statValue: css({ textStyle: 'heading-1', fontWeight: 'bold', color: 'text' }),
};

// Each card's label and hint are `dashboard.stats.<key>`; the counts and the amount follow the active language.
const statCards: Array<{ key: keyof DashboardStats; format: (value: number) => string }> = [
  { key: 'todayOrders', format: formatNumber },
  { key: 'pendingOrders', format: formatNumber },
  { key: 'monthRevenue', format: formatMoney },
  { key: 'members', format: formatNumber },
];

// A fixed moment for the date column's loading placeholder: only its width shows.
const SKELETON_CREATED_AT = new Date(2026, 9, 16, 14, 30).getTime();

function DashboardPage() {
  const { t } = useTranslation();
  const { data: stats } = useQuery({ queryKey: ['stats'], queryFn: fetchStats });
  const { data: recent } = useQuery({ queryKey: ['orders', 'recent', 5], queryFn: () => fetchRecentOrders(5) });

  const recentColumns: Array<DataTableColumn<Order>> = [
    {
      key: 'id',
      header: t('dashboard.recent.columns.id'),
      width: 144,
      cell: (o) => <TechText>{o.id}</TechText>,
      skeleton: 'SO-24100',
    },
    {
      key: 'customer',
      header: t('dashboard.recent.columns.customer'),
      width: 120,
      // Server data, in whatever script the customer wrote it.
      cell: (o) => <span dir="auto">{o.customer}</span>,
      skeleton: t('dashboard.recent.skeleton.customer'),
    },
    // No width: the product name takes the rest.
    {
      key: 'product',
      header: t('dashboard.recent.columns.product'),
      cell: (o) => <span dir="auto">{o.product}</span>,
      skeleton: t('dashboard.recent.skeleton.product'),
    },
    {
      key: 'amount',
      header: t('dashboard.recent.columns.amount'),
      align: 'end',
      width: 120,
      cell: (o) => formatMoney(o.amount),
      skeleton: formatMoney(199),
    },
    {
      key: 'status',
      header: t('dashboard.recent.columns.status'),
      width: 160,
      cell: (o) => <Badge tone={ORDER_STATUS[o.status].badge}>{t(`orders.status.${o.status}`)}</Badge>,
      skeleton: <Badge>{t('orders.status.completed')}</Badge>,
    },
    {
      key: 'createdAt',
      header: t('dashboard.recent.columns.createdAt'),
      width: 152,
      cell: (o) => formatDateTime(o.createdAt),
      skeleton: formatDateTime(SKELETON_CREATED_AT),
    },
  ];

  return (
    <div>
      <PageHeader title={t('titles.dashboard')} description={t('dashboard.description')} />
      <div className={css({ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '4' })}>
        {statCards.map((card) => (
          <Card key={card.key}>
            <p className={css({ margin: '0', textStyle: 'small', color: 'text-muted' })}>
              {t(`dashboard.stats.${card.key}.label`)}
            </p>
            <div className={css({ marginBlockStart: '1' })}>
              {stats ? (
                <span className={s.statValue}>{card.format(stats[card.key])}</span>
              ) : (
                <Skeleton>
                  <span className={s.statValue}>{formatNumber(88888.88)}</span>
                </Skeleton>
              )}
            </div>
            <p className={css({ margin: '0', marginBlockStart: '1', textStyle: 'small', color: 'text-muted' })}>
              {t(`dashboard.stats.${card.key}.hint`)}
            </p>
          </Card>
        ))}
      </div>
      <Card
        title={t('dashboard.recent.title')}
        className={css({ marginBlockStart: '6' })}
        footer={
          <AppLink to="/orders">
            {t('dashboard.recent.viewAll')}
            <ArrowRightIcon
              size={sizes['icon-sm']}
              className={css({
                // Panda's reset makes svg a block, which broke the arrow onto its own line inside the inline link.
                display: 'inline-block',
                verticalAlign: 'middle',
                marginInlineStart: '1',
              })}
            />
          </AppLink>
        }
      >
        <DataTable
          className={css({
            // Columns stop squeezing below this; the table's container scrolls sideways instead. The widths fit the
            // longest shipped language (German "Bestellnummer", "Abgeschlossen"), as on the orders table.
            minWidth: '720px',
          })}
          layout="fixed"
          columns={recentColumns}
          rows={recent ?? []}
          getRowKey={(o) => o.id}
          loading={!recent}
          skeletonRows={5}
        />
      </Card>
    </div>
  );
}
