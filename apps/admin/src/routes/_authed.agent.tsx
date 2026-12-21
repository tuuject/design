import { createFileRoute } from '@tanstack/react-router';
import { ChatBubble } from '@tuuject/koi-react/chat-bubble';
import { PageHeader } from '@tuuject/koi-react/page-header';
import { css } from '@tuuject/koi-react/styled-system/css';
import { useTranslation } from 'react-i18next';
import { Markdown } from '../components/Markdown';
import { TechText } from '../components/TechText';
import type { TranslationCatalog } from '../locales/resources';

export const Route = createFileRoute('/_authed/agent')({
  staticData: { titleKey: 'agent' },
  component: AgentPage,
});

type TurnKey = keyof TranslationCatalog['agent']['turns'];

interface AgentTurn {
  from: 'user' | 'assistant';
  at: string;
  /** `agent.turns.<text>`: the conversation is written per language. */
  text: TurnKey;
}

// Static sample conversation. The user's turns are bubbles at the inline end; the assistant's replies are
// flat markdown on the page — no bubble, just prose.
const TURNS: AgentTurn[] = [
  { from: 'user', at: '14:03', text: 'filtersQuestion' },
  { from: 'assistant', at: '14:04', text: 'filtersAnswer' },
  { from: 'user', at: '14:06', text: 'csvQuestion' },
  { from: 'assistant', at: '14:07', text: 'csvAnswer' },
];

const s = {
  meta: css({ display: 'flex', gap: '3', textStyle: 'small', color: 'text-muted' }),
};

function Turn({ turn }: { turn: AgentTurn }) {
  const { t } = useTranslation();
  const text = t(`agent.turns.${turn.text}`);
  if (turn.from === 'user') {
    return (
      <div className={css({ display: 'flex', justifyContent: 'flex-end' })}>
        <div
          className={css({
            display: 'flex',
            flexDirection: 'column',
            gap: '1',
            alignItems: 'flex-end',
            minWidth: '0',
          })}
        >
          <span className={s.meta}>
            <TechText>{turn.at}</TechText>
          </span>
          {/* A message reads in its own direction, whatever the page's. */}
          <ChatBubble side="sent" dir="auto">
            {text}
          </ChatBubble>
        </div>
      </div>
    );
  }
  return (
    <div className={css({ display: 'flex', flexDirection: 'column', gap: '1', minWidth: '0' })}>
      <div className={s.meta}>
        <span dir="auto">{t('agent.assistantName')}</span>
        <TechText>{turn.at}</TechText>
      </div>
      <Markdown dir="auto">{text}</Markdown>
    </div>
  );
}

function AgentPage() {
  const { t } = useTranslation();
  return (
    <div className={css({ maxWidth: '768px', marginInline: 'auto' })}>
      <PageHeader title={t('titles.agent')} />
      <div className={css({ display: 'flex', flexDirection: 'column', gap: '5' })}>
        {TURNS.map((turn) => (
          <Turn key={turn.at} turn={turn} />
        ))}
      </div>
    </div>
  );
}
