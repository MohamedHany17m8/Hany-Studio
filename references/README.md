# References

One folder per reference reel the user wants to learn from: `references/<name>/`.

- Videos and extracted images stay local (git-ignored). The written `analysis.md`, `recipe.md`, `meta.json` and `cuts.json` are kept.
- Create one with: `npm run ref:analyze -- <url-or-file> <name>`, then ask Claude to analyze it (skill `analyze-reference`).
- `_template/` holds the blank analysis and recipe formats. Edit them as you learn what you need to capture.
- When a recipe is used for a real reel, link the reel in the recipe, and save new components/styles to `library/` and `brand/`.
