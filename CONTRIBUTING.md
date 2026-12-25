# Contributing

This module targets Foundry VTT v13 and Cyberpunk RED Core 0.93 (verified 0.93.2). Version 0.4.0 was the last release for Foundry v12. It is plain ES modules. The only build step compiles the compendium packs (`npm run packs`).

## Setup

1. Install Node 22.
2. Clone this repo into your Foundry data folder as `Data/modules/cpr-autofire-homebrew`, or clone it elsewhere and link it there (Windows: `mklink /J`; macOS and Linux: `ln -s`). The folder must be named `cpr-autofire-homebrew`.
3. Run `npm ci`, then `npm run packs`. The compiled packs are not committed, so Foundry sees no compendium until you build it.
4. In Foundry, install libWrapper, then enable libWrapper and this module in a Cyberpunk RED world.
5. In Foundry Setup, lock this module (the lock icon under Add-on Modules). A locked package is never updated, so a release can't overwrite your clone.

After a JavaScript change, reload the browser (F5). After a `module.json` change, return to Setup and relaunch the world. After pulling a change under `packs/_source/`, run `npm run packs` with the world closed, then relaunch it.

## Commands

- `npm test`: unit tests, with Node's test runner.
- `npm run lint`: ESLint.
- `npm run format` and `npm run format:check`: Prettier.
- `npm run packs`: compiles `packs/_source/` into the LevelDB packs Foundry loads. Close the world first: Foundry locks a pack while the world is open. Run it again after any change under `packs/_source/`, then relaunch the world.

CI runs `npm run packs`, `npm test`, `npm run lint`, `npm run format:check`, and a build of `module.zip` on every pull request. All of them must pass.

## Pull requests

- Branch from `main`, and keep each PR to one change.
- Put rule math in pure modules with no Foundry globals, like `scripts/rules.js`, and unit-test it in `test/`.
- In the PR description, list the steps you ran in Foundry and what you saw. Add screenshots for anything visible. The checklist in `docs/manual-test.md` covers every feature; run it all before a release.
- Render hooks get an `HTMLElement`, not jQuery: use `renderChatMessageHTML` and DOM methods. Use `foundry.applications.*` (for example `foundry.applications.handlebars.getTemplate`), not the deprecated globals.
- Don't import Cyberpunk RED internals from `/systems/cyberpunk-red-core/modules/...`. Use Foundry hooks, libWrapper, and `game.cpr`; internal imports break when the system refactors.

## Design docs

`ROADMAP.md` lists what each piece of work is waiting on and the versions each release was verified with. Update it in the PR that changes a status.

Each feature's design spec is in `docs/superpowers/specs/` and its implementation plan in `docs/superpowers/plans/`. Read the spec for a rule before changing how it behaves.

## New homebrew rules

Open an issue before writing code. Link the rule's source and name its author, so the README can credit them. Describe rules in your own words. R. Talsorian Games' [Homebrew Content Policy](https://rtalsoriangames.com/homebrew-content-policy/) does not allow copying official rules text, and other homebrewers' text belongs to them.

## Bugs

Use the bug report form. Include your Foundry, Cyberpunk RED Core, module, and libWrapper versions, and any errors from the browser console (F12).

## License

By contributing, you agree that your contributions are licensed under the MIT License in `LICENSE`.
