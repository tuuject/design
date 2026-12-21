import { createFileRoute } from '@tanstack/react-router';
import { Button } from '@tuuject/koi-react/button';
import { Card } from '@tuuject/koi-react/card';
import { Input } from '@tuuject/koi-react/input';
import { MapEditor, type MapEntry } from '@tuuject/koi-react/map-editor';
import { PageHeader } from '@tuuject/koi-react/page-header';
import { SetEditor } from '@tuuject/koi-react/set-editor';
import { css } from '@tuuject/koi-react/styled-system/css';
import { useToast } from '@tuuject/koi-react/toast';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

export const Route = createFileRoute('/_authed/integration-settings')({
  staticData: { titleKey: 'integrationSettings' },
  component: IntegrationSettingsPage,
});

const INITIAL_HEADERS: MapEntry<string, string>[] = [
  { key: 'Accept', value: 'application/json' },
  { key: 'X-Client-Id', value: 'koi-admin' },
  { key: 'X-Request-Source', value: 'admin-template' },
];

const INITIAL_ORIGINS = ['https://admin.tuu.run', 'https://design.tuu.run'];

function IntegrationSettingsPage() {
  const { t } = useTranslation();
  const toast = useToast();
  const [headers, setHeaders] = useState(INITIAL_HEADERS);
  const [origins, setOrigins] = useState(INITIAL_ORIGINS);
  const [saving, setSaving] = useState(false);

  // The editors mark empty and duplicate rows themselves; these only keep the demo from "saving" them.
  const headersReady = headers.every(
    (entry, index) => entry.key.trim() !== '' && !headers.some((other, i) => i !== index && other.key === entry.key),
  );
  const originsReady = origins.every(
    (origin, index) => origin.trim() !== '' && !origins.some((other, i) => i !== index && other === origin),
  );
  // Built while rendering: the editors validate as they render, so a message on screen follows a language switch.
  const requireName = (value: string) =>
    value.trim() === '' ? t('integrationSettings.headers.nameRequired') : undefined;
  const requireOrigin = (value: string) =>
    value.trim() === '' ? t('integrationSettings.origins.required') : undefined;

  const save = async () => {
    if (!headersReady || !originsReady) {
      toast.toast({
        tone: 'error',
        title: t('integrationSettings.invalid.title'),
        description: t('integrationSettings.invalid.description'),
      });
      return;
    }
    setSaving(true);
    // Stands in for the request; the data is page state, so the demo resets when the page unmounts.
    const pending = Promise.withResolvers<void>();
    setTimeout(pending.resolve, 600);
    await pending.promise;
    setSaving(false);
    toast.toast({ tone: 'success', title: t('integrationSettings.saved') });
  };

  return (
    <div className={css({ maxWidth: '768px', marginInline: 'auto' })}>
      <PageHeader title={t('titles.integrationSettings')} description={t('integrationSettings.description')} />
      <div className={css({ display: 'flex', flexDirection: 'column', gap: '6' })}>
        <Card title={t('integrationSettings.headers.title')} description={t('integrationSettings.headers.description')}>
          <MapEditor
            value={headers}
            onChange={setHeaders}
            sortable={false}
            createEntry={() => ({ key: '', value: '' })}
            validateKey={requireName}
            renderKey={({ value, onChange, ...field }) => (
              <Input
                {...field}
                value={value}
                dir="ltr"
                placeholder={t('integrationSettings.headers.namePlaceholder')}
                aria-label={t('integrationSettings.headers.nameLabel')}
                onChange={(event) => onChange(event.currentTarget.value)}
              />
            )}
            renderValue={({ value, onChange, ...field }) => (
              <Input
                {...field}
                value={value}
                dir="ltr"
                placeholder={t('integrationSettings.headers.valuePlaceholder')}
                aria-label={t('integrationSettings.headers.valueLabel')}
                onChange={(event) => onChange(event.currentTarget.value)}
              />
            )}
          />
        </Card>
        <Card title={t('integrationSettings.origins.title')} description={t('integrationSettings.origins.description')}>
          <SetEditor
            value={origins}
            onChange={setOrigins}
            createValue={() => ''}
            validateValue={requireOrigin}
            renderValue={({ value, onChange, ...field }) => (
              <Input
                {...field}
                value={value}
                dir="ltr"
                placeholder="https://example.com"
                aria-label={t('integrationSettings.origins.label')}
                onChange={(event) => onChange(event.currentTarget.value)}
              />
            )}
          />
        </Card>
        <div className={css({ display: 'flex', gap: '2' })}>
          <Button type="button" loading={saving} onClick={save}>
            {t('integrationSettings.save')}
          </Button>
          <Button
            type="button"
            variant="ghost"
            color="secondary"
            onClick={() => {
              setHeaders(INITIAL_HEADERS);
              setOrigins(INITIAL_ORIGINS);
            }}
          >
            {t('integrationSettings.reset')}
          </Button>
        </div>
      </div>
    </div>
  );
}
