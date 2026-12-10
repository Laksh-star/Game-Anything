const byId = (legal, id) => legal.find((action) => action.id === id)?.id;

// Informed producer: answer each release week with its counter, take the theatrical deal
// (keeping sequel rights) only when the studio's cash runway can carry the launch spend.
export function chooseAction(config, { observation: S, legal }) {
  if (S.mode === 'route') return S.reserve >= config.safeReserve ? 'route-1' : 'route-0';
  if (S.mode === 'reward') return S.round % 2 ? 'draft-0' : 'draft-' + Number(S.reserve < 6 && S.relic[1] < 2);
  return byId(legal, 'card-' + S.hand.indexOf(config.counters[S.intent])) || legal[0].id;
}
