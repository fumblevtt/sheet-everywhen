# Everywhen sheet for FumbleVTT

An [Everywhen](https://www.drivethrurpg.com/product/302567) hero sheet for
[FumbleVTT](https://github.com/fumblevtt/fumble), the self-hosted virtual tabletop. It tracks
attributes, combat abilities, careers, lifeblood and resolve, and rolls everything from the sheet
into the room's chat, including bonus and penalty dice, Mighty Successes and scale.

> [!NOTE]
> This is an unofficial, noncommercial fan creation. It is not published, approved or endorsed by
> Filigree Forge or Simon Washbourne. See [Legal](#legal).

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/preview-dark.webp">
  <img src="docs/preview-light.webp" alt="The Everywhen hero sheet in FumbleVTT">
</picture>

## Features

- Attributes, combat abilities, careers, boons and flaws, languages, weapons, armour, gear and notes.
- A roll dialog for every test: pick the attribute and the combat ability or career, the
  difficulty, other modifiers and bonus or penalty dice.
- The chat shows every die, strikes through the dropped ones and calls out Mighty Successes and
  automatic successes and failures.
- Lifeblood and resolve with fatigue, normal and lasting damage, short rests, healing and
  stabilising.
- Hero, Faith, Arcane and Psionic Points, linked to the careers that power them.
- Scale, and the optional Resources rules (Credit Rating and purchases).
- English and German.

## Installation

1. In your FumbleVTT room, open **Room management → Modules** (gamemasters and assistants).
2. Paste the link to this repository: `https://github.com/fumblevtt/sheet-everywhen`
3. Turn the module on. Players can now create Everywhen heroes.

To update, click _Update_ next to the module. Characters are kept when you remove the module and
open again once you reinstall it.

The module needs a FumbleVTT version whose dice formulas support keep highest and keep lowest
(`3d6kh2`, `2d6kl1`), which bonus and penalty dice and the L and H damage steps use.

## Using the sheet

- **Rolling:** click an attribute, a combat ability or a career's dice to open the roll dialog.
  Pick the attribute, the combat ability or career to add, the difficulty, any other modifier (such
  as the target's defence) and bonus or penalty dice. A Mighty Success is a natural 12 that would
  have succeeded anyway.
- **Initiative** opens a priority roll (mind + initiative). Melee and ranged default to agility.
- **Weapons:** the dice next to _Attack_ roll agility + melee or ranged. The dice next to _Damage_
  roll what is written there (`d6H+2`, `2d6L`, `d3`, `3`, …). Armour protection rolls the same way
  (`d6-2`) and never goes below 0.
- **Lifeblood and resolve** are 10 + strength or mind, plus a bonus for boons and flaws (Hard as
  Nails, Delicate, …). Enter the points and click _Fatigue_, _Normal_ or _Lasting_: lasting and
  normal damage fill from the left and spill into the critical boxes, fatigue fills from the right.
  - _Short rest_ clears fatigue and half the normal damage; the rest becomes lasting.
  - _Heal_ removes normal, then fatigue, then lasting damage.
  - _Stabilise_ appears on a dying track: all its damage becomes lasting and it stops worsening.
- **Careers and points:** star the current career, as the rules ask. Click a pip to set Hero, Faith,
  Arcane or Psionic Points. Calamitous Failures may take Hero Points past the maximum (dashed pips).
  Link Arcane, Faith and Psionic Points to the career that powers them to get their maximum
  (10 + rank, rank, 10 + mind + rank). Every pool has a bonus for boons and flaws such as Marked by
  Fate.
- **Scale** is the small (1) after attributes, initiative, defence, size, lifeblood and resolve. Set
  the opposing scale in the roll dialog; each step of difference is a bonus or penalty die. Weapons
  and armour accept the book's `d6 (2)`, and the chat shows the scale.
- **Credit Rating** (optional Resources rules): _Base_ resets it to mind + appeal + current career
  rank. _Purchase…_ needs no roll below the rating; otherwise it rolls 2d6 + CR − cost and takes the
  excess off on a success (one less on a Mighty Success). On a failure the chat says what it would
  have cost.

## Legal

Everywhen © Filigree Forge. Barbarians of Lemuria © Simon Washbourne. This module records the values
the Everywhen rules define. It does not reproduce the book's text, art or logo, nor the layout of
the official character sheet. Do not sell it or use it in commercial products.

The MIT license covers this module's source code only. It does not cover the Everywhen name or
rules, nor the bundled fonts and icons. [NOTICE.md](NOTICE.md) lists them with their licenses.

## Development

Requires [Bun](https://bun.sh) and a local checkout of FumbleVTT for the SDK.

```sh
bun install
(cd ../fumble/packages/sdk && bun link)
bun link @fumblevtt/sdk
bun run dev        # rebuilds dist/ on save
```

When FumbleVTT runs in development mode, administrators can link this folder in **Room management →
Modules** instead of a GitHub link. Changes show up on reload.

`bun run build`, `bun run typecheck` and `bun test` check everything. The built files in `dist/`
are committed, because FumbleVTT installs the module straight from GitHub: run `bun run build` and
commit `dist/` before releasing. See the [module SDK](https://github.com/fumblevtt/fumble/blob/main/packages/sdk/README.md)
for how modules work.

## License

[MIT](LICENSE), for the source code. See [Legal](#legal).
