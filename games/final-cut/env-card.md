# Final Cut environment card

Single-seat, turn-based; at most six moves. The browser and headless harness use `game/rules.js`. Browser seed replay uses board difficulty; headless tasks include relaxed, board and demanding cash/reach targets. The train and held-out seed intervals in `ga.json` are disjoint.

Observations show the current release calendar, available projects, budget/reach targets, and during release a one-element `film` array and a list of distribution quotes. No future market calendar or settlement RNG is in the agent observation. The browser's Game-Anything debug/snapshot API retains full replay state; don't give it to a competing agent as observation. The informed baseline uses only the public decision fields. Immediate reward reflects settled project profit and reach; success requires finishing all three slots and hitting both targets. All numbers are simplified fictional parameters, not investment advice or market benchmarks.
