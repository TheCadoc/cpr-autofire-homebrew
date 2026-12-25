# Foundry v13 and Cyberpunk RED 0.93 port design spec

- Date: 2026-12-25
- Status: approved 2026-12-25 for decisions 1 and 6 (Lukasz: "we will develop for v13 moving forward"; questions 1 and 3 answered). Decisions 2 to 5, 7 and 8 are proposed and implemented on `feat/foundry-v13`; they await review and the live test (section 7).
- Module: `cpr-autofire-homebrew` (this repo), 0.4.0 → 0.5.0
- Plan: `docs/superpowers/plans/2026-12-25-foundry-v13-port.md`
- Reviewed against: Cyberpunk RED Core v0.93.2 (`foundry-cpr/reference/fvtt-cyberpunk-red-core`, tag v0.93.2, `7fdc80d`), compared with v0.92.4; Foundry VTT v13 API docs (13.350).

CPR paths are relative to `src/` in the reference clone.

## 1. Why

Cyberpunk RED Core 0.93.0 (2026-12-08) requires Foundry v13: `system.json` declares `minimum`, `verified` and `maximum` 13. This module declared Foundry v12 only (`maximum: "12"`), so it cannot run in any world on CPR 0.93. Foundry v14 has been stable since April 2026, but CPR does not support it yet, so v13 is the target.

## 2. Decisions

| #   | Decision              | Proposed                                                                                                                                                                                                                                                                                                                                                                                                                                      | Status   |
| --- | --------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- |
| 1   | Target                | Foundry v13 only, Cyberpunk RED Core 0.93.0 or later (verified 0.93.2). No v12 code path. 0.4.0 is the last v12 release, tagged from `main` before this port merges.                                                                                                                                                                                                                                                                          | Decided  |
| 2   | Version               | 0.5.0. A platform change, so a minor bump.                                                                                                                                                                                                                                                                                                                                                                                                    | Proposed |
| 3   | Render hooks          | `renderChatMessageHTML` instead of `renderChatMessage`, and DOM methods instead of jQuery in every render handler (fact 5).                                                                                                                                                                                                                                                                                                                   | Proposed |
| 4   | Full Blast prompt     | Disable the Full Blast button with DialogV2's `disabled` button option instead of a `render` callback. v13's DialogV2 documents `disabled?: boolean` on a button and no longer documents `render` (fact 6).                                                                                                                                                                                                                                   | Proposed |
| 5   | Templates             | `foundry.applications.handlebars.getTemplate`, which still registers the template as a partial under its path (fact 6). The deprecated globals (`getTemplate`, `renderTemplate`, `loadTemplates`, `Dialog`) are removed from ESLint's globals so lint flags them.                                                                                                                                                                             | Proposed |
| 6   | Criticals             | With **Count modified dice towards criticals** on, read the critical rule (`count`, `op`, `threshold`) from the damage term's `options.cprDamageCrit`, which CPR's `dmg` die modifier sets, instead of hard-coding "two dice at 6". Missing or malformed options mean the raw rule. With the setting off, CPR's own `wasCritSuccess` decides. A die counts if its natural or raised result meets the rule, for every comparison (question 1). | Decided  |
| 7   | Gas Piston pack entry | Stamp `_migration.current` 50 (was 38). Of migrations 39 to 50, only 049 touches `itemUpgrade`, and only clothing upgrades; none changes a weapon upgrade's fields (fact 8).                                                                                                                                                                                                                                                                  | Proposed |
| 8   | Pneuma's Combat Tools | Keep 0.9.16 as the verified version. Pneuma's support for Foundry v13 is unknown; the existing "verified with" warning covers a different version. README says it is not yet verified on v13.                                                                                                                                                                                                                                                 | Proposed |

## 3. Facts (CPR v0.93.2 unless noted)

1. **Item hooks are unchanged.** `CPRItem#createRoll(type, actor, extraData = [])` still dispatches damage by `extraData.damageType` (`modules/item/cpr-item.js:431-457`). `loadMixins` still recreates `bulletConsumption` on every `prepareDerivedData` (`cpr-item.js:158`, `:230`; `modules/item/mixins/cpr-loadable.js:238-248`), and `dischargeItem` still spends `this.bulletConsumption(cprRoll)` (`modules/item/mixins/cpr-attackable.js:49`). `getInstalledItems` and `system.isRanged` are unchanged. The libWrapper targets and the ammo doubling need no change.
2. **Rolls now extend Foundry's `Roll`.** `CPRRoll extends Roll` (`modules/rolls/cpr-rolls.js:22`) and evaluates natively. `faces` holds the natural base results (`:246-259`), `handleRollDialog(event, actor, item)` keeps its contract (`:324-352`), and `CPRDamageRoll#_computeBase` still caps the multiplier and returns `initialRoll * autofireMultiplier + totalMods()` for Autofire (`:838-847`). The module's per-roll `_computeBase` and `handleRollDialog` overrides still apply.
3. **Damage criticals moved into the `dmg` die modifier.** `CPRDie#dmg` counts natural results against `{count, op, threshold}`, stores it as `this.options.cprDamageCrit` and the outcome as `this.options.cprDamageIsCrit` (`modules/rolls/cpr-die-extended.js:303-337`). `CPRDamageRoll#wasCritSuccess` reads `cprDamageIsCrit` (`cpr-rolls.js:860-863`). The weapon's or ammo's `damageCrit` config builds the modifier (`cpr-attackable.js:298-324`), and a `cprDamageCrit` hook can change it (`:316`).
4. **Autofire damage always uses the raw critical rule.** `setAutofire` re-parses the terms as a bare `2d6dmg` (`cpr-rolls.js:865-869`), dropping any weapon or ammo crit config. So today the rule decision 6 reads is always `{count: 2, op: ">=", threshold: 6}`. Reading it from the term keeps the module right if CPR starts carrying the config into Autofire.
5. **The card and bonus still follow `wasCritSuccess`.** `RenderRollCard` sets `criticalCard = wasCritical()` (`modules/chat/cpr-chat.js:64`), and the weapon damage card puts `bonusDamage` on its apply-damage buttons only when `criticalCard` (`templates/chat/cpr-damage-rollcard.hbs:17`). The native-roll apply hook that reads `cprDamageIsCrit` directly skips weapon cards (`modules/hooks/chat/add-damage-application.js:34`). So overriding `wasCritSuccess` on the roll is enough. CPR's own chat hooks use `renderChatMessageHTML` with an `HTMLElement` (`modules/hooks/chat/add-glyphs.js:15`).
6. **Foundry v13 APIs.**
   - `CPRRollDialog` is now `HandlebarsApplicationMixin(ApplicationV2)` (`modules/dialog/cpr-roll-dialog.js:13`) with `submitOnChange` (`:24-28`). Each change merges the form into the roll and re-renders (`:203-204`). The `renderCPRRollDialog` hook passes `(application, element: HTMLElement, context, options)` on every render, so the checkbox must be re-added each time and must use DOM methods.
   - The damage prompt still has `input[name="autofireMultiplier"]` inside an `li.dialog-item` (`templates/dialog/rolls/cpr-verify-roll-damage-prompt.hbs:46`).
   - DialogV2 (v13 API docs): `DialogV2Button` has `disabled?: boolean`. The button callback receives the `DialogV2` instance. `DialogV2Configuration` lists no `render` option.
   - `foundry.applications.handlebars.getTemplate(path, id?)` registers the compiled template as a partial under `id`, which defaults to `path`.
   - `renderChatMessageHTML(message, html: HTMLElement, context)`.
7. **Templates the module wraps are intact.** The Autofire attack card still has `data-action="rollDamage"` with `data-attack-type="autofire"` (`templates/chat/cpr-autofire-rollcard.hbs:17`), and the click handler reads `data-attack-type` at click time (`cpr-chat.js:244-280`). The damage card still has `.d6-data-div` (`cpr-damage-rollcard.hbs:57`), now beside Foundry's native dice HTML. The damage card is preloaded as a partial (`modules/system/preload-templates.js:97`); the Autofire card is not, so the module's `getTemplate` call still matters.
8. **Migrations 39 to 50.** 039 rewrites description links after a pack split, 041 removes an unused install flag, 042 adds damage crit config to weapons and ammo, 044 turns `system.source` into `system.sources` (the piston has no `source`), 049 converts clothing upgrade bonuses, and the rest relink icons or roles. None changes a weapon `itemUpgrade`'s `type`, `size`, `price.market` or description. The CPR item schema keeps `system.size` and `system.price.market`.
9. **Styles.** CPR moved from LESS to CSS. The prompt's classes (`cpr-block`, `text-normal`, `text-semi`, `text-small`, `text-center`) and variables (`--cpr-font-primary`, `--cpr-text-icon-dimmed`) still exist (`css/elements/text.css`, `css/chat/chat.css:320`, `css/variables/default.css`).

## 4. Requirements

- R1: The module loads on Foundry v13 with CPR 0.93.2 with no errors and no deprecation warnings from this module.
- R2: Every behaviour in the README works as on v12: prompt, ammo, damage card line and modifier, checkbox, the three settings, the compendium, and Pneuma where Pneuma works on v13.
- R3: The rule math stays in pure modules with unit tests (`scripts/rules.js`).

## 5. Architecture

No new files in `scripts/`. Changes:

- `scripts/full-blast.js`: `addDamageCheckbox` and `retargetDamageButton` take an `HTMLElement`; the chat hook is `renderChatMessageHTML`; the checkbox skips a render that already has it; the prompt uses `disabled`; the attack card is registered with the namespaced `getTemplate`; `wasCritSuccess` passes `criticalRule(this.dice?.[0]?.options?.cprDamageCrit)`.
- `scripts/pneuma.js`: `renderChatMessageHTML`; `decorateExchange` takes the element.
- `scripts/rules.js`: `RAW_CRITICAL`, `criticalRule(raw)`, and an optional rule argument on `countsTowardCritical` and `isFullBlastCritical`. Calls without it keep the old behaviour.
- `module.json`: 0.5.0; Foundry 13/13/13; CPR minimum 0.93.0, verified 0.93.2.
- Pack entry, its test, ESLint globals, README, CONTRIBUTING, bug report form.

## 6. Outstanding questions

1. Decision 6: should a critical rule other than `>=` count raised dice at all? CPR's `<` and `<=` rules would make raising a die move it away from the critical. Decided 2026-12-25: count a die if its natural or raised result meets the rule, for every comparison. This never removes a critical CPR would give.
2. Decision 8: does Pneuma's Combat Tools support Foundry v13, and which version? Its source location is not recorded in this repo.
3. Should `module.json`'s Foundry `verified` field name the exact v13 build once tested? Decided 2026-12-25: yes. It says `"13"` until the live test, then the exact build tested (for example `"13.350"`), in the same PR.

## 7. Testing and acceptance

- Unit tests: the existing 32, plus tests for `criticalRule` and for custom thresholds, counts, count 0, and other comparisons. The raw rule must equal the three-argument behaviour for every pair of faces and every setting combination.
- CI: packs, tests, lint, format, and the `module.zip` check.
- Live: `docs/manual-test.md` in full on Foundry v13 with CPR 0.93.2. Then set `verified` to the exact Foundry build. The PR stays a draft until this passes.

## 8. Out of scope

- Foundry v14. CPR does not support it yet.
- Taking a weapon's or ammo's crit config into Autofire damage. That is CPR's behaviour (fact 4).
- The 3d6-drop-lowest alternate rule, and the follow-up specs (compendium items, Suppressive Fire, Interface 5 DV tables).
