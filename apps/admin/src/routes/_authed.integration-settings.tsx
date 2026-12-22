import { createFileRoute } from '@tanstack/react-router';
import { Button } from '@tuuject/koi-react/button';
import { SuccessIcon } from '@tuuject/koi-react/icons';
import { Input } from '@tuuject/koi-react/input';
import { MapEditor, type MapEntry } from '@tuuject/koi-react/map-editor';
import { PageHeader } from '@tuuject/koi-react/page-header';
import { SetEditor } from '@tuuject/koi-react/set-editor';
import { css, cx } from '@tuuject/koi-react/styled-system/css';
import { useToast } from '@tuuject/koi-react/toast';
import { sizes } from '@tuuject/koi-tokens/dimensions';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ActionBar } from '../components/sectioned-page/ActionBar';
import { PageSection } from '../components/sectioned-page/PageSection';
import { SectionedPage } from '../components/sectioned-page/SectionedPage';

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

const statusLine = css({ display: 'flex', alignItems: 'center', gap: '2', paddingInline: '4', textStyle: 'body' });

function IntegrationSettingsPage() {
  const { t } = useTranslation();
  const toast = useToast();
  const [headers, setHeaders] = useState(INITIAL_HEADERS);
  const [origins, setOrigins] = useState(INITIAL_ORIGINS);
  const [saving, setSaving] = useState(false);
  // The editors own their rows' validation; this only knows whether anything differs from the last save.
  const [dirty, setDirty] = useState(false);
  const [saved, setSaved] = useState(false);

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

  const editHeaders = (next: MapEntry<string, string>[]) => {
    setHeaders(next);
    setDirty(true);
    setSaved(false);
  };
  const editOrigins = (next: string[]) => {
    setOrigins(next);
    setDirty(true);
    setSaved(false);
  };

  const save = async () => {
    if (!headersReady || !originsReady) {
      // The rows are already marked; the toast says what to do about them.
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
    setDirty(false);
    setSaved(true);
  };

  const reset = () => {
    setHeaders(INITIAL_HEADERS);
    setOrigins(INITIAL_ORIGINS);
    setDirty(false);
    setSaved(false);
  };

  return (
    <div className={css({ maxWidth: '960px', marginInline: 'auto' })}>
      <PageHeader title={t('titles.integrationSettings')} description={t('integrationSettings.description')} />
      <SectionedPage
        actionBar={
          <ActionBar>
            {/* Always mounted, so screen readers announce the outcome when it appears. */}
            <span role="status" className={css({ minWidth: '0' })}>
              {saved ? (
                <span className={cx(statusLine, css({ color: 'text-muted' }))}>
                  <SuccessIcon size={sizes['icon-sm']} className={css({ flex: 'none', color: 'text-brand' })} />
                  {t('integrationSettings.saved')}
                </span>
              ) : null}
            </span>
            <div className={css({ display: 'flex', gap: '2', marginInlineStart: 'auto' })}>
              <Button variant="ghost" color="secondary" disabled={!dirty || saving} onClick={reset}>
                {t('integrationSettings.reset')}
              </Button>
              <Button loading={saving} disabled={!dirty} onClick={save}>
                {t('integrationSettings.save')}
              </Button>
            </div>
          </ActionBar>
        }
      >
        <PageSection
          id="headers"
          title={t('integrationSettings.headers.title')}
          description={t('integrationSettings.headers.description')}
        >
          <MapEditor
            value={headers}
            onChange={editHeaders}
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
        </PageSection>
        <PageSection
          id="origins"
          title={t('integrationSettings.origins.title')}
          description={t('integrationSettings.origins.description')}
        >
          <SetEditor
            value={origins}
            onChange={editOrigins}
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
        </PageSection>
      </SectionedPage>
    </div>
  );
}
