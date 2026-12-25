# Foundry v13 port implementation plan

Spec: `docs/superpowers/specs/2026-12-25-foundry-v13-port-design.md`. Branch: `feat/foundry-v13`. One commit per unit.

**Before merging:** tag and publish v0.4.0 from `main` (`070cfd9`), so v12 tables keep a release and the README's v0.4.0 manifest URL resolves.

## Units

1. **Criticals follow CPR's rule** (decision 6). `scripts/rules.js`: add `RAW_CRITICAL`, `criticalRule(raw)`, and an optional `rule` argument on `countsTowardCritical` and `isFullBlastCritical`. Tests first in `test/rules.test.js`: the raw rule equals the three-argument call for all 36 face pairs and 4 setting combinations; a threshold of 5; a count of 3; a count of 0; `=` and `>`; malformed input falls back to the raw rule. Then `full-blast.js` passes `criticalRule(this.dice?.[0]?.options?.cprDamageCrit)`.
2. **Render hooks without jQuery** (decision 3). `full-blast.js`: `renderChatMessageHTML`, `retargetDamageButton` with `querySelectorAll` and `dataset`, `addDamageCheckbox` with `querySelector` and `insertAdjacentHTML`, skipping a render that already has the row. `pneuma.js`: `renderChatMessageHTML`, `decorateExchange(message, root)`.
3. **Prompt and templates** (decisions 4, 5). The Full Blast button gets `disabled: !allowed`; drop the `render` callback. Use `foundry.applications.handlebars.getTemplate`. Drop `Dialog`, `getTemplate`, `renderTemplate` and `loadTemplates` from ESLint's globals.
4. **Manifest and pack** (decisions 1, 2, 7). `module.json` 0.5.0, Foundry 13/13/13, CPR minimum 0.93.0 and verified 0.93.2. Pack entry `_migration.current` 50, and its test.
5. **Docs.** README requirements, criticals wording, Pneuma status, and the v0.4.0 manifest URL for v12. CONTRIBUTING targets and render-hook guidance. Bug report placeholders. `docs/manual-test.md`.

## Verification

- `npm run packs`, `npm test`, `npm run lint`, `npm run format:check`, and `bash .github/scripts/build-zip.sh`.
- `docs/manual-test.md` in full on Foundry v13 with CPR 0.93.2. Then set `module.json`'s Foundry `verified` to the exact build, and mark the PR ready.
