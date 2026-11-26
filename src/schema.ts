import { Type, type Static, type TSchema } from '@sinclair/typebox';
import { Value } from '@sinclair/typebox/value';

const text = () => Type.String({ default: '' });
/** Attributes and combat abilities: −1 is the lowest a hero may buy down to, 6 is mythic. */
const rating = () => Type.Integer({ minimum: -1, maximum: 6, default: 0 });
const count = () => Type.Integer({ minimum: 0, maximum: 99, default: 0 });
/** Scale 1 is human; 0 is tiny, 2 and up are vehicles, giants and superheroes. */
const scale = () => Type.Integer({ minimum: 0, maximum: 6, default: 1 });
const bonus = () => Type.Integer({ minimum: -10, maximum: 20, default: 0 });
/** Fixed-length rows, as printed on the sheet. */
const rows = <T extends TSchema>(item: T, length: number) =>
  Type.Array(item, {
    minItems: length,
    maxItems: length,
    default: Array.from({ length }, () => Value.Create(item)),
  });

/** Damage counts; the boxes they fill follow from the maximum, see `trackMarks`. */
const TrackSchema = Type.Object({
  /** Boons and flaws such as Hard as Nails (+3) or Delicate (−2). */
  bonus: bonus(),
  scale: scale(),
  fatigue: count(),
  normal: count(),
  lasting: count(),
});
/** The maximum follows from the linked career and the bonus, see `poolMax`. */
const pool = (current = 0) =>
  Type.Object(
    {
      /** The career row powering Arcane, Faith or Psionic Points, −1 for none. */
      career: Type.Integer({ minimum: -1, maximum: 5 }),
      /** Boons and flaws such as Marked by Fate (+1) or Power of the Void (+2). */
      bonus: bonus(),
      current: count(),
    },
    { default: { career: -1, bonus: 0, current } },
  );

export const EverywhenSchema = Type.Object({
  name: text(),
  attributes: Type.Object({
    strength: rating(),
    agility: rating(),
    mind: rating(),
    appeal: rating(),
  }),
  combat: Type.Object({
    initiative: rating(),
    melee: rating(),
    ranged: rating(),
    defence: rating(),
  }),
  scales: Type.Object({
    strength: scale(),
    agility: scale(),
    mind: scale(),
    appeal: scale(),
    initiative: scale(),
    defence: scale(),
    size: scale(),
  }),
  careers: rows(
    Type.Object({ name: text(), rank: Type.Integer({ minimum: 0, maximum: 6, default: 0 }) }),
    6,
  ),
  /** The row marked as the hero's current career, −1 for none. */
  currentCareer: Type.Integer({ minimum: -1, maximum: 5, default: -1 }),
  lifeblood: TrackSchema,
  resolve: TrackSchema,
  heroPoints: pool(5),
  faithPoints: pool(),
  arcanePoints: pool(),
  psionicPoints: pool(),
  /** Optional Resources rules; starts at `creditBase`. */
  credit: Type.Integer({ minimum: -10, maximum: 30, default: 0 }),
  languages: text(),
  boons: text(),
  flaws: text(),
  temporaryFlaws: text(),
  weapons: rows(
    Type.Object({
      name: text(),
      attack: Type.Union([Type.Literal(''), Type.Literal('melee'), Type.Literal('ranged')], {
        default: '',
      }),
      /** As written, e.g. 'd6H+2'; see `parseDamage`. */
      damage: text(),
      notes: text(),
    }),
    4,
  ),
  armour: rows(Type.Object({ name: text(), protection: text(), notes: text() }), 3),
  gear: text(),
  notes: text(),
});

export type EverywhenSheetData = Static<typeof EverywhenSchema>;
export type AttributeKey = keyof EverywhenSheetData['attributes'];
export type CombatKey = keyof EverywhenSheetData['combat'];
export type Track = Static<typeof TrackSchema>;
export type ScaleKey = keyof EverywhenSheetData['scales'];
export type PoolKey = 'heroPoints' | 'faithPoints' | 'arcanePoints' | 'psionicPoints';

export const parse = (raw: unknown): EverywhenSheetData => Value.Cast(EverywhenSchema, raw ?? {});

export function createData(name: string): EverywhenSheetData {
  return { ...parse({}), name };
}

export const getName = (data: EverywhenSheetData) => data.name;
