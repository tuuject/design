import { SuccessIcon } from '@tuuject/koi-react/icons';
import { css } from '@tuuject/koi-react/styled-system/css';
import { sizes } from '@tuuject/koi-tokens/dimensions';
import { useTranslation } from 'react-i18next';
import type { OAuthScopeId } from '../../mock/api';

/**
 * One granted scope: a tick, its label and its description. The consent screen lists the basic scopes with it and the
 * success screen lists everything that was granted, so both read the same.
 */
export function ScopeRow({ id }: { id: OAuthScopeId }) {
  const { t } = useTranslation();
  return (
    <div className={css({ display: 'flex', alignItems: 'flex-start', gap: '3' })}>
      <SuccessIcon size={sizes.icon} className={css({ flex: 'none', marginBlockStart: '1', color: 'text-brand' })} />
      <div className={css({ display: 'flex', flexDirection: 'column', gap: '1', minWidth: '0' })}>
        <span className={css({ textStyle: 'body', color: 'text' })}>{t(`status.scopes.${id}.label`)}</span>
        <span className={css({ textStyle: 'small', color: 'text-muted' })}>{t(`status.scopes.${id}.description`)}</span>
      </div>
    </div>
  );
}
