/* Final Cut: Deal Room. All amounts are fictional integer ₹ crore. */
(function (root) {
  'use strict';
  const studios = Object.freeze({ lean: Object.freeze({ cash:12, payroll:8 }), reserve:Object.freeze({ cash:20, payroll:8 }) });
  const market = Object.freeze([26,14,40]);
  const terms = Object.freeze({ offer:10, launch:6, bridge:4, repay:7, share:.5, campaignReach:12, streamReach:7 });
  function settle(studio, deal, marketIndex) {
    if (!Object.hasOwn(studios,studio) || !['stream','theatrical','bridge'].includes(deal) || !Object.hasOwn(market,marketIndex)) throw new RangeError('Unknown scenario');
    const {cash,payroll}=studios[studio], gross=market[marketIndex], t=terms;
    const theatrical=deal!=='stream', bridge=deal==='bridge', ticketTake=theatrical ? gross*t.share : 0;
    const events=[
      {day:0, delta:theatrical ? -t.launch+(bridge?t.bridge:0) : t.offer, kind:deal},
      {day:7, delta:-payroll,kind:'payroll'},
      {day:30, delta:ticketTake-(bridge?t.repay:0),kind:bridge?'settleBridge':theatrical?'settle':'noPayment'},
    ];
    let balance=cash;
    const ledger=events.map(e=>({...e,balance:balance+=e.delta}));
    const paidOnTime=ledger[1].balance>=0;
    const keepsRights=theatrical;
    const net=theatrical ? ticketTake-t.launch-(bridge?t.repay-t.bridge:0) : t.offer;
    return {deal,cash,start:cash,ledger,gross:theatrical?gross:null,ticketTake,net,keepsRights,paidOnTime,filmInflow:theatrical?ticketTake:t.offer,bridgeCost:bridge?t.repay-t.bridge:0,reach:theatrical?t.campaignReach:t.streamReach,final:balance};
  }
  const api=Object.freeze({studios,terms,market,settle});
  if(typeof module==='object' && module.exports) module.exports=api;
  else root.DealRoomRules=api;
})(globalThis);
