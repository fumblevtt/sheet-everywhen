# sheet-everywhen

An unofficial, fan-made [Everywhen](https://www.drivethrurpg.com/product/302567) hero sheet module for
[fumblevtt](https://github.com/johannes-z/excali-vtt). Not affiliated with Filigree Forge or Simon Washbourne.
See `NOTICE.md`.

Needs a fumblevtt server whose dice formulas support keep highest/lowest (`3d6kh2`, `2d6kl1`):
bonus and penalty dice and the L and H damage steps are rolled that way.

## Develop

```sh
bun install
# link the SDK from a local fumblevtt checkout:
(cd ../fumblevtt/packages/sdk && bun link)
bun link @fumblevtt/sdk
bun run dev        # rebuilds dist/ on save
```

In a fumblevtt room (development mode, administrators), link this folder with the local folder
link instead of a GitHub link. Changes show up on reload.

`bun run build`, `bun run typecheck` and `bun test` check everything.

## Install in fumblevtt

Paste this repository's GitHub link into the room's Modules tab. The built files in `dist/` are
committed, so run `bun run build` and commit `dist/` before releasing.

## Using the sheet

- Click an attribute, combat ability or a career's dice to open the roll dialog. Pick the attribute,
  the combat ability or career to add, the difficulty, any other modifier (such as the target's
  defence) and bonus or penalty dice. The chat shows every die, strikes through the dropped ones and
  calls Mighty Successes (natural 12 that would have succeeded anyway) and automatic results.
- Initiative opens a priority roll (mind + initiative); melee and ranged default to agility.
- Weapons: the dice next to Attack rolls agility + melee or ranged, the dice next to Damage rolls what
  is written there (`d6H+2`, `2d6L`, `d3`, `3`…). Armour protection rolls the same way (`d6-2`) and
  never goes below 0.
- Lifeblood and resolve are 10 + strength or mind, plus a bonus for boons and flaws (Hard as Nails,
  Delicate…). Enter the points and click Fatigue, Normal or Lasting: lasting and normal damage fill
  from the left and spill into the critical boxes, fatigue fills from the right. _Short rest_ clears
  fatigue and half the normal damage; the rest becomes lasting. _Heal_ removes normal, then fatigue,
  then lasting damage.
- Star the current career, as the rules ask. Click a pip to set Hero, Faith, Arcane or Psionic
  Points; Calamitous Failures may take Hero Points past the maximum (dashed pips). Link Arcane, Faith
  and Psionic Points to the career row that powers them for their maximum (10 + rank, rank,
  10 + mind + rank); every pool has a bonus for boons and flaws such as Marked by Fate.
- Scale: the small (1) after attributes, initiative, defence, size, lifeblood and resolve. Set the
  opposing scale in the roll dialog; each step of difference is a bonus or penalty die. Weapons and
  armour accept the book's `d6 (2)`; the scale shows in the chat.
- Credit Rating (optional Resources rules): _Base_ resets it to mind + appeal + current career rank.
  _Purchase…_ needs no roll below the rating; otherwise it rolls 2d6 + CR − cost and takes the excess
  off on a success (one less on a Mighty Success). On a failure the chat says what it would cost.
- _Stabilise_ appears on a dying track: all its damage becomes lasting and it stops worsening.
