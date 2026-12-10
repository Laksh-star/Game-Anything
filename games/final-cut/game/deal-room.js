(() => {
  'use strict';
  const room=document.querySelector('#room'), rules=window.DealRoomRules;
  let studio='lean',market=0,selected=null,sound=false;
  const cash=n=>n<0?`−₹${Math.abs(n)} cr`:`₹${n} cr`;
  const signed=n=>n===0?'—':(n>0?'+':'−')+cash(Math.abs(n));
  const narr={stream:'Streaming advance clears',theatrical:'Launch bill paid',bridge:'₹4 cr loan drawn, ₹6 cr launch paid',payroll:'Crew payroll due',settle:'Studio’s box-office share clears',settleBridge:'Box-office share clears; ₹7 cr loan repaid',noPayment:'No further payment'};
  const profiles={lean:'Lean studio',reserve:'Studio with reserves'};
  const mandate='Pay the crew on time. The board wants to keep sequel rights, but won’t tell you how much cash to give up for them.';
  const svgPoster=`<svg aria-hidden="true" viewBox="0 0 240 280" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="posterSky" x2="0" y2="1"><stop stop-color="#182e48"/><stop offset="1" stop-color="#714367"/></linearGradient></defs><path fill="url(#posterSky)" d="M0 0h240v280H0z"/><circle cx="177" cy="78" r="49" fill="#ffb77e"/><path d="M0 171l66-54 31 24 31-33 59 54 53-30v148H0Z" fill="#243952"/><path d="M0 178L240 151v129H0Z" fill="#171f36"/><path d="M0 227q70-20 147-25l93-7v85H0Z" fill="#3e4866"/><path d="M0 255l240-34M0 270l240-40" stroke="#d09888" stroke-width="4"/><path d="M90 194V80m0 13h39m-13 0v20m-26 12h20" stroke="#151a31" stroke-width="7"/><path d="M115 115h14" stroke="#ffca83" stroke-width="8"/><path d="M26 203h43v15H26z" fill="#faac83"/></svg>`;
  function render(focus=false){
    const name=profiles[studio], {cash:opening,payroll}=rules.studios[studio];
    const outcome=selected && rules.settle(studio,selected,market);
    room.innerHTML=`<header><div class="brand">● FINAL CUT <span>THE DEAL ROOM</span></div><button class="quiet" data-do="sound" aria-pressed="${sound}">Sound ${sound?'on':'off'}</button></header>
    <section class="scene ${outcome ? outcome.paidOnTime?'clear':'late':''}" aria-label="Production office at the cinema">${window.FC_STAGE.world('festival','release',outcome?.reach ?? 0,outcome?.paidOnTime?'won':null)}<div class="film-poster">${svgPoster}<div><small>AN ORIGINAL PICTURE</small><strong>The Last<br>Local</strong></div></div><div class="slate"><span class="kicker">ONE FILM / TWO DISTRIBUTION ROUTES</span><h1>The First Deal</h1><p>A festival crowd loved your railway drama. Outside the festival, no one knows what it will sell. You have two offers and seven days to pay the crew.</p></div></section>
    <div class="ribbon"><div><span>Studio</span><b>${name}</b></div><div><span>Cash today</span><b>${cash(opening)}</b></div><div><span>Crew pay · Day 7</span><b>${cash(payroll)}</b></div></div>
    ${outcome ? debrief(outcome) : offers(mandate)}
    <footer>All films, terms and figures are fictional. Production was already paid for. No tax, extra costs or future sequel income are modeled. English prototype.</footer>`;
    if(focus){const el=room.querySelector('#headline');el.focus({preventScroll:true});el.scrollIntoView({block:'start',behavior:'instant'});}
  }
  function offers(mandate){return `<section class="choice"><span class="kicker">THE BOARD’S BRIEF</span><h2 id="headline" tabindex="-1">What are you signing?</h2><p class="mandate">${mandate}</p><p class="signal"><b>What you know:</b> test audiences responded well, but the distributor’s ticket-gross range is wide: <b>₹14–40 cr</b>. You get half, and it clears on Day 30.</p>
    <div class="offers"><article class="deal stream"><span class="kicker">01 / BUYOUT</span><h3>Take the check</h3><dl><div><dt>Today</dt><dd>+₹10 cr upfront</dd></div><div><dt>Later</dt><dd>No box-office share</dd></div><div><dt>Sequel rights</dt><dd>Transfer to streamer</dd></div></dl><button data-pick="stream">Sign the buyout <span>↗</span></button></article>
    <article class="deal theatrical"><span class="kicker">02 / THEATRICAL</span><h3>Back the release</h3><dl><div><dt>Today</dt><dd>−₹6 cr launch</dd></div><div><dt>Day 30</dt><dd>50% of ticket gross</dd></div><div><dt>Sequel rights</dt><dd>Stay with your studio</dd></div></dl><button data-pick="theatrical">Book the theaters <span>↗</span></button><details><summary>Read the bridge-loan offer</summary><p>Borrow ₹4 cr today, repay ₹7 cr on Day 30. The ₹3 cr fee buys time, not extra ticket sales.</p><button class="quiet" data-pick="bridge">Book theaters with the loan <span>↗</span></button></details></article></div></section>`;}
  function debrief(result){
    const comparison=['stream','theatrical','bridge'].map(d=>rules.settle(studio,d,market));
    const gross=comparison[1].gross;
    const row=result.ledger.map(e=>`<li class="${e.balance<0?'danger':''}"><span class="day">DAY ${e.day}</span><div><b>${narr[e.kind]}</b><small>Cash ${signed(e.delta)}</small></div><strong>${cash(e.balance)}</strong></li>`).join('');
    const why=!result.paidOnTime?'The ticket money arrived on Day 30. It could not cover the Day 7 shortfall. The ledger shows the amount overdue as a negative cash balance; the later balance does not erase the miss.':result.deal==='bridge'?'The bridge covered the payroll gap, but its ₹3 cr fee cut the film’s contribution. Compare whether retaining the sequel rights was worth that fee and the box-office risk.':result.deal==='stream'?'The advance covered payroll without debt. In exchange you gave up the theatrical upside and the sequel rights.':`You could carry launch costs and still pay the crew. You kept the sequel rights; your studio received ${cash(result.ticketTake)} of the ${cash(gross)} box office, before launch costs.`;
    const gap=comparison[0].net-comparison[1].net;
    const tradeoff = gap>0 ? `In this market, self-financed theaters brought in ${cash(gap)} less for the film than the buyout, before any value you assign to the sequel rights.` : gap<0 ? `In this market, self-financed theaters brought in ${cash(-gap)} more for the film than the buyout and kept the sequel rights, if the studio could cover payroll first.` : `The routes brought in the same cash for the film in this market. Timing and rights still differed.`;
    return `<section class="choice result"><span class="kicker">THE DEAL HAS CLEARED</span><h2 id="headline" tabindex="-1">${result.paidOnTime?'The crew got paid.':'You missed payroll.'}</h2><p class="mandate">${why}</p><div class="score"><span>Day 30 cash <b>${cash(result.final)}</b></span><span>Film cash contribution <b>${cash(result.net)}</b></span><span>Sequel rights <b>${result.keepsRights?'Kept':'Sold'}</b></span></div><div class="results-grid"><section><h3>Your cash timeline</h3><p class="sub">Opening cash ${cash(result.start)} · crew payroll is a studio expense.</p><ol class="ledger">${row}</ol></section>
    <section><h3>What the other deal would have done</h3><p class="sub">Same film, studio and realized theatrical gross: <b>${cash(gross)}</b>. That gross is revealed now, not before you sign.</p><div class="table"><table><thead><tr><th>Deal</th><th>Day 7</th><th>Day 30</th><th>Rights</th></tr></thead><tbody>${comparison.map(x=>`<tr class="${selected===x.deal?'picked':''}"><th scope="row">${x.deal==='stream'?'Buyout':x.deal==='bridge'?'With loan':'Theaters'}</th><td class="${x.paidOnTime?'':'miss'}">${x.paidOnTime?'Paid':cash(Math.abs(x.ledger[1].balance))+' short'}</td><td>${cash(x.final)}</td><td>${x.keepsRights?'Kept':'Sold'}</td></tr>`).join('')}</tbody></table></div><p class="insight">${tradeoff}</p></section></div>
    <div class="replay"><div><span class="kicker">YOUR NEXT CALL</span><p>Would you sign the same deal if only the opening cash changed?</p></div><div class="replay-ctrl"><button data-do="flip">Replay with ${studio==='lean'?'₹20 cr':'₹12 cr'} instead →</button><button class="quiet" data-do="same">Try another deal</button><button class="quiet" data-do="market">New market</button></div></div></section>`;
  }
  room.addEventListener('click',event=>{
    const el=event.target.closest('button');if(!el)return;
    if(el.dataset.pick&&!selected){selected=el.dataset.pick;if(sound)window.FC_STAGE.cue(rules.settle(studio,selected,market).paidOnTime?'won':'lost');render(true);return;}
    if(el.dataset.do==='sound'){sound=!sound;if(sound)window.FC_STAGE.cue('toggle');const opened=room.querySelector('.deal details')?.open;render();if(opened)room.querySelector('.deal details').open=true;room.querySelector('[data-do="sound"]').focus();return;}
    if(!selected)return;
    if(el.dataset.do==='flip')studio=studio==='lean'?'reserve':'lean';
    if(el.dataset.do==='market')market=(market+1)%rules.market.length;
    if(['flip','market','same'].includes(el.dataset.do)){selected=null;render(true);}
  });
  render();
})();
