/* Shared browser and headless rules. Money is integer ₹ crore; reach is an index. */
(() => {
  const GENRES = ['spectacle', 'crowd', 'indie'];
  const SLATE = [[11, 7, 4], [13, 8, 5], [14, 9, 5]];
  const WEEKS = [
    { id: 'holiday', fit: [3, 1, -2], wide: 9 },
    { id: 'rival', fit: [-1, 0, 1], wide: -16 },
    { id: 'festival', fit: [-2, 0, 3], wide: -3 },
    { id: 'family', fit: [0, 3, -1], wide: 10 },
  ];
  const ROUTES = ['wide', 'platform', 'stream'];
  const CARD = { wide: [7, 0.50], platform: [3, 0.60], stream: [0, 0] };
  const GOALS = [[43, 17], [52, 21], [62, 25]];
  const START = 24;
  const round = Math.round;
  const floor = (n) => Math.max(0, n);
  function booking(slot, marketIndex) {
    const market = WEEKS[marketIndex];
    return { id: market.id, wide: market.wide, films: GENRES.map((genre, i) => ({ genre, cost: SLATE[slot][i], fit: market.fit[i] })) };
  }
  function fresh(difficulty, schedule) {
    const [target, reachTarget] = GOALS[difficulty];
    return { difficulty, schedule, slot: 0, phase: 'greenlight', booking: booking(0, schedule[0]), cash: START, reach: 0,
      target, reachTarget, film: null, history: [], outcome: null, reward: 0 };
  }
  function schedule(rand) {
    const pool = WEEKS.map((_, i) => i);
    return SLATE.map(() => pool.splice(Math.floor(rand() * pool.length), 1)[0]);
  }
  function forecast(film, market, route) {
    const i = GENRES.indexOf(film.genre), { fit, buzz, cost } = film;
    if (route === 'stream') return { spend: 0, split: 0, gross: 0, swing: 0,
      fixed: floor(cost + [2, 3, 2][i] + fit + round(buzz / 2)), reach: [3, 3, 2][i] };
    const [spend, split] = CARD[route];
    const isWide = route === 'wide';
    return { spend, split,
      gross: floor((isWide ? [45, 33, 23] : [17, 19, 24])[i] + fit * (isWide ? 5 : 4) + buzz * 3 + (isWide ? market.wide : 0)),
      swing: isWide ? 8 : 4, fixed: 2 + i, // library rights are retained on theatrical releases
      reach: Math.max(1, (isWide ? [10, 8, 4] : [3, 5, 7])[i] + Math.sign(fit) + (buzz > 0 ? 1 : 0) - (isWide && market.wide < -10 ? 2 : 0)) };
  }
  function settlement(film, quote, noise = 0) {
    const gross = floor(quote.gross + noise), rental = round(gross * quote.split), receipts = rental + quote.fixed;
    return { gross, rental, receipts, pnl: receipts - film.cost - quote.spend };
  }
  function quotes(S) {
    return S.film ? ROUTES.map((id) => ({ id, ...forecast(S.film, S.booking, id) })) : [];
  }
  function actions(S) {
    if (S.outcome) return [];
    if (S.phase === 'greenlight') return [...S.booking.films.filter((f) => f.cost <= S.cash)
      .map(({ genre }) => ({ id: genre })), { id: 'pass', idle: true }];
    return [...quotes(S).filter((q) => q.spend <= S.cash).map(({ id }) => ({ id })), { id: 'shelve', idle: true }];
  }
  function apply(S, { id }, t) {
    S.reward = 0;
    if (S.phase === 'greenlight' && id !== 'pass') {
      S.film = { ...S.booking.films.find((f) => f.genre === id), buzz: t.int(-2, 2) };
      S.cash -= S.film.cost;
      S.phase = 'release';
      return;
    }
    const film = S.film;
    const entry = { slot: S.slot, genre: film?.genre ?? null, route: id, cost: film?.cost ?? 0,
      spend: 0, gross: 0, rental: 0, fixed: 0, receipts: 0, pnl: -(film?.cost ?? 0), reach: 0 };
    if (ROUTES.includes(id)) {
      const q = forecast(film, S.booking, id);
      Object.assign(entry, { spend: q.spend, reach: q.reach, fixed: q.fixed }, settlement(film, q, q.swing ? t.int(-q.swing, q.swing) : 0));
      S.cash += entry.receipts - entry.spend;
      S.reach += entry.reach;
    }
    S.history.push(entry);
    S.reward = (entry.pnl + entry.reach) / 40;
    S.film = null;
    if (S.slot === SLATE.length - 1) {
      S.outcome = S.cash >= S.target && S.reach >= S.reachTarget ? 'won' : 'lost';
      S.reward += S.outcome === 'won' ? 1 : -1;
    } else {
      S.slot++;
      S.phase = 'greenlight';
      S.booking = booking(S.slot, S.schedule[S.slot]);
    }
  }
  const observe = (S) => ({ slot: S.slot, phase: S.phase, cash: S.cash, reach: S.reach, target: S.target,
    reachTarget: S.reachTarget, booking: S.booking, film: S.film ? [S.film] : [], quotes: quotes(S) });
  window.FINAL_CUT = { START, ROUTES, settlement, quotes };
  window.GAME_RULES = {
    init: (_, t) => fresh(1, schedule(t.rand)), actions, apply,
    status: (S) => S.outcome || 'playing', phase: (S) => S.phase,
    progress: (S) => S.outcome === 'won' ? 1 : S.outcome ? 0 : Math.min(0.99, 0.45 * S.cash / S.target + 0.55 * S.reach / S.reachTarget),
    tags(S, { id }) {
      if (S.phase === 'greenlight') {
        const f = S.booking.films.find((film) => film.genre === id);
        return f?.fit > 0 ? ['K1:follow'] : f?.fit < 0 ? ['K1:violate'] : [];
      }
      if (!ROUTES.includes(id)) return [];
      const q = forecast(S.film, S.booking, id), out = [];
      if (id === 'wide' && S.booking.id === 'rival') out.push('K2:violate');
      if (id === 'platform' && S.booking.id === 'rival') out.push('K2:follow');
      if (id === 'stream' && S.film.buzz < 0) out.push('K3:follow');
      if (id === 'wide' && S.film.buzz < 0 && settlement(S.film, q).pnl < 0) out.push('K3:violate');
      return out;
    },
    env: {
      observe, reward: (S) => S.reward,
      task: ({ difficulty }, rand) => ({ difficulty, schedule: schedule(rand) }),
      setup: (S, { spec }) => Object.assign(S, fresh(spec.difficulty, spec.schedule)),
      verify: (S) => ({ success: S.outcome === 'won', outcome: S.outcome || 'playing', score: S.cash - START + S.reach,
        metrics: { cash: S.cash, reach: S.reach, profit: S.cash - START } }),
      counterfactual: (S) => [{ ...S, _rng: (S._rng ^ 1) >>> 0 }, { ...S, schedule: S.schedule.map((n, i) => i > S.slot ? (n + 1) % WEEKS.length : n) }],
    },
  };
})();
