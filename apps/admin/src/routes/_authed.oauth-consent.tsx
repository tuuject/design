import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { Alert } from '@tuuject/koi-react/alert';
import { Avatar } from '@tuuject/koi-react/avatar';
import { Badge } from '@tuuject/koi-react/badge';
import { Button } from '@tuuject/koi-react/button';
import { Checkbox } from '@tuuject/koi-react/checkbox';
import { PageHeader } from '@tuuject/koi-react/page-header';
import { css } from '@tuuject/koi-react/styled-system/css';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ActionBar } from '../components/sectioned-page/ActionBar';
import { PageSection } from '../components/sectioned-page/PageSection';
import { SectionedPage } from '../components/sectioned-page/SectionedPage';
import { ScopeRow } from '../components/status/ScopeRow';
import { TechText } from '../components/TechText';
import { grantedOAuthScopes, grantOAuthScopes, OAUTH_APP, OAUTH_SCOPES, type OAuthScopeId } from '../mock/api';

export const Route = createFileRoute('/_authed/oauth-consent')({
  staticData: { titleKey: 'oauthConsent' },
  component: OAuthConsentPage,
});

const REQUIRED = OAUTH_SCOPES.filter((scope) => scope.required);
const OPTIONAL = OAUTH_SCOPES.filter((scope) => !scope.required);
const isOptional = (id: OAuthScopeId) => OPTIONAL.some((scope) => scope.id === id);

/**
 * The consent screen a third-party app shows before it can read an account: the basic scopes it always gets, and
 * the extra ones the user may add. Approving records the grant (mock memory, `mock/api.ts`) and moves on to the
 * confirmation page.
 */
function OAuthConsentPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  // The extras this account already granted, so coming back to the screen shows what was chosen. A fresh demo has
  // only the basic scopes.
  const [extra, setExtra] = useState<OAuthScopeId[]>(() => grantedOAuthScopes().filter(isOptional));

  const toggle = (id: OAuthScopeId, checked: boolean) =>
    setExtra((current) => (checked ? [...current, id] : current.filter((granted) => granted !== id)));

  const approve = () => {
    grantOAuthScopes([...REQUIRED.map((scope) => scope.id), ...extra]);
    navigate({ to: '/oauth-success' });
  };

  return (
    <div className={css({ maxWidth: '960px', marginInline: 'auto' })}>
      <PageHeader title={t('titles.oauthConsent')} description={t('status.oauthConsent.description')} />
      <SectionedPage
        actionBar={
          <ActionBar>
            <div className={css({ display: 'flex', gap: '2', marginInlineStart: 'auto' })}>
              <Button
                variant="ghost"
                color="secondary"
                data-bar-action="cancel"
                onClick={() => navigate({ to: '/dashboard' })}
              >
                {t('status.oauthConsent.cancel')}
              </Button>
              <Button data-bar-action="approve" onClick={approve}>
                {t('status.oauthConsent.approve')}
              </Button>
            </div>
          </ActionBar>
        }
      >
        <PageSection id="app" title={t('status.oauthConsent.appTitle')}>
          <div className={css({ display: 'flex', alignItems: 'center', gap: '3' })}>
            <Avatar name={OAUTH_APP.name} size="lg" shape="square" />
            <div
              className={css({
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'flex-start',
                gap: '1',
                minWidth: '0',
              })}
            >
              {/* The app's own name: whatever script it was registered in, never translated. */}
              <span dir="auto" className={css({ textStyle: 'heading-3', fontWeight: 'bold', color: 'text' })}>
                {OAUTH_APP.name}
              </span>
              <Badge tone="primary">{t('status.oauthConsent.thirdParty')}</Badge>
            </div>
          </div>
          <Alert tone="info" title={t('status.oauthConsent.request', { app: OAUTH_APP.name })}>
            {t('status.oauthConsent.requestBody')}
          </Alert>
          <div
            className={css({
              display: 'grid',
              gridTemplateColumns: 'auto minmax(0, 1fr)',
              gap: '2',
              alignItems: 'baseline',
            })}
          >
            <span className={css({ textStyle: 'small', color: 'text-muted' })}>
              {t('status.oauthConsent.developer')}
            </span>
            <span dir="auto" className={css({ textStyle: 'body', color: 'text' })}>
              {OAUTH_APP.developer}
            </span>
            <span className={css({ textStyle: 'small', color: 'text-muted' })}>{t('status.oauthConsent.website')}</span>
            {/* A URL is a technical string: left to right even on a right-to-left page. */}
            <TechText className={css({ textStyle: 'body', color: 'text' })}>{OAUTH_APP.website}</TechText>
          </div>
        </PageSection>

        <PageSection
          id="basic"
          title={t('status.oauthConsent.basicTitle')}
          description={t('status.oauthConsent.basicDescription')}
        >
          {REQUIRED.map((scope) => (
            <ScopeRow key={scope.id} id={scope.id} />
          ))}
        </PageSection>

        <PageSection
          id="extra"
          title={t('status.oauthConsent.extraTitle')}
          description={t('status.oauthConsent.extraDescription')}
        >
          {OPTIONAL.map((scope) => (
            <Checkbox
              key={scope.id}
              label={t(`status.scopes.${scope.id}.label`)}
              description={t(`status.scopes.${scope.id}.description`)}
              checked={extra.includes(scope.id)}
              onCheckedChange={(checked) => toggle(scope.id, checked)}
            />
          ))}
        </PageSection>
      </SectionedPage>
    </div>
  );
}
