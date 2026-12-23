import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { Avatar } from '@tuuject/koi-react/avatar';
import { Badge } from '@tuuject/koi-react/badge';
import { Button } from '@tuuject/koi-react/button';
import { Card } from '@tuuject/koi-react/card';
import { Checkbox } from '@tuuject/koi-react/checkbox';
import { Divider } from '@tuuject/koi-react/divider';
import { css } from '@tuuject/koi-react/styled-system/css';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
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

const cardBody = css({ display: 'flex', flexDirection: 'column', gap: '6' });
const section = css({ display: 'flex', flexDirection: 'column', gap: '4' });
const sectionHead = css({ display: 'flex', flexDirection: 'column', gap: '2' });
const sectionTitle = css({ margin: '0', textStyle: 'heading-3', color: 'text' });
const _sectionDescription = css({ margin: '0', textStyle: 'small', color: 'text-muted' });

/**
 * The consent screen a third-party app shows before it can read an account: one centered box with the requesting
 * app, the basic scopes it always gets, and the extra ones the user may add. Approving records the grant (mock
 * memory, `mock/api.ts`) and moves on to the confirmation page.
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
    <div
      className={css({
        minHeight: '60vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        paddingBlock: '6',
      })}
    >
      <Card className={css({ width: 'min(460px, 100%)', boxSizing: 'border-box' })} classNames={{ body: cardBody }}>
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

        <div className={css({ display: 'flex', flexDirection: 'column' })}>
          <div className={css({ display: 'flex', flexDirection: 'column', gap: '4' })}>
            <div className={css({ display: 'flex', flexDirection: 'column', gap: '3' })}>
              <h1 className={css({ margin: '0', textStyle: 'heading-2', color: 'text' })}>
                {t('status.oauthConsent.request', { app: OAUTH_APP.name })}
              </h1>
              <p className={css({ margin: '0', textStyle: 'body', color: 'text-muted' })}>
                {t('status.oauthConsent.requestBody')}
              </p>
            </div>

            <dl
              className={css({
                display: 'grid',
                gridTemplateColumns: 'auto minmax(0, 1fr)',
                rowGap: '2',
                columnGap: '4',
                alignItems: 'baseline',
              })}
            >
              <dt className={css({ textStyle: 'small', color: 'text-muted' })}>{t('status.oauthConsent.developer')}</dt>
              <dd dir="auto" className={css({ textStyle: 'body', color: 'text' })}>
                {OAUTH_APP.developer}
              </dd>
              <dt className={css({ textStyle: 'small', color: 'text-muted' })}>{t('status.oauthConsent.website')}</dt>
              {/* A URL is a technical string: left to right even on a right-to-left page. */}
              <dd>
                <TechText className={css({ textStyle: 'body', color: 'text' })}>{OAUTH_APP.website}</TechText>
              </dd>
            </dl>
          </div>

          <Divider />

          <div className={section}>
            <div className={sectionHead}>
              <h2 className={sectionTitle}>{t('status.oauthConsent.basicTitle')}</h2>
            </div>
            <div className={css({ display: 'flex', flexDirection: 'column', gap: '4' })}>
              {REQUIRED.map((scope) => (
                <ScopeRow key={scope.id} id={scope.id} />
              ))}
            </div>
          </div>

          <Divider />

          <div className={section}>
            <div className={sectionHead}>
              <h2 className={sectionTitle}>{t('status.oauthConsent.extraTitle')}</h2>
            </div>
            <div className={css({ display: 'flex', flexDirection: 'column', gap: '4' })}>
              {OPTIONAL.map((scope) => (
                <Checkbox
                  key={scope.id}
                  label={t(`status.scopes.${scope.id}.label`)}
                  description={t(`status.scopes.${scope.id}.description`)}
                  checked={extra.includes(scope.id)}
                  onCheckedChange={(checked) => toggle(scope.id, checked)}
                />
              ))}
            </div>
          </div>
        </div>

        <Button fullWidth data-action="approve" onClick={approve}>
          {t('status.oauthConsent.approve')}
        </Button>
      </Card>
    </div>
  );
}
