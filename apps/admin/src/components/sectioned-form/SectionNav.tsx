import { SelectItem, SelectPanel } from '@tuuject/koi-react/select-panel';
import { css } from '@tuuject/koi-react/styled-system/css';
import { useSyncExternalStore } from 'react';
import { useTranslation } from 'react-i18next';
import { focusRing, HEADER_HEIGHT, HEADER_OFFSET, SAFE_BOTTOM } from '../app-shell/shared';
import { STICKY_Z_INDEX, WIDE_TOP } from './context';
import { ChangedDot, InvalidMark } from './markers';
import type { FormOutline, SectionEntry } from './outline';

interface SectionNavProps {
  outline: FormOutline;
  sections: SectionEntry[];
  dirtySections: ReadonlySet<string | null>;
  invalidSections: ReadonlySet<string | null>;
}

function Marks({ id, dirtySections, invalidSections }: Omit<SectionNavProps, 'outline' | 'sections'> & { id: string }) {
  const { t } = useTranslation();
  return (
    <>
      {invalidSections.has(id) ? <InvalidMark label={t('sectionedForm.sectionNav.hasErrors')} /> : null}
      {dirtySections.has(id) ? <ChangedDot label={t('sectionedForm.sectionNav.hasChanges')} /> : null}
    </>
  );
}

/** Wide layout: the sticky list of sections beside the form. */
export function SectionNav({ outline, sections, ...marks }: SectionNavProps) {
  const { t } = useTranslation();
  const active = useSyncExternalStore(outline.subscribe, outline.getActiveId);

  return (
    <nav
      aria-label={t('sectionedForm.sectionNav.label')}
      className={css({
        display: 'none',
        '@container (min-width: 720px)': {
          display: 'block',
          position: 'sticky',
          top: WIDE_TOP,
          alignSelf: 'start',
          // Long section lists scroll on their own rather than run under the bottom of the screen.
          maxHeight: `calc(100dvh - ${WIDE_TOP} - max(24px, ${SAFE_BOTTOM}))`,
          overflowY: 'auto',
        },
      })}
    >
      <ul className={css({ display: 'flex', flexDirection: 'column', gap: '1' })}>
        {sections.map((section) => (
          <li key={section.id}>
            <button
              type="button"
              aria-current={section.id === active ? 'location' : undefined}
              className={css({
                // The template's sidebar items (NavMenu's vertical rules), plus room for the marks at the inline end.
                display: 'flex',
                alignItems: 'center',
                gap: '2',
                width: '100%',
                minHeight: 'control-md',
                paddingInline: '3',
                borderRadius: 'xl',
                color: 'nav-item-text',
                textStyle: 'body',
                textAlign: 'start',
                cursor: 'pointer',
                transitionProperty: 'background-color, color',
                transitionDuration: 'fast',
                _hover: { bg: 'nav-item-hover' },
                _focusVisible: focusRing,
                '&[aria-current=location]': { bg: 'nav-item-active', color: 'text', fontWeight: 'bold' },
              })}
              onClick={() => outline.goToSection(section.id, { focus: true })}
            >
              <span className={css({ flex: '1', minWidth: '0' })}>{section.title}</span>
              <Marks id={section.id} {...marks} />
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/** Stacked layout: a sticky dropdown above the form that names the current section and jumps to any other. */
export function SectionMenu({ outline, sections, ...marks }: SectionNavProps) {
  const { t } = useTranslation();
  const active = useSyncExternalStore(outline.subscribe, outline.getActiveId);
  const items = sections.map((s) => ({ value: s.id, label: s.title }));

  return (
    <div
      className={css({
        position: 'sticky',
        top: `var(${HEADER_OFFSET}, ${HEADER_HEIGHT})`,
        zIndex: STICKY_Z_INDEX,
        paddingBlock: '2',
        // Sections scroll under it.
        bg: 'page-bg',
        '@container (min-width: 720px)': { display: 'none' },
      })}
    >
      <SelectPanel
        aria-label={t('sectionedForm.sectionNav.jumpTo')}
        items={items}
        value={active}
        onChange={(id) => {
          if (id) {
            outline.goToSection(id);
          }
        }}
        renderValue={(item) => (
          <span className={css({ display: 'flex', alignItems: 'center', gap: '2' })}>
            {item.label}
            <Marks id={item.value} {...marks} />
          </span>
        )}
      >
        {(entries) =>
          entries.map((item) => (
            <SelectItem key={item.value} value={item.value} label={item.label}>
              <span className={css({ display: 'flex', alignItems: 'center', gap: '2' })}>
                {item.label}
                <Marks id={item.value} {...marks} />
              </span>
            </SelectItem>
          ))
        }
      </SelectPanel>
    </div>
  );
}
