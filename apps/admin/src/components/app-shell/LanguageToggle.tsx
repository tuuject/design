import { IconButton } from '@tuuject/koi-react/button';
import { CheckIcon } from '@tuuject/koi-react/icons';
import { Menu } from '@tuuject/koi-react/menu';
import { useTranslation } from 'react-i18next';
import { type AppLanguage, currentLanguage, LANGUAGE_LABELS, LANGUAGES, setLanguage } from '../../lib/i18n';
import { LanguageIcon } from '../icons';

/**
 * Language picker in the topbar and on the login page: Koi's Menu with every language in its own name, the current
 * one checked. `setLanguage` stores the choice and switches without a reload; `lib/i18n.ts` keeps `<html lang dir>`
 * in step.
 */
export function LanguageToggle() {
  const { t, i18n } = useTranslation();
  const current = currentLanguage(i18n.language);

  return (
    <Menu
      placement="bottom-end"
      trigger={
        <IconButton
          size="sm"
          icon={<LanguageIcon />}
          label={t('shell.switchLanguage')}
          title={LANGUAGE_LABELS[current]}
        />
      }
      items={LANGUAGES.map((language) => ({
        value: language,
        // Each name is in its own language, whatever the page's: `lang` for fonts and screen readers, `dir="auto"`
        // so العربية keeps its own direction inside a left-to-right menu and vice versa.
        label: (
          <span lang={language} dir="auto">
            {LANGUAGE_LABELS[language]}
          </span>
        ),
        textValue: LANGUAGE_LABELS[language],
        current: language === current,
        ...(language === current ? { endContent: <CheckIcon size={14} /> } : {}),
      }))}
      onSelect={(value) => {
        if (value !== current) {
          setLanguage(value as AppLanguage);
        }
      }}
    />
  );
}
