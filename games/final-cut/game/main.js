(async () => {
  'use strict';
  const app = document.querySelector('#app');
  const url = new URL(location.href);
  const lang = url.searchParams.get('lang') === 'zh-CN' ? 'zh-CN' : 'en';
  const parsed = Number(url.searchParams.get('seed'));
  let seed = Number.isSafeInteger(parsed) && parsed > 0 && parsed <= 0xffffffff ? parsed : 42;
  const text = await fetch(`i18n/${lang}.json`).then(r => {
    if (!r.ok) throw Error('Locale unavailable');
    return r.json();
  });
  const t = (key, vars = {}) => text[key].replace(/\{(\w+)\}/g, (_, k) => vars[k]);
  const money = (n) => t('crore', { n: (n < 0 ? '−' : '') + Math.abs(n) });
  const arc = (n) => n > 0 ? '+' : '';
  const title = (slot, genre) => t(`film${slot}${['spectacle', 'crowd', 'indie'].indexOf(genre)}`);
  const numbers = (entries) => `<dl>${entries.map(([label, val]) => `<div><dt>${label}</dt><dd>${val}</dd></div>`).join('')}</dl>`;
  const action = (id, label, ids) => ids.has(id) ? `<button type="button" data-ga-action="${id}">${label}<span aria-hidden="true">→</span></button>` : `<button type="button" disabled>${t('locked')}</button>`;
  const kernel = window.GAKernel(window.GAME_RULES);
  window.__GA__ = kernel.api;
  let frame, sound = false;
  kernel.on(() => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(render);
  });
  document.documentElement.lang = lang;
  document.title = t('title');
  function render() {
    const s = kernel.api.state(), ids = new Set(kernel.api.legalActions().map(a => a.id));
    const focusId = app.contains(document.activeElement) ? document.activeElement?.dataset.gaAction || document.activeElement?.dataset.cmd : null;
    const other = new URL(url);
    other.searchParams.set('lang', lang === 'en' ? 'zh-CN' : 'en');
    other.searchParams.set('seed', seed);
    const terminal = s.outcome !== null;
    const last = s.history.at(-1);
    const take = last ? `<div class="take ${last.pnl < 0 ? 'bad' : ''}" data-ga-feedback><span>${t('settled')} · ${last.genre ? title(last.slot, last.genre) : t('unmade')}</span><b>${arc(last.pnl)}${money(last.pnl)} ${t('netProfit')} · +${last.reach} ${t('reach')}</b></div>` : '';
    const end = terminal ? `<section class="verdict ${s.outcome}"><div class="eyebrow">${t('credits')}</div><h2 id="stage-title" tabindex="-1">${t(s.outcome)}</h2><p data-ga-cause>${s.outcome === 'won' ? t('both') : [s.cash < s.target ? t('missCash') : '', s.reach < s.reachTarget ? t('missReach') : ''].filter(Boolean).join(' ')}</p><strong>${t('total')} · ${money(s.cash - window.FINAL_CUT.START)}</strong><div class="end-actions"><button type="button" data-cmd="retry">${t('retry')}</button><button type="button" data-cmd="new">${t('new')}</button></div></section>` : '';
    const cards = s.phase === 'greenlight' ? s.booking.films.map(f => `<article class="ticket ${f.genre}"><div class="poster" aria-hidden="true"><i></i><span>0${s.slot + 1} / 35MM</span></div><div class="ticket-body"><div class="eyebrow">${t(f.genre)}</div><h3>${title(s.slot, f.genre)}</h3>${numbers([[t('production'), money(f.cost)], [t('fit'), t(f.fit > 0 ? 'strong' : f.fit < 0 ? 'weak' : 'neutral')]])}${action(f.genre, t('sign'), ids)}</div></article>`).join('') : window.FINAL_CUT.quotes(s).map(q => {
      const best = window.FINAL_CUT.settlement(s.film, q, q.swing), worst = window.FINAL_CUT.settlement(s.film, q, -q.swing);
      const range = (a, b) => a === b ? money(a) : `${money(a)} – ${money(b)}`;
      return `<article class="ticket ${q.id}"><div class="ticket-body"><div class="eyebrow">${t(q.swing ? 'estimate' : 'payout')}</div><h3>${t(q.id)}</h3><p class="route-note">${t(`${q.id}Note`)}</p><details class="deal-breakdown"><summary>${t('contract')}</summary><div data-ga-preview>${numbers([[t('launch'), money(q.spend)], ...(q.swing ? [[t('gross'), range(worst.gross, best.gross)], [t('share'), `${Math.round(q.split * 100)}%`], [t('library'), money(q.fixed)]] : [[t('payout'), money(q.fixed)]]), [t('net'), range(worst.pnl, best.pnl)], [t('reach'), `+${q.reach}`]])}</div></details><div class="deal-fast" data-ga-preview><span>${t('net')} <b>${range(worst.pnl, best.pnl)}</b></span><span>${t('reach')} <b>+${q.reach}</b></span></div>${action(q.id, t('deliver'), ids)}</div></article>`;
    }).join('');
    const stage = terminal ? end : `<section class="choices" aria-labelledby="stage-title"><div class="section-head"><div><span class="eyebrow">${t('decision')} · ${t('reel',{n:s.slot+1})}</span><h2 id="stage-title" tabindex="-1">${t(s.phase)}</h2></div>${s.film ? `<p class="bark">${t('review')} <b>${t(`buzz${s.film.buzz + 2}`)}</b></p>` : `<p>${t('decisionGreen')}</p>`}</div><div class="tickets">${cards}</div><div class="idle">${action(s.film ? 'shelve' : 'pass', t(s.film ? 'shelve' : 'pass'), ids)}</div></section>`;
    const ledger = s.history.map(e => `<details ${e === last ? 'open' : ''}><summary><span><small>0${e.slot + 1} / ${t(e.route)}</small><b>${e.genre ? title(e.slot, e.genre) : t('unmade')}</b></span><b class="${e.pnl < 0 ? 'negative' : 'positive'}">${arc(e.pnl)}${money(e.pnl)}</b></summary>${numbers([[t('production'), money(e.cost)], [t('launch'), money(e.spend)], ...(e.gross ? [[t('gross'), money(e.gross)], [t('rental'), money(e.rental)]] : []), ...(e.fixed ? [[t(e.route === 'stream' ? 'payout' : 'library'), money(e.fixed)]] : []), [t('reach'), `+${e.reach}`]])}</details>`).join('');
    const reels=[0,1,2].map(i=>{const e=s.history[i], status=e?'done':i===s.slot?'live':'locked';return `<div class="reel ${status}"><span>0${i+1}</span><b>${e ? (e.genre ? title(e.slot,e.genre) : t('unmade')) : i===s.slot ? t(s.booking.id) : t('queued')}</b>${e ? `<small>${arc(e.pnl)}${money(e.pnl)} · +${e.reach}</small>` : ''}</div>`}).join('');
    app.innerHTML = `<header class="mast"><h1 class="imprint">◉ <span>${t('imprint')}</span> <small>${t('edition')}</small></h1><div class="access"><a class="language deal-link" href="deal-room.html" lang="en">Deal Room · EN</a><button type="button" class="sound" data-cmd="sound" aria-pressed="${sound}">${sound?'◖))':'◖×'} <span>${t(sound?'soundOn':'soundOff')}</span></button><a class="language" data-ga-locale-switch href="?${other.searchParams.toString().replaceAll('&','&amp;')}" lang="${lang === 'en' ? 'zh-CN' : 'en'}">${lang === 'en' ? '简体中文' : 'English'}</a></div></header>
      <div class="meters" data-ga-hud aria-live="polite"><div><span>${t('cash')}</span><strong>${money(s.cash)}</strong><small>${t('target', { n: money(s.target) })}</small></div><div><span>${t('reach')}</span><strong>${s.reach}</strong><small>${t('target', { n: s.reachTarget })}</small></div><div><span>${t('slot')}</span><strong>0${s.slot + 1}<em> / 03</em></strong><small>${t('seed', { seed: s.seed })}</small></div></div>
      <div class="playfield ${terminal?s.outcome:s.phase}" data-ga-world data-ga-art-stage data-ga-world-surface>
        ${window.FC_STAGE.world(s.booking.id,s.phase,s.reach,s.outcome)}<div class="show"><span class="eyebrow">${terminal?t('credits'):s.film?t('screening'):t('opening')}</span><strong>${terminal?t(s.outcome):s.film?title(s.slot,s.film.genre):t(s.booking.id)}</strong></div>
        <div class="stage-note">${terminal?t('goal',{cash:money(s.target),reach:s.reachTarget}):s.film?t('decisionRelease'):t(`${s.booking.id}Note`)}</div>
        <div class="filmstrip" aria-label="${t('portfolio')}">${reels}</div>
      </div>${take}${stage}<details class="ledger" ${terminal?'open':''}><summary>${t('openLedger')}</summary>${ledger || `<p>${t('empty')}</p>`}</details><footer>${t('notes')}</footer>`;
    if (focusId) (app.querySelector('#stage-title'))?.focus({ preventScroll: true });
  }
  app.addEventListener('click', e => {
    const button = e.target.closest('button');
    if (!button || button.disabled) return;
    if (button.dataset.cmd === 'sound') { sound = !sound; if (sound) window.FC_STAGE.cue('toggle'); render(); app.querySelector('.sound')?.focus({preventScroll:true}); return; }
    if (button.dataset.gaAction) {
      const state = kernel.api.state(), id = button.dataset.gaAction;
      if (kernel.api.step(id)) {
        const outcome = kernel.api.status();
        if (sound) window.FC_STAGE.cue(outcome !== 'playing' ? outcome : ['pass','shelve'].includes(id) ? 'pass' : state.phase === 'greenlight' ? 'sign' : 'release');
        app.querySelectorAll('button[data-ga-action]').forEach(b => b.disabled = true);
      }
    }
    if (button.dataset.cmd === 'new') seed = seed >= 0xffffffff ? 1 : seed + 1;
    if (button.dataset.cmd) {
      url.searchParams.set('seed', seed);
      history.replaceState(null, '', url);
      kernel.api.reset(seed);
    }
  });
  kernel.api.reset(seed);
})().catch(err => {
  document.querySelector('#app').textContent = 'Could not load game text. Serve the game over HTTP. / 无法加载游戏文本。请通过 HTTP 启动游戏。';
  console.error(err);
});
