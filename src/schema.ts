import { Type, type Static, type TSchema } from '@sinclair/typebox';
import { Value } from '@sinclair/typebox/value';

const text = () => Type.String({ default: '' });
const rating = () => Type.Integer({ minimum: -1, maximum: 6, default: 0 });
const count = () => Type.Integer({ minimum: 0, maximum: 99, default: 0 });
const scale = () => Type.Integer({ minimum: 0, maximum: 6, default: 1 });
const bonus = () => Type.Integer({ minimum: -10, maximum: 20, default: 0 });
/** Fixed-length rows, as printed on the sheet. */
const rows = <T extends TSchema>(item: T, length: number) =>
  Type.Array(item, {
    minItems: length,
    maxItems: length,
    default: Array.from({ length }, () => Value.Create(item)),
  });

const TrackSchema = Type.Object({
  bonus: bonus(),
  scale: scale(),
  fatigue: count(),
  normal: count(),
  lasting: count(),
});
const pool = (current = 0) =>
  Type.Object(
    {
      career: Type.Integer({ minimum: -1, maximum: 5 }),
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
  currentCareer: Type.Integer({ minimum: -1, maximum: 5, default: -1 }),
  lifeblood: TrackSchema,
  resolve: TrackSchema,
  heroPoints: pool(5),
  faithPoints: pool(),
  arcanePoints: pool(),
  psionicPoints: pool(),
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
