import { IconButton } from '@tuuject/koi-react/button';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../../hooks/use-theme';
import { MoonIcon, SunIcon } from '../icons';

/** Light / dark toggle in the topbar; the state itself lives in theme-init.js (<html data-theme>). */
export function ThemeToggle() {
  const { t } = useTranslation();
  const { theme, toggle } = useTheme();
  return (
    <IconButton
      size="sm"
      icon={theme === 'dark' ? <SunIcon /> : <MoonIcon />}
      label={theme === 'dark' ? t('shell.toLightTheme') : t('shell.toDarkTheme')}
      onClick={toggle}
    />
  );
}
