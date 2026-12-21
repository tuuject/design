import type { Catalog } from '../catalog';
import type { support as source } from '../zh-CN/support';

export const support: Catalog<typeof source> = {
  customerName: 'Emily Carter',
  agentName: 'Sam from Support',
  order: 'Order <tech>{{id}}</tech>',
  messages: {
    reportDelay:
      'Hi, the koi pillow I bought last week (order SO-2410092) shows as shipped, but the tracking hasn’t moved in three days.',
    apologize: 'Hello! I’m sorry for the trouble. Let me look up that shipment for you right away.',
    explainDelay:
      'Found it: the parcel reached our Memphis sorting hub on October 21 but missed a scan, so it’s still sitting in the warehouse. We’re giving it priority dispatch today, and it should arrive tomorrow.',
    askFallback: 'OK, and what if it still hasn’t arrived by tomorrow?',
    offerReplacement:
      'If there’s still no update by tomorrow afternoon, just message me again and we’ll send you a replacement right away, with shipping on us.',
    thanks: 'Sounds good, thanks for your help.',
  },
};
