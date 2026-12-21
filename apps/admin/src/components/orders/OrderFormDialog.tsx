import { Button } from '@tuuject/koi-react/button';
import { Dialog } from '@tuuject/koi-react/dialog';
import { Field } from '@tuuject/koi-react/field';
import { Input } from '@tuuject/koi-react/input';
import { Select } from '@tuuject/koi-react/select';
import { css } from '@tuuject/koi-react/styled-system/css';
import { useId, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Trans, useTranslation } from 'react-i18next';
import { formatDateTimeFull, formatNumber } from '../../lib/format';
import { ORDER_STATUS, type Order, type OrderDraft, type OrderStatus } from '../../mock/api';
import { TechText } from '../TechText';

interface OrderFormValues {
  customer: string;
  product: string;
  amount: string;
  status: OrderStatus;
}

interface OrderFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** The order being edited; null creates a new one. */
  order: Order | null;
  /** Changed by the route on every open to start the form over from `order`. */
  formKey: number;
  onSubmit: (values: OrderDraft) => Promise<void>;
}

/**
 * The Dialog stays mounted and only the form inside remounts per open: a Dialog mounted already open skips its
 * enter transition.
 */
export function OrderFormDialog({ open, onOpenChange, order, formKey, onSubmit }: OrderFormDialogProps) {
  const { t } = useTranslation();
  const formId = useId();
  // Lives out here, not in react-hook-form, because the footer sits outside the remounted form.
  const [isSubmitting, setIsSubmitting] = useState(false);

  const submit = async (values: OrderDraft) => {
    setIsSubmitting(true);
    try {
      await onSubmit(values);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        // The dialog keeps its spinner through the fade-out; a backdrop click during the request can't dismiss it.
        if (!next && isSubmitting) {
          return;
        }
        onOpenChange(next);
      }}
      title={
        order ? (
          <Trans i18nKey="orders.form.editTitle" values={{ id: order.id }} components={{ tech: <TechText /> }} />
        ) : (
          t('orders.form.createTitle')
        )
      }
      description={
        order ? (
          <Trans
            i18nKey="orders.form.createdAt"
            values={{ time: formatDateTimeFull(order.createdAt) }}
            components={{ tech: <TechText /> }}
          />
        ) : (
          t('orders.form.createHint')
        )
      }
      size="md"
      footer={
        <>
          <Button variant="ghost" color="secondary" disabled={isSubmitting} onClick={() => onOpenChange(false)}>
            {t('orders.actions.cancel')}
          </Button>
          <Button type="submit" form={formId} loading={isSubmitting}>
            {t('orders.actions.save')}
          </Button>
        </>
      }
    >
      <OrderForm key={formKey} id={formId} order={order} onSubmit={submit} />
    </Dialog>
  );
}

function OrderForm({
  id,
  order,
  onSubmit,
}: {
  id: string;
  order: Order | null;
  onSubmit: (values: OrderDraft) => Promise<void>;
}) {
  const { t } = useTranslation();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<OrderFormValues>({
    defaultValues: {
      customer: order?.customer ?? '',
      product: order?.product ?? '',
      amount: order ? order.amount.toFixed(2) : '',
      status: order?.status ?? 'pending',
    },
  });

  // Messages are picked from the failed rule when rendering, not stored with the error, so they follow a language
  // switch.
  const amountError = errors.amount
    ? t(errors.amount.type === 'required' ? 'orders.form.amountRequired' : 'orders.form.amountPositive')
    : undefined;

  const submit = handleSubmit((values) =>
    onSubmit({
      customer: values.customer.trim(),
      product: values.product.trim(),
      amount: Number(values.amount),
      status: values.status,
    }),
  );

  return (
    <form
      id={id}
      noValidate
      onSubmit={submit}
      className={css({ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4' })}
    >
      <Field
        label={t('orders.fields.customer')}
        required
        error={errors.customer ? t('orders.form.customerRequired') : undefined}
        className={css({ gridColumn: '1 / -1' })}
      >
        <Input
          {...register('customer', { required: true })}
          placeholder={t('orders.form.example', { example: t('orders.sample.customer') })}
        />
      </Field>
      <Field
        label={t('orders.fields.product')}
        required
        error={errors.product ? t('orders.form.productRequired') : undefined}
        className={css({ gridColumn: '1 / -1' })}
      >
        <Input
          {...register('product', { required: true })}
          placeholder={t('orders.form.example', { example: t('orders.sample.product') })}
        />
      </Field>
      <Field label={t('orders.fields.amount')} required error={amountError}>
        <Input
          type="number"
          step="0.01"
          min="0"
          inputMode="decimal"
          {...register('amount', {
            required: true,
            validate: (value) => {
              const amount = Number(value);
              return Number.isFinite(amount) && amount > 0;
            },
          })}
          // The browser shows and reads the value with the page language's decimal mark; the hint follows it.
          placeholder={formatNumber(0, 2)}
        />
      </Field>
      <Field label={t('orders.fields.status')} required>
        <Select
          {...register('status')}
          options={Object.keys(ORDER_STATUS).map((value) => ({
            value,
            label: t(`orders.status.${value as OrderStatus}`),
          }))}
        />
      </Field>
    </form>
  );
}
