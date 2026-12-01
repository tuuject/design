import { IconButton } from '@tuuject/koi-react/button';
import { css } from '@tuuject/koi-react/styled-system/css';
import { useUiStore } from '../../stores/ui';
import { MenuIcon, PanelLeftIcon, RowsIcon } from '../icons';
import { Brand } from './Brand';
import { Breadcrumbs } from './Breadcrumbs';
import { PageSearch } from './PageSearch';
import {
  COLUMN_OFFSET,
  CONTENT_MAX_WIDTH,
  HEADER_ROW_HEIGHT,
  TOP_ROW_CLEAR_LEFT,
  TOP_ROW_CLEAR_RIGHT,
  withTitlebar,
} from './shared';
import { ThemeToggle } from './ThemeToggle';
import { UserMenu } from './UserMenu';

export function Topbar() {
  const sidebarCollapsed = useUiStore((st) => st.sidebarCollapsed);
  const navLayout = useUiStore((st) => st.navLayout);
  const toggleSidebar = useUiStore((st) => st.toggleSidebar);
  const setNavLayout = useUiStore((st) => st.setNavLayout);
  const setMobileNavOpen = useUiStore((st) => st.setMobileNavOpen);
  const horizontal = navLayout === 'horizontal';

  return (
    // The shell's sticky block paints the surface behind both rows.
    <header className={css({ display: 'flex' })}>
      <div
        data-narrow={horizontal || undefined}
        className={css({
          display: 'flex',
          alignItems: 'center',
          gap: '2',
          width: '100%',
          height: HEADER_ROW_HEIGHT,
          // The window's top strip: clear of cutouts and of window controls drawn over the page.
          paddingInlineStart: `max(token(spacing.4), ${TOP_ROW_CLEAR_LEFT})`,
          paddingInlineEnd: `max(token(spacing.4), ${TOP_ROW_CLEAR_RIGHT})`,
          // From md the sidebar holds the window's left edge, unless a desktop shell runs the header across it
          // (AppShell): then this row starts at the window edge again and clears the controls there.
          md: { paddingInlineStart: `max(token(spacing.4), ${withTitlebar(TOP_ROW_CLEAR_LEFT)})` },
          // Same centered column as the nav row and the page content below it: same cap, same 24px inner
          // padding at md, so the brand and the page's left edge line up. Only when the window is too narrow
          // for the controls to fit beside the column does this row's padding grow past 24px.
          '&[data-narrow=true]': {
            maxWidth: CONTENT_MAX_WIDTH,
            marginInline: 'auto',
            md: {
              paddingInlineStart: `max(token(spacing.6), calc(${TOP_ROW_CLEAR_LEFT} - ${COLUMN_OFFSET}))`,
              paddingInlineEnd: `max(token(spacing.6), calc(${TOP_ROW_CLEAR_RIGHT} - ${COLUMN_OFFSET}))`,
            },
          },
        })}
      >
        <IconButton
          icon={<MenuIcon />}
          label="打开导航"
          size="sm"
          className={css({ display: 'flex', md: { display: 'none' } })}
          onClick={() => setMobileNavOpen(true)}
        />
        {horizontal ? (
          <>
            {/* The sidebar carries the brand in the other layout; here it joins the first header row. */}
            <div className={css({ display: 'none', md: { display: 'flex' } })}>
              <Brand compact />
            </div>
            <span
              aria-hidden="true"
              className={css({
                display: 'none',
                md: { display: 'block' },
                flexShrink: '0',
                width: '1px',
                height: '1rem',
                // The row's 8px gap reads tight between the wordmark and the crumb trail: 8px more on each
                // side of the divider makes both gaps 16px.
                marginInline: '2',
                bg: 'divider',
              })}
            />
          </>
        ) : (
          <IconButton
            icon={<PanelLeftIcon />}
            label={sidebarCollapsed ? '展开侧边栏' : '收起侧边栏'}
            size="sm"
            aria-expanded={!sidebarCollapsed}
            className={css({ display: 'none', md: { display: 'flex' } })}
            onClick={toggleSidebar}
          />
        )}
        <Breadcrumbs />
        <div className={css({ flex: '1' })} />
        <PageSearch />
        <ThemeToggle />
        <IconButton
          icon={horizontal ? <PanelLeftIcon /> : <RowsIcon />}
          label={horizontal ? '切换到侧边导航' : '切换到水平导航'}
          size="sm"
          className={css({ display: 'none', md: { display: 'flex' } })}
          onClick={() => setNavLayout(horizontal ? 'sidebar' : 'horizontal')}
        />
        <UserMenu />
      </div>
    </header>
  );
}
