# Final Cut: Studio Season

From repository root, run `node harness/cli/ga.mjs serve games/final-cut` after `npm ci`, or run `python3 -m http.server 8000 --directory games/final-cut/game` and open `http://localhost:8000/?seed=42&lang=en`. Use `lang=zh-CN` for Simplified Chinese. No remote assets, services or frontend dependencies are required. Poster graphics are original CSS.

Start with ₹24 crore and three release slots. Greenlight a fictional film based on price and audience fit. After a test screening, choose wide theatrical, selective theatrical or a streaming buyout. Advance only after settling that slot. Hit both displayed targets; passing a slot preserves cash but gives no reach. Shelving after production does not get your money back.

Headless: `node harness/cli/lib/commands-env.mjs env games/final-cut`. See `env-card.md` and `design/rulebook.md`.
