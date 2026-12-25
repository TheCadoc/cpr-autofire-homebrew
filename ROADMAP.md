# Roadmap

Where each piece of work stands. Update this file in the PR that changes a status. Each spec's own header keeps the detail; this is the summary.

## Verified versions

| Module | Foundry | Cyberpunk RED Core | Pneuma's Combat Tools | Released    |
| ------ | ------- | ------------------ | --------------------- | ----------- |
| 0.3.0  | 12.343  | 0.92.4             | 0.9.16                | 2026-10-13  |
| 0.4.0  | 12.343  | 0.92.4             | 0.9.16                | not yet     |
| 0.5.0  | 13      | 0.93.2             | not verified on v13   | in progress |

0.4.0 is the last release for Foundry v12. The weekly upstream check (`.github/workflows/upstream.yml`) opens an issue when Cyberpunk RED Core releases a version this table doesn't name.

## Work

| Work                           | Spec                                                   | Status                                                                                     | Next action                                                                           |
| ------------------------------ | ------------------------------------------------------ | ------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------- |
| Release 0.4.0                  | -                                                      | Merged in #14 on 2026-10-26, never released.                                               | `gh release create v0.4.0 --generate-notes` from `main` before the v13 port merges.   |
| Foundry v13 port (0.5.0)       | `specs/2026-12-25-foundry-v13-port-design.md`          | Draft PR #15. Code done, unit-tested; not yet run in Foundry.                              | Run `docs/manual-test.md` on Foundry v13 with CPR 0.93.2.                             |
| Autofire Compendium items      | `specs/2026-10-11-autofire-compendium-items-design.md` | Draft; decisions C1 to C6 open.                                                            | Decide C1 (first batch: Muzzle Brake I1 and I2 proposed). Re-check facts on CPR 0.93. |
| Suppressive Fire house rule    | `specs/2026-10-11-suppressive-fire-design.md`          | Draft; section 4 decision table open. Pneuma facts are from 0.9.16 on v12.                 | Fill section 4. Re-check once Pneuma's v13 status is known.                           |
| Interface 5 Autofire DV tables | `specs/2026-10-11-autofire-dv-tables-design.md`        | Blocked: needs the book's table list (questions 3, 5) and the licensing choice (L1 to L3). | Parked.                                                                               |

Spec paths are under `docs/superpowers/`. The specs written before 2026-12-25 cite CPR 0.92.4; re-check their facts against the current CPR before planning.

## Open questions for Lukasz

- Did u/Infernox-Ratchet hear about the credit or the compendium item (Gas Piston spec, question 6)? The compendium items spec depends on the same answer.
- Where is Pneuma's Combat Tools' source published, and does a version support Foundry v13?

## Release checklist

1. All work for the release merged; `module.json` `version` bumped.
2. `docs/manual-test.md` run in full on the versions in `module.json`; `verified` fields match what was tested.
3. `gh release create vX.Y.Z --generate-notes`. The release workflow checks the tag against `module.json` and attaches `module.json` and `module.zip`.
4. Install from the manifest URL on a clean world.
5. Update the table above, and delete merged branches.
