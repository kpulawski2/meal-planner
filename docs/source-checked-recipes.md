# Source-checked recipe bank

The active collection contains 81 source-checked recipes: 32 Eliya Eats recipes, two Panacea Palm recipes transcribed from the user's supplied caption screenshots, and recipes from Budget Bytes and Skinnytaste. Categories are 12 breakfasts, 10 lunches, 27 dinners, and 32 snacks, desserts and dips. Source links, original batch yields and original ingredient measures remain visible. Methods are independently worded procedural summaries, with no creator photography or full article text included.

“Source checked” describes recipe provenance, not independent taste testing or laboratory nutrition verification. Per-serving macros are labelled publisher/creator estimates. Shopping conversions from cups, spoons and cans, range endpoints, and allowances for unmeasured additions remain estimates. Original ingredient measures are shown separately for cooking. Optional ingredients and alternative source variants are not silently combined into a different dish. The Panacea onion pasta's missing initial bake duration is disclosed. UK food-storage guidance is separate from caption claims.

## Selection and saved data

`public/source-recipes-core.js` checks source metadata and a non-security content signature. Editing a source recipe's ingredients, yield, method or source invalidates its checked status and source nutrition. Personal recipes remain identifiable personal choices, with their own calculated or user-entered nutrition.

The recipe bank, new plan selectors and recommendations exclude earlier app creations and reformulated creator adaptations. Legacy records remain available to resolve saved plans, diary entries, pantry batches and history; users do not lose their current meals. Opening a new weekly draft resets retired choices to automatic in the draft only. The automatic candidate sample stays below 380 distinct ingredient requirements, preserving explicit choices and a balanced selection across meal types. New automatic plans use checked recipes; explicit personal selections are supported. Locked historical recipes are transmitted with `retainedOnly`, and backend candidate pools cannot reuse them in new slots. Dips and individual dumplings are pairing components, not automatic standalone meals.

`data/source-recipe-audit.json` records exact primary URLs, page checksums and review notes. Three candidate sources were excluded for invalid nutrition or incomplete/variable ingredient specifications. The existing creator-adaptation audit documents historical records and must not be confused with the active source audit. `data/user-recipe-source-intake.json` preserves the user's caption evidence and ambiguities.

## Validation

`recipe-import-api/source-recipes.test.js` covers evidence, content changes, macros, preserved draft state, source batch sizes and unit conversions. The planner regression suite covers locked historical recipes. `scripts/source-recipes-mobile.mjs` checks the actual shipped source policy, credits, portions, snacks, automatic recipe pool and weekly meal selectors. Legacy interaction fixtures are deliberately personal recipes in mobile tests; isolated historical lifecycle tests keep their historical fixture policy. Service-worker cache `v67-source-recipes` includes both new modules.
