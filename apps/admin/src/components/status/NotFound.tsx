import { Button } from '@tuuject/koi-react/button';
import { css } from '@tuuject/koi-react/styled-system/css';
import { useTranslation } from 'react-i18next';

/**
 * The 404 state, shared by the catch-all route (`routes/$.tsx`, outside the shell) and the navigation's demo page
 * (`routes/_authed.404.tsx`, inside it), so the two can't drift.
 */
export function NotFound() {
  const { t } = useTranslation();
  return (
    <div
      className={css({
        minHeight: '60vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '4',
        textAlign: 'center',
      })}
    >
      <p className={css({ margin: '0', textStyle: 'display', fontWeight: 'bold', color: 'text-brand' })}>404</p>
      <p className={css({ margin: '0', textStyle: 'body', color: 'text-muted' })}>{t('notFound.message')}</p>
      <Button
        onClick={() => {
          window.location.assign('/');
        }}
      >
        {t('notFound.backHome')}
      </Button>
    </div>
  );
}
