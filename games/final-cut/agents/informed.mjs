// Public-information baseline: fit first, then trade expected receipts for enough reach.
export function act({ observation: o, legal }) {
  const ids = legal.map(a => a.id);
  if (o.phase === 'greenlight') {
    return [...o.booking.films].filter(f => ids.includes(f.genre))
      .sort((a, b) => b.fit - a.fit || a.cost - b.cost)[0]?.genre ?? 'pass';
  }
  return o.quotes.filter(q => ids.includes(q.id)).map(q => {
    const cash = o.cash + Math.round(q.gross * q.split) + q.fixed - q.spend;
    const reach = o.reach + q.reach;
    const meets = o.slot === 2 && cash >= o.target && reach >= o.reachTarget;
    const weight = o.reachTarget - o.reach > (2 - o.slot) * 4 ? 1.7 : 0.65;
    return { id: q.id, utility: (meets ? 100 : 0) + cash - q.swing * q.split / 4 + weight * Math.min(reach, o.reachTarget + 2) };
  }).sort((a, b) => b.utility - a.utility)[0]?.id ?? 'shelve';
}
