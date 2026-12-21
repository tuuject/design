import { createFileRoute } from '@tanstack/react-router';
import { Avatar } from '@tuuject/koi-react/avatar';
import { Badge } from '@tuuject/koi-react/badge';
import { Button } from '@tuuject/koi-react/button';
import { Card } from '@tuuject/koi-react/card';
import { Checkbox } from '@tuuject/koi-react/checkbox';
import { Field } from '@tuuject/koi-react/field';
import { Input } from '@tuuject/koi-react/input';
import { PageHeader } from '@tuuject/koi-react/page-header';
import { RadioGroup } from '@tuuject/koi-react/radio-group';
import { css } from '@tuuject/koi-react/styled-system/css';
import { Switch } from '@tuuject/koi-react/switch';
import { Textarea } from '@tuuject/koi-react/textarea';
import { useToast } from '@tuuject/koi-react/toast';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { formatNumber } from '../lib/format';
import { USER_ROLES, type UserRole, useAuthStore } from '../stores/auth';

export const Route = createFileRoute('/_authed/settings')({
  staticData: { titleKey: 'settings' },
  component: SettingsPage,
});

const BIO_MAX = 120;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface SettingsValues {
  name: string;
  email: string;
  bio: string;
  role: UserRole;
  emailNotify: boolean;
  systemNotify: boolean;
}

function SettingsPage() {
  const { t } = useTranslation();
  const user = useAuthStore((st) => st.user);
  const login = useAuthStore((st) => st.login);
  const toast = useToast();
  const {
    control,
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<SettingsValues>({
    mode: 'onTouched',
    defaultValues: {
      name: user?.name ?? '',
      email: user?.email ?? '',
      bio: '',
      role: user?.role ?? 'admin',
      emailNotify: true,
      systemNotify: true,
    },
  });
  const bio = useWatch({ control, name: 'bio' });

  if (!user) {
    return null;
  }

  const save = handleSubmit(async (values) => {
    const { promise, resolve } = Promise.withResolvers<void>();
    setTimeout(resolve, 600);
    await promise;
    const saved = { ...values, name: values.name.trim() };
    login({ ...user, name: saved.name, email: saved.email });
    reset(saved);
    toast.toast({ tone: 'success', title: t('settings.saved') });
  });

  return (
    <div className={css({ maxWidth: '768px', marginInline: 'auto' })}>
      <PageHeader title={t('titles.settings')} />
      <Card title={t('settings.profile.title')} className={css({ marginBlockStart: '6' })}>
        <div className={css({ display: 'flex', alignItems: 'center', gap: '3', marginBlockEnd: '6' })}>
          <Avatar name={user.name} size="xl" />
          <div
            className={css({
              // flex-start: a stretched Badge would fill the column with its label stuck to the left.
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'flex-start',
              gap: '1',
            })}
          >
            <span dir="auto" className={css({ textStyle: 'heading-3', fontWeight: 'bold', color: 'text' })}>
              {user.name}
            </span>
            <Badge tone="primary">{t(`settings.roles.${user.role}.label`)}</Badge>
          </div>
        </div>
        <form
          className={css({ display: 'flex', flexDirection: 'column', gap: '4', maxW: '480px' })}
          onSubmit={save}
          noValidate
        >
          {/* Errors carry no message: the text is looked up when rendering, so a language switch re-translates it. */}
          <Field
            label={t('settings.profile.name')}
            required
            error={errors.name ? t('settings.profile.nameRequired') : undefined}
          >
            <Input {...register('name', { validate: (value) => value.trim().length > 0 })} />
          </Field>
          <Field
            label={t('settings.profile.email')}
            required
            error={errors.email ? t('settings.profile.emailInvalid') : undefined}
          >
            {/* An address is a technical string: left to right even on a right-to-left page. */}
            <Input type="email" dir="ltr" {...register('email', { pattern: EMAIL_RE })} />
          </Field>
          <Field
            label={t('settings.profile.bio')}
            optional
            help={`${formatNumber(bio.length)} / ${formatNumber(BIO_MAX)}`}
          >
            <Textarea {...register('bio')} maxLength={BIO_MAX} rows={4} />
          </Field>
          <Field label={t('settings.profile.role')}>
            <Controller
              control={control}
              name="role"
              render={({ field }) => (
                <RadioGroup
                  orientation="horizontal"
                  value={field.value}
                  onChange={field.onChange}
                  options={USER_ROLES.map((role) => ({
                    value: role,
                    label: t(`settings.roles.${role}.label`),
                    description: t(`settings.roles.${role}.description`),
                  }))}
                />
              )}
            />
          </Field>
          <Controller
            control={control}
            name="emailNotify"
            render={({ field }) => (
              <Checkbox
                label={t('settings.notifications.email')}
                description={t('settings.notifications.emailDescription')}
                checked={field.value}
                onCheckedChange={field.onChange}
              />
            )}
          />
          <Controller
            control={control}
            name="systemNotify"
            render={({ field }) => (
              <Switch
                label={t('settings.notifications.system')}
                checked={field.value}
                onCheckedChange={field.onChange}
              />
            )}
          />
          <div className={css({ display: 'flex', gap: '2', marginBlockStart: '2' })}>
            <Button type="submit" loading={isSubmitting}>
              {t('settings.actions.save')}
            </Button>
            <Button type="button" variant="ghost" color="secondary" onClick={() => reset()}>
              {t('settings.actions.reset')}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
