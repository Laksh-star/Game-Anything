# Final Cut: Studio Season

Built from Game-Anything's `card-roguelite` template with the Paper-Cut Theatre style pack (`ga init --template card-roguelite --style paper-cut-theatre`), then re-themed with film-release rules.

From the repository root: `node harness/cli/ga.mjs serve games/final-cut` and open the printed URL. Add `?lang=zh-CN` or `?lang=en`, and `?seed=17` to replay a season. Headless: `node harness/cli/ga.mjs env games/final-cut`.

Release 8 films. Each week, read the marquee and play the card that answers it. Between films, take the streaming pre-sale (cash now, rights sold) or go theatrical (₹3 cr a week, box office later, keep sequel rights). See `design/rulebook.md`.
