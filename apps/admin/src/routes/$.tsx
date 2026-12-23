import { createFileRoute } from '@tanstack/react-router';
import { NotFound } from '../components/status/NotFound';

export const Route = createFileRoute('/$')({
  staticData: { titleKey: 'notFound' },
  component: NotFound,
});
