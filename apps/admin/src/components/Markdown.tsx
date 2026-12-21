import { Prose } from '@tuuject/koi-react/prose';
import ReactMarkdown from 'react-markdown';

/**
 * Renders a reply's markdown flat on the page: no bubble, just Koi's long-form type (Prose at the 14px UI base).
 * `dir="auto"` lets a reply of unknown language take its direction from its first words; code stays left to right
 * either way (Prose).
 */
export function Markdown({ children, dir }: { children: string; dir?: 'ltr' | 'rtl' | 'auto' }) {
  return (
    <Prose size="sm" dir={dir}>
      <ReactMarkdown>{children}</ReactMarkdown>
    </Prose>
  );
}
