import type { AttributeKey, CombatKey, EverywhenSheetData, PoolKey, Track } from './schema';

export const ATTRIBUTES = [
  'strength',
  'agility',
  'mind',
  'appeal',
] as const satisfies readonly AttributeKey[];

export const COMBAT = [
  'initiative',
  'melee',
  'ranged',
  'defence',
] as const satisfies readonly CombatKey[];

/** The core roll succeeds on 9 or more. */
export const TARGET = 9;

export const DIFFICULTIES = [
  ['veryEasy', 2],
  ['easy', 1],
  ['moderate', 0],
  ['hard', -1],
  ['tough', -2],
  ['demanding', -4],
  ['formidable', -6],
  ['heroic', -8],
] as const;

/** Bonus (positive) or penalty (negative) dice the player can pick for a roll. */
export const MAX_EXTRA_DICE = 3;
/** Picked dice and scale together; the server rolls at most 100 dice. */
export const MAX_NET_DICE = 10;

export const SCALES = [0, 1, 2, 3, 4, 5, 6] as const;

/** Initiative and defence can be scaled; a roll uses the higher of its attribute's and ability's scale. */
export function rollScale(
  data: EverywhenSheetData,
  attribute: AttributeKey | '',
  combat: CombatKey | undefined,
): number {
  const scales = [
    ...(attribute ? [data.scales[attribute]] : []),
    ...(combat === 'initiative' || combat === 'defence' ? [data.scales[combat]] : []),
  ];
  return scales.length ? Math.max(...scales) : 1;
}

/** Each step of scale above the opposition is a bonus die, each step below a penalty die. */
export const netDice = (picked: number, scale: number, opposing: number) =>
  Math.min(MAX_NET_DICE, Math.max(-MAX_NET_DICE, picked + scale - opposing));

/** What rolls carry in `Roll.data`; the server totals the kept dice, the chat reads the outcome. */
export type CoreRollData = { kind: 'core'; modifier: number };
export type DamageRollData = {
  kind: 'damage' | 'protection';
  step: Step;
  modifier: number;
  scale: number;
};
/** A purchase with the optional Resources rules: 2d6 + Credit Rating − cost. */
export type PurchaseRollData = { kind: 'purchase'; credit: number; cost: number; modifier: number };

const constant = (value: number) => (value < 0 ? `${value}` : value > 0 ? `+${value}` : '');

/** 2d6 plus the extra dice: bonus dice keep the highest two, penalty dice the lowest two. */
export function coreFormula(net: number, modifier: number) {
  const keep = net > 0 ? 'kh2' : net < 0 ? 'kl2' : '';
  return `${2 + Math.abs(net)}d6${keep}${constant(modifier)}`;
}

export type Outcome = 'mighty' | 'automaticSuccess' | 'success' | 'failure' | 'automaticFailure';

/** A natural 12 always succeeds, and is a Mighty Success if it would have anyway; a natural 2 always fails. */
export function coreOutcome(total: number, modifier: number): Outcome {
  const natural = total - modifier;
  const success = total >= TARGET;
  if (natural === 12) return success ? 'mighty' : 'automaticSuccess';
  if (natural === 2) return 'automaticFailure';
  return success ? 'success' : 'failure';
}

export const isSuccess = (outcome: Outcome) =>
  outcome === 'mighty' || outcome === 'automaticSuccess' || outcome === 'success';

/** The damage level track; stepping up moves right. */
export const STEPS = [
  '0',
  '1',
  'd3',
  'd6L',
  'd6',
  'd6H',
  '2d6L',
  '2d6',
  '2d6H',
  '3d6L',
  '3d6',
  '3d6H',
] as const;

export type Step = (typeof STEPS)[number];

/** L keeps the lowest dice of one extra d6, H the highest. */
const STEP_FORMULAS: Record<Step, string> = {
  '0': '0',
  '1': '1',
  d3: '1d3',
  d6L: '2d6kl1',
  d6: '1d6',
  d6H: '2d6kh1',
  '2d6L': '3d6kl2',
  '2d6': '2d6',
  '2d6H': '3d6kh2',
  '3d6L': '4d6kl3',
  '3d6': '3d6',
  '3d6H': '4d6kh3',
};

export const damageFormula = (step: Step, modifier: number) =>
  `${STEP_FORMULAS[step]}${constant(modifier)}`;

const EXPRESSION = /^(\d*d[36][lh]?|\d+)([+-]\d+)?(?:\(([0-6])\))?$/i;

/**
 * Weapon damage or armour protection as written: 'd6H+2', '2d6L', 'd6-2', 'd3', '3',
 * and a scale in brackets as in the book's tables: 'd6 (2)'.
 */
export function parseDamage(text: string): { step: Step; modifier: number; scale: number } | null {
  const match = EXPRESSION.exec(text.replace(/\s+/g, ''));
  const head = match?.[1]?.toLowerCase();
  if (!match || !head) return null;
  const modifier = Number(match[2] ?? 0);
  const scale = Number(match[3] ?? 1);
  if (/^\d+$/.test(head)) {
    const value = Number(head);
    return value === 1
      ? { step: '1', modifier, scale }
      : { step: '0', modifier: modifier + value, scale };
  }
  const step = STEPS.find((candidate) => candidate.toLowerCase() === head.replace(/^1d/, 'd'));
  return step ? { step, modifier, scale } : null;
}

/** Mind + appeal + the current career's rank. */
export const creditBase = (data: EverywhenSheetData) =>
  data.attributes.mind + data.attributes.appeal + (data.careers[data.currentCareer]?.rank ?? 0);

/** How much the cost exceeds the Credit Rating; below it, no roll is needed. */
export const excessCost = (credit: number, cost: number) => Math.max(0, cost - credit);

export const purchaseModifier = ({ credit, cost, modifier }: PurchaseRollData) =>
  credit - cost + modifier;

/** The Credit Rating a purchase costs, or null when the hero can't have it as rolled. */
export function creditLoss(outcome: Outcome, excess: number): number | null {
  if (outcome === 'mighty') return Math.max(0, excess - 1);
  return isSuccess(outcome) ? excess : null;
}

/**
 * Hero Points start at 5; the career-powered pools need a linked career row: Arcane Points are
 * 10 + rank, Faith Points the rank, Psionic Points 10 + mind + rank. Boons and flaws add the bonus.
 */
export function poolMax(data: EverywhenSheetData, key: PoolKey): number {
  const pool = data[key];
  const rank = data.careers[pool.career]?.rank;
  const base =
    key === 'heroPoints'
      ? 5
      : rank === undefined
        ? 0
        : key === 'arcanePoints'
          ? 10 + rank
          : key === 'faithPoints'
            ? rank
            : 10 + data.attributes.mind + rank;
  return Math.max(0, base + pool.bonus);
}

/** Five boxes for every hero and rival; filling them all is death. */
export const CRITICAL_BOXES = 5;

export type Mark = '' | 'fatigue' | 'normal' | 'lasting';
export type DamageKind = Exclude<Mark, ''>;
export type TrackState = 'fine' | 'down' | 'dying' | 'stable' | 'dead';

export const lifebloodMax = (data: EverywhenSheetData) =>
  Math.max(1, 10 + data.attributes.strength + data.lifeblood.bonus);

export const resolveMax = (data: EverywhenSheetData) =>
  Math.max(1, 10 + data.attributes.mind + data.resolve.bonus);

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/**
 * Lasting then normal damage fill the track from the left and spill into the critical track;
 * fatigue fills the empty boxes from the right, so normal damage overwrites it.
 */
function settle(track: Track, max: number): Track {
  const lasting = clamp(track.lasting, 0, max + CRITICAL_BOXES);
  const normal = clamp(track.normal, 0, max + CRITICAL_BOXES - lasting);
  const fatigue = clamp(track.fatigue, 0, Math.max(0, max - lasting - normal));
  return { ...track, lasting, normal, fatigue };
}

/** Lasting damage dealt directly strikes through the leftmost X and adds an X: one more mark either way. */
export const takeDamage = (track: Track, max: number, kind: DamageKind, amount: number) =>
  settle({ ...track, [kind]: track[kind] + amount }, max);

/** Heals normal damage first, then fatigue, then lasting. */
export function heal(track: Track, max: number, amount: number): Track {
  const settled = settle(track, max);
  const normal = Math.min(settled.normal, amount);
  const fatigue = Math.min(settled.fatigue, amount - normal);
  const lasting = Math.min(settled.lasting, amount - normal - fatigue);
  return {
    ...settled,
    normal: settled.normal - normal,
    fatigue: settled.fatigue - fatigue,
    lasting: settled.lasting - lasting,
  };
}

/** After a short rest: all fatigue and half the normal damage (rounded up) go, the rest lasts. */
export function rest(track: Track, max: number): Track {
  const settled = settle(track, max);
  return {
    ...settled,
    fatigue: 0,
    normal: 0,
    lasting: settled.lasting + Math.floor(settled.normal / 2),
  };
}

/** Once stabilised, all damage on both tracks becomes lasting; it no longer worsens each round. */
export function stabilise(track: Track, max: number): Track {
  const settled = settle(track, max);
  return {
    ...settled,
    fatigue: 0,
    normal: 0,
    lasting: settled.lasting + settled.normal + settled.fatigue,
  };
}

export function trackMarks(track: Track, max: number) {
  const settled = settle(track, max);
  const wounds: Mark[] = [
    ...Array<Mark>(settled.lasting).fill('lasting'),
    ...Array<Mark>(settled.normal).fill('normal'),
  ];
  const boxes = Array.from(
    { length: max },
    (_, index): Mark => wounds[index] ?? (index >= max - settled.fatigue ? 'fatigue' : ''),
  );
  const critical = Array.from({ length: CRITICAL_BOXES }, (_, index) => wounds[max + index] ?? '');
  const taken = wounds.length + settled.fatigue;
  const state: TrackState =
    wounds.length >= max + CRITICAL_BOXES
      ? 'dead'
      : wounds.length > max
        ? settled.normal > 0
          ? 'dying'
          : 'stable'
        : taken >= max
          ? 'down'
          : 'fine';
  return { boxes, critical, state, settled };
}
