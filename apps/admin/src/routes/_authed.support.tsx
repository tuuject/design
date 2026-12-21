import { createFileRoute } from '@tanstack/react-router';
import { Avatar } from '@tuuject/koi-react/avatar';
import { Card } from '@tuuject/koi-react/card';
import { ChatBubble } from '@tuuject/koi-react/chat-bubble';
import { PageHeader } from '@tuuject/koi-react/page-header';
import { css } from '@tuuject/koi-react/styled-system/css';
import { Trans, useTranslation } from 'react-i18next';
import { TechText } from '../components/TechText';
import type { TranslationCatalog } from '../locales/resources';

export const Route = createFileRoute('/_authed/support')({
  staticData: { titleKey: 'support' },
  component: SupportPage,
});

type MessageKey = keyof TranslationCatalog['support']['messages'];

interface SupportMessage {
  from: 'customer' | 'agent';
  at: string;
  /** `support.messages.<text>`: the conversation is written per language. */
  text: MessageKey;
}

const ORDER_ID = 'SO-2410092';

// Static sample conversation: two humans going back and forth about a stuck shipment.
const MESSAGES: SupportMessage[] = [
  { from: 'customer', at: '14:02', text: 'reportDelay' },
  { from: 'agent', at: '14:05', text: 'apologize' },
  { from: 'agent', at: '14:08', text: 'explainDelay' },
  { from: 'customer', at: '14:10', text: 'askFallback' },
  { from: 'agent', at: '14:11', text: 'offerReplacement' },
  { from: 'customer', at: '14:12', text: 'thanks' },
];

function MessageRow({ message }: { message: SupportMessage }) {
  const { t } = useTranslation();
  const received = message.from === 'customer';
  const customerName = t('support.customerName');
  const name = received ? customerName : t('support.agentName');
  return (
    // Customer rows start at the inline start (avatar + received bubble); the agent sits at the inline end.
    <div
      className={css({
        display: 'flex',
        gap: '2',
        alignItems: 'flex-start',
        justifyContent: received ? 'flex-start' : 'flex-end',
      })}
    >
      {received ? <Avatar name={customerName} /> : null}
      <div
        className={css({
          display: 'flex',
          flexDirection: 'column',
          gap: '1',
          minWidth: '0',
          alignItems: received ? 'flex-start' : 'flex-end',
        })}
      >
        <div className={css({ display: 'flex', gap: '3', textStyle: 'small', color: 'text-muted' })}>
          <span dir="auto">{name}</span>
          <TechText>{message.at}</TechText>
        </div>
        {/* A message reads in its own direction, whatever the page's. */}
        <ChatBubble side={received ? 'received' : 'sent'} dir="auto">
          {t(`support.messages.${message.text}`)}
        </ChatBubble>
      </div>
    </div>
  );
}

function SupportPage() {
  const { t } = useTranslation();
  return (
    <div className={css({ maxWidth: '768px', marginInline: 'auto' })}>
      <PageHeader title={t('titles.support')} />
      <Card
        title={<span dir="auto">{t('support.customerName')}</span>}
        description={
          <span className={css({ display: 'inline-flex', gap: '3' })}>
            <span>
              <Trans i18nKey="support.order" values={{ id: ORDER_ID }} components={{ tech: <TechText /> }} />
            </span>
            <span>{t('orders.status.shipped')}</span>
          </span>
        }
      >
        <div className={css({ display: 'flex', flexDirection: 'column', gap: '4' })}>
          {MESSAGES.map((message) => (
            <MessageRow key={message.at} message={message} />
          ))}
        </div>
      </Card>
    </div>
  );
}
