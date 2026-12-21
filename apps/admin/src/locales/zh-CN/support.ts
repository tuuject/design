/**
 * The support page's showcase conversation: two people going back and forth about a stuck shipment. Each language
 * writes it with names and places that sound natural there; the order number stays as it is. Its heading is
 * `titles.support`, the shipment's status `orders.status.shipped`.
 */
export const support = {
  customerName: '林晚照',
  agentName: '客服小周',
  // `<tech>` wraps the order number in a TechText.
  order: '订单 <tech>{{id}}</tech>',
  messages: {
    reportDelay: '你好，我上周买的锦鲤抱枕（订单 SO-2410092）显示已发货，但物流三天没动了。',
    apologize: '您好！很抱歉给您带来不便，我马上帮您查一下这条物流记录。',
    explainDelay: '查到了：包裹在 10 月 21 日到杭州转运中心后漏扫，件还在仓里，今天就安排优先出库，预计明天送达。',
    askFallback: '好的，那如果明天还没到呢？',
    offerReplacement: '明天下午还没更新的话您再找我，我们直接给您补发一件，运费我们承担。',
    thanks: '行，麻烦你们了。',
  },
};
