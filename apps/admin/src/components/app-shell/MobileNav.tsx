import { useRouterState } from '@tanstack/react-router';
import { Drawer } from '@tuuject/koi-react/drawer';
import { css } from '@tuuject/koi-react/styled-system/css';
import { useTranslation } from 'react-i18next';
import { useUiStore } from '../../stores/ui';
import { SidebarContent } from './SidebarContent';
import {
  SAFE_BOTTOM,
  SAFE_START,
  SAFE_TOP,
  SIDEBAR_OUTER_WIDTH,
  SIDEBAR_TITLEBAR_STRIP,
  TITLEBAR_HEIGHT,
} from './shared';

/**
 * The navigation below md, as a drawer from the start edge (the right one in Arabic): the same brand and list
 * as the desktop sidebar.
 * Koi's Drawer brings the backdrop, focus trap, Esc, scroll lock and focus return; route changes close it
 * (index.tsx subscribes to the router, so back and forward count too).
 */
export function MobileNav() {
  const open = useUiStore((st) => st.mobileNavOpen);
  const setMobileNavOpen = useUiStore((st) => st.setMobileNavOpen);
  const pathname = useRouterState({ select: (st) => st.location.pathname });
  const { t } = useTranslation();

  return (
    <Drawer
      open={open}
      onOpenChange={setMobileNavOpen}
      side="start"
      title={t('koi.navMenu')}
      // The content starts with the brand and the nav list, which already say what this is.
      hideTitle
      // The drawer keeps the sidebar's 248px, so the list lands on the same start edge as on desktop. Both the
      // popup and its body hand their padding to NavMenu, which insets the brand and the rows itself; the popup
      // only adds the safe-area insets, the same way the desktop Sidebar does.
      className={css({
        width: SIDEBAR_OUTER_WIDTH,
        paddingBlockStart: `max(${SAFE_TOP}, ${SIDEBAR_TITLEBAR_STRIP})`,
        paddingInlineStart: SAFE_START,
        paddingInlineEnd: '0',
        paddingBlockEnd: SAFE_BOTTOM,
      })}
      classNames={{
        body: css({ padding: '0', overflow: 'hidden' }),
        // Absolutely placed, so the popup's padding doesn't move it: keep it below an iOS status bar.
        close: css({ top: `calc(token(spacing.3) + ${SAFE_TOP})` }),
      }}
    >
      <SidebarContent pathname={pathname} onNavigate={() => setMobileNavOpen(false)} />
      {/* The drawer covers the header, so its share of the title-bar strip moves the window instead. With
          controls on the drawer's edge (macOS) it is the empty strip above the brand; with controls on the other
          edge (Windows) the drawer starts at the top and the strip lies over the brand row, which holds no controls. Electron applies
          app regions in document order, the later one winning, and everything in the portal inherits no-drag
          (index.css): the strip has to come after the nav, whose box covers it, and before the drawer's close
          button, which must stay clickable. */}
      <div
        aria-hidden="true"
        data-app-region="drag"
        className={css({ position: 'absolute', top: 0, insetInline: 0, height: TITLEBAR_HEIGHT })}
      />
    </Drawer>
  );
}
