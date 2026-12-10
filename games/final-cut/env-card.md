# Final Cut environment card

Single seat, turn based. Eight films per season, four release weeks each. Each week the observation shows the market event (`intent`), the hand (`hand`, abilities per card slot), cash runway (`hp`, or `reserve` between films) and audience still to win (`enemy`). Between films the agent picks a deal (`route-0` streaming pre-sale, `route-1` theatrical with sequel rights) and a studio upgrade.

Skills: map each visible market event to its answer (K1–K4), and pick theatrical only when the runway can carry ₹3 cr per week until box office arrives (K5). Future films and events are hidden. Train and held-out seed ranges in `ga.json` are disjoint. All figures are fictional design assumptions.
