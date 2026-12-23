import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { Button } from '@tuuject/koi-react/button';
import { Card } from '@tuuject/koi-react/card';
import { SuccessIcon } from '@tuuject/koi-react/icons';
import { css } from '@tuuject/koi-react/styled-system/css';
import { useTranslation } from 'react-i18next';
import { ScopeRow } from '../components/status/ScopeRow';
import { grantedOAuthScopes, OAUTH_APP } from '../mock/api';

export const Route = createFileRoute('/_authed/oauth-success')({
  staticData: { titleKey: 'oauthSuccess' },
  component: OAuthSuccessPage,
});

/**
 * What the consent screen leads to: the account's granted scopes, read back from the grant the consent page
 * recorded. A direct visit shows the demo's starting grant, the basic scopes only.
 */
function OAuthSuccessPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const granted = grantedOAuthScopes();

  return (
    <div
      className={css({
        minHeight: '60vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '6',
        textAlign: 'center',
      })}
    >
      <SuccessIcon size={64} className={css({ flex: 'none', color: 'text-brand' })} />
      <div className={css({ display: 'flex', flexDirection: 'column', gap: '2' })}>
        <h1 className={css({ margin: '0', textStyle: 'heading-1', fontWeight: 'bold', color: 'text' })}>
          {t('titles.oauthSuccess')}
        </h1>
        <p className={css({ margin: '0', textStyle: 'body', color: 'text-muted' })}>
          {t('status.oauthSuccess.message', { app: OAUTH_APP.name })}
        </p>
      </div>
      <Card
        title={t('status.oauthSuccess.grantedTitle')}
        className={css({ width: 'min(420px, 100%)', boxSizing: 'border-box', textAlign: 'start' })}
      >
        <div className={css({ display: 'flex', flexDirection: 'column', gap: '4' })}>
          {granted.map((id) => (
            <ScopeRow key={id} id={id} />
          ))}
        </div>
      </Card>
      <Button onClick={() => navigate({ to: '/dashboard' })}>{t('status.oauthSuccess.done')}</Button>
    </div>
  );
}
