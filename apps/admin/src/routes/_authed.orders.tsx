import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query';
import { createFileRoute } from '@tanstack/react-router';
import { Badge } from '@tuuject/koi-react/badge';
import { Button, IconButton } from '@tuuject/koi-react/button';
import { Dialog } from '@tuuject/koi-react/dialog';
import { Input } from '@tuuject/koi-react/input';
import { PageHeader } from '@tuuject/koi-react/page-header';
import { Pagination } from '@tuuject/koi-react/pagination';
import { Select } from '@tuuject/koi-react/select';
import { css } from '@tuuject/koi-react/styled-system/css';
import { useToast } from '@tuuject/koi-react/toast';
import { type ChangeEvent, useRef, useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';
import { DownloadIcon, EditIcon, PlusIcon, RefreshIcon, TrashIcon, UploadIcon } from '../components/icons';
import { OrderFormDialog } from '../components/orders/OrderFormDialog';
import { OrderSearchForm } from '../components/orders/OrderSearchForm';
import { OrderTable } from '../components/orders/OrderTable';
import { TechText } from '../components/TechText';
import { errorMessage } from '../lib/errors';
import { formatDateTimeFull, formatMoney } from '../lib/format';
import { ordersToCsv, parseOrderCsv } from '../lib/order-csv';
import {
  EMPTY_ORDER_FILTERS,
  type OrderFilterFields,
  orderFilterFields,
  orderFiltersToQuery,
  orderFiltersToSearch,
} from '../lib/order-filters';
import {
  createOrder,
  deleteOrders,
  fetchAllOrders,
  fetchOrders,
  importOrders,
  ORDER_STATUS,
  type Order,
  type OrderDraft,
  type OrderStatus,
  updateOrder,
} from '../mock/api';

const PAGE_SIZES = [10, 20, 50] as const;
type PageSize = (typeof PAGE_SIZES)[number];
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const MAX_IMPORT_MEGABYTES = 2;
const MAX_IMPORT_BYTES = MAX_IMPORT_MEGABYTES * 1024 * 1024;

interface OrdersSearch {
  id?: string;
  customer?: string;
  status?: OrderStatus;
  from?: string;
  to?: string;
  page: number;
  pageSize: PageSize;
}

const readText = (value: unknown) => {
  if (typeof value !== 'string') {
    return undefined;
  }
  const text = value.trim();
  return text.length > 0 ? text : undefined;
};

export const Route = createFileRoute('/_authed/orders')({
  staticData: { titleKey: 'orders' },
  validateSearch: (search: Record<string, unknown>): OrdersSearch => {
    const rawPage = Number.parseInt(String(search.page ?? '1'), 10);
    const rawPageSize = Number.parseInt(String(search.pageSize ?? PAGE_SIZES[0]), 10);
    const status = readText(search.status);
    const from = readText(search.from);
    const to = readText(search.to);
    return {
      // Filters and paging live in the URL, so a filtered view can be shared, refreshed and walked with Back.
      id: readText(search.id),
      customer: readText(search.customer),
      status: status && Object.hasOwn(ORDER_STATUS, status) ? (status as OrderStatus) : undefined,
      from: from && DATE_RE.test(from) && !Number.isNaN(new Date(`${from}T00:00:00`).getTime()) ? from : undefined,
      to: to && DATE_RE.test(to) && !Number.isNaN(new Date(`${to}T00:00:00`).getTime()) ? to : undefined,
      page: Number.isInteger(rawPage) && rawPage > 0 ? rawPage : 1,
      pageSize: PAGE_SIZES.includes(rawPageSize as PageSize) ? (rawPageSize as PageSize) : PAGE_SIZES[0],
    };
  },
  component: OrdersPage,
});

const s = {
  detailLabel: css({ color: 'text-muted', whiteSpace: 'nowrap' }),
  detailValue: css({ margin: '0' }),
};

function OrdersPage() {
  const { t, i18n } = useTranslation();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const toast = useToast();
  const queryClient = useQueryClient();

  const filters = orderFilterFields(search);
  const apiFilters = orderFiltersToQuery(filters);
  const query = { page: search.page, pageSize: search.pageSize, ...apiFilters };
  const { data, isPending, isPlaceholderData, isFetching, refetch } = useQuery({
    queryKey: ['orders', 'list', query],
    queryFn: () => fetchOrders(query),
    // Keep the last page on screen while the next one loads, so the count and pager don't blank out.
    placeholderData: keepPreviousData,
  });
  // Skeleton only while showing a different query's rows; background refetches (focus, after a write) stay quiet.
  const loading = isPending || isPlaceholderData;
  const rows = data?.items ?? [];
  const pageCount = data ? Math.max(1, Math.ceil(data.total / search.pageSize)) : 1;

  // Selection is page-local in practice: actions only ever see IDs still present in `rows`.
  const [selectedIds, setSelectedIds] = useState<ReadonlySet<string>>(() => new Set());
  const selectedOrders = rows.filter((order) => selectedIds.has(order.id));
  const editingSelection = selectedOrders.length === 1 ? selectedOrders[0] : null;

  // Each dialog's open flag is kept apart from its data: the popup stays mounted through its fade-out, so clearing
  // the data on close would blank it before it fades. The data is simply overwritten on the next open.
  const [detail, setDetail] = useState<Order | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Order | null>(null);
  const [formKey, setFormKey] = useState(0);
  const [deleteTargets, setDeleteTargets] = useState<Order[]>([]);
  const [deleteOpen, setDeleteOpen] = useState(false);
  // Local, not useMutation's isPending: that drops when the request settles, and the button would flash back to its
  // label while the dialog fades out.
  const [deleting, setDeleting] = useState(false);
  const [importing, setImporting] = useState(false);
  const [exporting, setExporting] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);

  const invalidateOrderData = () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: ['orders'] }),
      queryClient.invalidateQueries({ queryKey: ['stats'] }),
    ]);

  const clearSelection = () => setSelectedIds(new Set());

  const openDetail = (order: Order) => {
    setDetail(order);
    setDetailOpen(true);
  };

  const openCreate = () => {
    setEditing(null);
    setFormKey((key) => key + 1);
    setFormOpen(true);
  };

  const openEdit = (order: Order) => {
    setEditing(order);
    setFormKey((key) => key + 1);
    setFormOpen(true);
  };

  const openDelete = (targets: Order[]) => {
    if (targets.length === 0) {
      return;
    }
    setDeleteTargets(targets);
    // Reset here rather than after the request, so the button keeps its spinner through the fade-out.
    setDeleting(false);
    setDeleteOpen(true);
  };

  const toggleRow = (id: string, checked: boolean) => {
    setSelectedIds((previous) => {
      const next = new Set(previous);
      if (checked) {
        next.add(id);
      } else {
        next.delete(id);
      }
      return next;
    });
  };

  const toggleAll = (checked: boolean) => {
    setSelectedIds((previous) => {
      const next = new Set(previous);
      for (const order of rows) {
        if (checked) {
          next.add(order.id);
        } else {
          next.delete(order.id);
        }
      }
      return next;
    });
  };

  const applyFilters = (next: OrderFilterFields) => {
    clearSelection();
    navigate({
      search: (previous) => ({ ...previous, ...orderFiltersToSearch(next), page: 1 }),
      replace: true,
    });
  };

  const resetFilters = () => applyFilters(EMPTY_ORDER_FILTERS);

  const goPage = (next: number) => {
    clearSelection();
    navigate({ search: (previous) => ({ ...previous, page: next }) });
  };

  const changePageSize = (next: PageSize) => {
    clearSelection();
    navigate({ search: (previous) => ({ ...previous, pageSize: next, page: 1 }), replace: true });
  };

  const saveOrder = async (values: OrderDraft) => {
    try {
      if (editing) {
        await updateOrder(editing.id, values);
      } else {
        await createOrder(values);
      }
      await invalidateOrderData();
      setFormOpen(false);
      toast.toast({ tone: 'success', title: editing ? t('orders.toast.updated') : t('orders.toast.created') });
    } catch (error) {
      toast.toast({
        tone: 'error',
        title: t('orders.toast.saveFailed'),
        description: errorMessage(error, t('orders.toast.tryLater')),
      });
    }
  };

  const confirmDelete = async () => {
    if (deleteTargets.length === 0) {
      return;
    }
    setDeleting(true);
    const ids = deleteTargets.map((order) => order.id);
    try {
      await deleteOrders(ids);
      setSelectedIds((previous) => {
        const next = new Set(previous);
        for (const id of ids) {
          next.delete(id);
        }
        return next;
      });
      // Awaited before closing, so the deleted rows are already gone when the dialog fades out.
      await invalidateOrderData();
      // Deleting the last rows of the last page would leave the pager past its end.
      if (rows.length - ids.length <= 0 && search.page > 1) {
        navigate({ search: (previous) => ({ ...previous, page: search.page - 1 }), replace: true });
      }
      setDeleteOpen(false);
      toast.toast({ tone: 'success', title: t('orders.toast.deleted', { count: ids.length }) });
    } catch (error) {
      setDeleting(false);
      toast.toast({
        tone: 'error',
        title: t('orders.toast.deleteFailed'),
        description: errorMessage(error, t('orders.toast.tryLater')),
      });
    }
  };

  const importCsv = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    // Clear first, so picking the same file again still fires a change event.
    event.target.value = '';
    if (!file) {
      return;
    }
    if (file.size > MAX_IMPORT_BYTES) {
      const size = new Intl.NumberFormat(i18n.language, { style: 'unit', unit: 'megabyte' }).format(
        MAX_IMPORT_MEGABYTES,
      );
      toast.toast({
        tone: 'error',
        title: t('orders.import.tooLarge'),
        description: t('orders.import.tooLargeHint', { size }),
      });
      return;
    }
    setImporting(true);
    try {
      const parsed = parseOrderCsv(await file.text());
      if (parsed.rows.length === 0) {
        toast.toast({
          tone: 'error',
          title: t('orders.import.failed'),
          description: parsed.errors[0] ?? t('orders.import.noRows'),
        });
        return;
      }
      const result = await importOrders(parsed.rows);
      await invalidateOrderData();
      clearSelection();
      const summary = t('orders.import.summary', {
        added: t('orders.import.added', { count: result.inserted }),
        updated: t('orders.import.updated', { count: result.updated }),
      });
      toast.toast({
        tone: parsed.errors.length > 0 ? 'warning' : 'success',
        title: t('orders.import.done'),
        description:
          parsed.errors.length > 0
            ? `${summary} ${t('orders.import.skipped', { count: parsed.errors.length, error: parsed.errors[0] })}`
            : summary,
      });
    } catch (error) {
      toast.toast({
        tone: 'error',
        title: t('orders.import.failed'),
        description: errorMessage(error, t('orders.import.checkFormat')),
      });
    } finally {
      setImporting(false);
    }
  };

  const exportCsv = async () => {
    setExporting(true);
    try {
      const all = await fetchAllOrders(apiFilters);
      if (all.length === 0) {
        toast.toast({ tone: 'warning', title: t('orders.export.empty') });
        return;
      }
      const url = URL.createObjectURL(new Blob([ordersToCsv(all)], { type: 'text/csv;charset=utf-8' }));
      const link = document.createElement('a');
      link.href = url;
      link.download = `orders-${formatDateTimeFull(Date.now()).slice(0, 10)}.csv`;
      link.style.display = 'none';
      document.body.append(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 0);
      toast.toast({ tone: 'success', title: t('orders.export.done', { count: all.length }) });
    } catch (error) {
      toast.toast({
        tone: 'error',
        title: t('orders.export.failed'),
        description: errorMessage(error, t('orders.toast.tryLater')),
      });
    } finally {
      setExporting(false);
    }
  };

  return (
    <div>
      <PageHeader title={t('titles.orders')} />
      <OrderSearchForm value={filters} onSearch={applyFilters} onReset={resetFilters} />
      <div
        className={css({
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '3',
          marginBlockStart: '5',
        })}
      >
        <div className={css({ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '2' })}>
          <Button variant="outline" iconStart={<PlusIcon />} onClick={openCreate}>
            {t('orders.actions.create')}
          </Button>
          <Button
            variant="outline"
            color="secondary"
            iconStart={<EditIcon />}
            disabled={loading || !editingSelection}
            onClick={() => editingSelection && openEdit(editingSelection)}
          >
            {t('orders.actions.edit')}
          </Button>
          <Button
            variant="outline"
            color="error"
            iconStart={<TrashIcon />}
            disabled={loading || selectedOrders.length === 0}
            onClick={() => openDelete(selectedOrders)}
          >
            {t('orders.actions.delete')}
          </Button>
          <Button
            variant="outline"
            color="secondary"
            iconStart={<UploadIcon />}
            loading={importing}
            onClick={() => fileInput.current?.click()}
          >
            {t('orders.actions.import')}
          </Button>
          <Button
            variant="outline"
            color="secondary"
            iconStart={<DownloadIcon />}
            loading={exporting}
            disabled={data?.total === 0}
            onClick={exportCsv}
          >
            {t('orders.actions.export')}
          </Button>
          <input ref={fileInput} type="file" accept=".csv,text/csv" hidden onChange={importCsv} />
        </div>
        <div className={css({ display: 'flex', alignItems: 'center', gap: '3' })}>
          {selectedOrders.length > 0 ? (
            <span className={css({ textStyle: 'small', color: 'text-muted' })}>
              {t('orders.list.selected', { count: selectedOrders.length })}
            </span>
          ) : null}
          <IconButton
            label={t('orders.actions.refresh')}
            icon={<RefreshIcon />}
            disabled={isFetching}
            onClick={() => {
              clearSelection();
              void refetch();
            }}
          />
        </div>
      </div>
      <div className={css({ marginBlockStart: '5' })}>
        <OrderTable
          rows={rows}
          loading={loading}
          skeletonRows={search.pageSize}
          selectedIds={selectedIds}
          onToggleRow={toggleRow}
          onToggleAll={toggleAll}
          onDetail={openDetail}
          onEdit={openEdit}
          onDelete={(order) => openDelete([order])}
          empty={
            <Trans
              i18nKey="orders.list.empty"
              components={{ reset: <Button variant="ghost" color="secondary" size="sm" onClick={resetFilters} /> }}
            />
          }
        />
        <div
          className={css({
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '3',
            padding: '4',
          })}
        >
          <div className={css({ display: 'flex', alignItems: 'center', gap: '3' })}>
            <span className={css({ textStyle: 'small', color: 'text-muted' })}>
              {data ? t('orders.pager.total', { count: data.total }) : t('orders.pager.loading')}
            </span>
            <Select
              aria-label={t('orders.pager.pageSizeLabel')}
              className={css({ width: 'auto', minWidth: 'control-lg', flex: 'none' })}
              value={String(search.pageSize)}
              onChange={(event) => changePageSize(Number(event.target.value) as PageSize)}
              options={PAGE_SIZES.map((size) => ({
                value: String(size),
                label: t('orders.pager.pageSize', { count: size }),
              }))}
            />
          </div>
          <div className={css({ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '3' })}>
            <Pagination variant="compact" page={search.page} pageCount={pageCount} siblings={1} onChange={goPage} />
            <form
              className={css({ display: 'flex', alignItems: 'center', gap: '2' })}
              onSubmit={(event) => {
                event.preventDefault();
                const value = Number(new FormData(event.currentTarget).get('page'));
                if (Number.isFinite(value)) {
                  goPage(Math.min(Math.max(Math.trunc(value), 1), pageCount));
                }
              }}
            >
              {/* Keyed on the page, so the input starts over from the current page after any page change. */}
              <Trans
                key={search.page}
                i18nKey="orders.pager.jump"
                components={{
                  text: <span className={css({ textStyle: 'small', color: 'text-muted' })} />,
                  page: (
                    <Input
                      name="page"
                      type="number"
                      inputMode="numeric"
                      min={1}
                      max={pageCount}
                      defaultValue={search.page}
                      aria-label={t('orders.pager.jumpLabel')}
                      className={css({ width: 'control-lg', flex: 'none' })}
                    />
                  ),
                }}
              />
            </form>
          </div>
        </div>
      </div>

      <OrderFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        order={editing}
        formKey={formKey}
        onSubmit={saveOrder}
      />

      <Dialog
        open={detailOpen}
        onOpenChange={setDetailOpen}
        title={
          detail ? (
            <Trans i18nKey="orders.detail.title" values={{ id: detail.id }} components={{ tech: <TechText /> }} />
          ) : undefined
        }
        size="sm"
        footer={
          <Button variant="ghost" color="secondary" onClick={() => setDetailOpen(false)}>
            {t('orders.actions.close')}
          </Button>
        }
      >
        {detail ? (
          <dl
            className={css({
              display: 'grid',
              gridTemplateColumns: 'auto 1fr',
              gap: '2 6',
              margin: '0',
              textStyle: 'body',
            })}
          >
            <dt className={s.detailLabel}>{t('orders.fields.customer')}</dt>
            <dd className={s.detailValue}>
              <span dir="auto">{detail.customer}</span>
            </dd>
            <dt className={s.detailLabel}>{t('orders.fields.product')}</dt>
            <dd className={s.detailValue}>
              <span dir="auto">{detail.product}</span>
            </dd>
            <dt className={s.detailLabel}>{t('orders.fields.amount')}</dt>
            <dd className={s.detailValue}>{formatMoney(detail.amount)}</dd>
            <dt className={s.detailLabel}>{t('orders.fields.status')}</dt>
            <dd className={s.detailValue}>
              <Badge tone={ORDER_STATUS[detail.status].badge}>{t(`orders.status.${detail.status}`)}</Badge>
            </dd>
            <dt className={s.detailLabel}>{t('orders.fields.createdAt')}</dt>
            <dd className={s.detailValue}>
              <TechText>{formatDateTimeFull(detail.createdAt)}</TechText>
            </dd>
          </dl>
        ) : null}
      </Dialog>

      <Dialog
        role="alertdialog"
        hideClose
        open={deleteOpen}
        onOpenChange={(next) => {
          if (!next && deleting) {
            return;
          }
          setDeleteOpen(next);
        }}
        title={t('orders.deleteDialog.title', { count: deleteTargets.length })}
        description={
          deleteTargets.length === 1 ? (
            <Trans
              i18nKey="orders.deleteDialog.confirmOne"
              values={{ id: deleteTargets[0].id, customer: deleteTargets[0].customer }}
              components={{ tech: <TechText />, customer: <span dir="auto" /> }}
            />
          ) : (
            t('orders.deleteDialog.confirm', { count: deleteTargets.length })
          )
        }
        footer={
          <>
            <Button variant="ghost" color="secondary" disabled={deleting} onClick={() => setDeleteOpen(false)}>
              {t('orders.actions.cancel')}
            </Button>
            <Button color="error" loading={deleting} onClick={confirmDelete}>
              {t('orders.actions.delete')}
            </Button>
          </>
        }
      />
    </div>
  );
}
