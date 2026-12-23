import { createFileRoute } from '@tanstack/react-router';
import { NotFound } from '../components/status/NotFound';

/**
 * The navigation's 404 demo: the same state as the catch-all route, inside the shell, so it can be reached from the
 * 「状态提示」 menu instead of only by typing an unknown URL.
 */
export const Route = createFileRoute('/_authed/404')({
  staticData: { titleKey: 'notFound' },
  component: NotFound,
});
