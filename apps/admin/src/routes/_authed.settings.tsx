import { createFileRoute } from '@tanstack/react-router';
import { Avatar } from '@tuuject/koi-react/avatar';
import { Badge } from '@tuuject/koi-react/badge';
import { Checkbox } from '@tuuject/koi-react/checkbox';
import { Input } from '@tuuject/koi-react/input';
import { PageHeader } from '@tuuject/koi-react/page-header';
import { RadioGroup } from '@tuuject/koi-react/radio-group';
import { css } from '@tuuject/koi-react/styled-system/css';
import { Switch } from '@tuuject/koi-react/switch';
import { Textarea } from '@tuuject/koi-react/textarea';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { FormField } from '../components/sectioned-form/FormField';
import { SectionedForm } from '../components/sectioned-form/SectionedForm';
import { PageSection } from '../components/sectioned-page/PageSection';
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
  const form = useForm<SettingsValues>({
    mode: 'onTouched',
    defaultValues: {
      name: user?.name ?? '',
      email: user?.email ?? '',
      bio: '',
      role: user?.role ?? 'admin',
      emailNotify: true,
      systemNotify: true,
    },
    // SectionedForm scrolls to the first invalid field itself, in page order.
    shouldFocusError: false,
  });
  const { control, register } = form;
  const bio = useWatch({ control, name: 'bio' });

  if (!user) {
    return null;
  }

  const save = async (values: SettingsValues) => {
    const { promise, resolve } = Promise.withResolvers<void>();
    setTimeout(resolve, 600);
    await promise;
    const saved = { ...values, name: values.name.trim() };
    login({ ...user, name: saved.name, email: saved.email });
    // The action bar reports the outcome; no toast on top of it.
    return saved;
  };

  return (
    <div className={css({ maxWidth: '960px', marginInline: 'auto' })}>
      <PageHeader title={t('titles.settings')} />
      <SectionedForm form={form} onSubmit={save}>
        <PageSection id="profile" title={t('settings.profile.title')}>
          <div className={css({ display: 'flex', alignItems: 'center', gap: '3' })}>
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
          {/* Errors carry no message: the text is looked up when rendering, so a language switch re-translates it. */}
          <FormField
            name="name"
            label={t('settings.profile.name')}
            errorMessages={{ required: t('settings.profile.nameRequired') }}
          >
            <Input {...register('name', { validate: { required: (value) => value.trim().length > 0 } })} />
          </FormField>
          <FormField
            name="email"
            label={t('settings.profile.email')}
            errorMessages={{ pattern: t('settings.profile.emailInvalid') }}
          >
            {/* An address is a technical string: left to right even on a right-to-left page. */}
            <Input type="email" dir="ltr" {...register('email', { pattern: EMAIL_RE })} />
          </FormField>
          <FormField
            name="bio"
            label={t('settings.profile.bio')}
            optional
            help={`${formatNumber(bio.length)} / ${formatNumber(BIO_MAX)}`}
          >
            <Textarea {...register('bio')} maxLength={BIO_MAX} rows={4} />
          </FormField>
          <FormField name="role" label={t('settings.profile.role')}>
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
          </FormField>
        </PageSection>

        <PageSection id="notifications" title={t('settings.notifications.title')}>
          {/* A Checkbox and a Switch are their own labels, so the Field above them shows none. */}
          <FormField name="emailNotify" label={t('settings.notifications.email')} inlineLabel>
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
          </FormField>
          <FormField name="systemNotify" label={t('settings.notifications.system')} inlineLabel>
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
          </FormField>
        </PageSection>
      </SectionedForm>
    </div>
  );
}
