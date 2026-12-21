import type { Catalog } from '../catalog';
import type { support as source } from '../zh-CN/support';

export const support: Catalog<typeof source> = {
  customerName: 'Lena Hoffmann',
  agentName: 'Jonas vom Kundenservice',
  order: 'Bestellung <tech>{{id}}</tech>',
  messages: {
    reportDelay:
      'Hallo, das Koi-Kissen, das ich letzte Woche gekauft habe (Bestellung SO-2410092), wird als versendet angezeigt, aber in der Sendungsverfolgung tut sich seit drei Tagen nichts.',
    apologize:
      'Guten Tag! Entschuldigen Sie bitte die Unannehmlichkeiten. Ich sehe mir die Sendungsverfolgung sofort für Sie an.',
    explainDelay:
      'Ich habe es gefunden: Das Paket ist am 21. Oktober im Paketzentrum Hannover angekommen, wurde dort aber nicht eingescannt und liegt noch im Lager. Wir veranlassen heute den bevorzugten Versand, die Zustellung erfolgt voraussichtlich morgen.',
    askFallback: 'Okay, und was ist, wenn es morgen immer noch nicht da ist?',
    offerReplacement:
      'Falls sich bis morgen Nachmittag nichts tut, melden Sie sich einfach noch einmal bei mir. Dann schicken wir Ihnen direkt einen Ersatzartikel, die Versandkosten übernehmen wir.',
    thanks: 'Alles klar, vielen Dank für Ihre Mühe.',
  },
};
