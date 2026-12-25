# Manual test checklist

Unit tests cover the rule math only. Everything that touches Foundry or Cyberpunk RED is checked here, in a live world. Run the whole list before a release and the relevant sections for a PR, and put the results in the PR description.

## Setup

- Foundry VTT v13, Cyberpunk RED Core at the version in `module.json` (`relationships.systems[0].compatibility.verified`), libWrapper, and this module. Pneuma's Combat Tools only for the Pneuma section.
- `npm run packs` with the world closed, then launch the world.
- An actor with an assault rifle (Autofire 4) and an SMG (Autofire 3), each with at least 25 rounds loaded, and a token to target.
- All three module settings off unless a step says otherwise.
- Browser console (F12) open. Any red error from `cpr-autofire-homebrew` fails the run.

Record the exact Foundry build and Cyberpunk RED version you tested; `module.json`'s `verified` fields should match them.

## 1. Load

- [ ] The world loads with no error notification from this module. The console shows no `cpr-autofire-homebrew` errors or deprecation warnings.
- [ ] Configure Settings lists the three settings with their names and hints.
- [ ] The **Autofire Homebrew Items** compendium opens and holds the Adjustable Gas Piston.

## 2. Full Blast prompt (sheet)

- [ ] Autofire attack with the assault rifle: the prompt shows the rounds loaded, **Full Blast (20 rounds)** and **Standard Autofire (10 rounds)**. Standard is the default.
- [ ] The prompt uses CPR's fonts and red block, light and dark.
- [ ] Closing the prompt cancels the attack. No ammo is spent.
- [ ] Standard Autofire: CPR's attack dialog and card are unchanged. 10 rounds are spent.
- [ ] Full Blast: the dialog and card titles read "(Full Blast)". 20 rounds are spent, hit or miss.
- [ ] With 15 rounds loaded, Full Blast is disabled and the prompt says it needs 20.
- [ ] A single-shot attack and an aimed shot show no prompt.

## 3. Full Blast damage

- [ ] The damage button on a Full Blast card has the tooltip "Roll Full Blast damage".
- [ ] Rolling it opens CPR's damage dialog with **Full Blast?** checked, below the multiplier.
- [ ] Changing the multiplier or another field keeps the checkbox and its state.
- [ ] The damage card shows "Full Blast! +1 per die (a + b)" above "Autofire! (xN)". The total is (a + b) x N plus other modifiers, where a and b are the raised dice. The breakdown lists "Full Blast (+1 per die)".
- [ ] A natural 6 stays 6 in the line and adds nothing.
- [ ] Unticking **Full Blast?** rolls standard Autofire damage, with no line and no modifier.
- [ ] Damage from a standard Autofire card: the checkbox shows unchecked. Ticking it rolls Full Blast damage.
- [ ] Two natural 6s: the card shows Critical Damage and applying damage adds the critical bonus.
- [ ] Applying damage to the target uses the card's total.

## 4. Settings

- [ ] **Allow dice results to be modified above 6** on: a natural 6 shows as 7 and adds 1 x N.
- [ ] **Count modified dice towards criticals** on: a natural 6 and a natural 5 give Critical Damage; the apply button adds the critical bonus. With it off, the same roll is not a critical.
- [ ] **Require the Adjustable Gas Piston** on: a weapon without the piston shows no prompt and its damage dialog has no **Full Blast?** checkbox. An old Full Blast card still rolls Full Blast damage.
- [ ] Install the piston from the compendium in the rifle (it takes no slot): the prompt and checkbox return for that weapon only.

## 5. Pneuma's Combat Tools

- [ ] A GM sees one warning if the installed Pneuma version differs from the verified one, and not again after a reload.
- [ ] An Autofire attack from Pneuma's token HUD shows the prompt and spends the Full Blast cost.
- [ ] Pneuma's attack card shows "(Full Blast)". Its damage button tooltip starts "Roll Full Blast damage".
- [ ] Clicking Pneuma's damage button rolls Full Blast damage at once; Shift-click opens CPR's damage dialog with **Full Blast?** checked.

## 6. Module off

- [ ] Disable the module and reload: existing Full Blast cards roll standard Autofire damage, with no errors.
