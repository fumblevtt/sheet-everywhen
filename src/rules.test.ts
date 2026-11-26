import { describe, expect, test } from 'bun:test';

import {
  coreFormula,
  coreOutcome,
  creditBase,
  creditLoss,
  damageFormula,
  heal,
  netDice,
  parseDamage,
  poolMax,
  rest,
  rollScale,
  stabilise,
  STEPS,
  takeDamage,
  trackMarks,
} from './rules';
import { parse } from './schema';

const track = (fatigue = 0, normal = 0, lasting = 0) => ({
  bonus: 0,
  scale: 1,
  fatigue,
  normal,
  lasting,
});

describe('core roll', () => {
  test('bonus dice keep the highest two, penalty dice the lowest', () => {
    expect(coreFormula(0, 3)).toBe('2d6+3');
    expect(coreFormula(1, 0)).toBe('3d6kh2');
    expect(coreFormula(-2, -1)).toBe('4d6kl2-1');
  });

  test('9 or more succeeds; natural 12 and 2 are automatic', () => {
    expect(coreOutcome(9, 1)).toBe('success');
    expect(coreOutcome(8, 0)).toBe('failure');
    expect(coreOutcome(12, 0)).toBe('mighty');
    expect(coreOutcome(8, -4)).toBe('automaticSuccess');
    expect(coreOutcome(12, 10)).toBe('automaticFailure');
  });
});

describe('damage steps', () => {
  test('each step rolls the dice the server keeps', () => {
    expect(STEPS.map((step) => damageFormula(step, 0))).toEqual([
      '0',
      '1',
      '1d3',
      '2d6kl1',
      '1d6',
      '2d6kh1',
      '3d6kl2',
      '2d6',
      '3d6kh2',
      '4d6kl3',
      '3d6',
      '4d6kh3',
    ]);
    expect(damageFormula('d6H', 2)).toBe('2d6kh1+2');
    expect(damageFormula('d6', -2)).toBe('1d6-2');
    expect(damageFormula('0', 3)).toBe('0+3');
  });

  test('parses damage and protection as written', () => {
    expect(parseDamage('d6H+2')).toEqual({ step: 'd6H', modifier: 2, scale: 1 });
    expect(parseDamage('1d6 - 2')).toEqual({ step: 'd6', modifier: -2, scale: 1 });
    expect(parseDamage('2d6l')).toEqual({ step: '2d6L', modifier: 0, scale: 1 });
    expect(parseDamage('3')).toEqual({ step: '0', modifier: 3, scale: 1 });
    expect(parseDamage('1+1')).toEqual({ step: '1', modifier: 1, scale: 1 });
    expect(parseDamage('d6 (2)')).toEqual({ step: 'd6', modifier: 0, scale: 2 });
    expect(parseDamage('d6x2')).toBeNull();
    expect(parseDamage('d3x2')).toBeNull();
    expect(parseDamage('d6 (7)')).toBeNull();
    expect(parseDamage('d6+½ str')).toBeNull();
    expect(parseDamage('4d6')).toBeNull();
    expect(parseDamage('')).toBeNull();
  });
});

describe('damage track', () => {
  test('lasting, then normal from the left, fatigue from the right', () => {
    const { boxes, state } = trackMarks(track(2, 3, 2), 10);
    expect(boxes).toEqual([
      'lasting',
      'lasting',
      'normal',
      'normal',
      'normal',
      '',
      '',
      '',
      'fatigue',
      'fatigue',
    ]);
    expect(state).toBe('fine');
  });

  test('normal damage overwrites fatigue, then spills into the critical track', () => {
    const full = takeDamage(track(3, 5, 2), 10, 'normal', 1);
    expect(full).toEqual(track(2, 6, 2));
    const dying = takeDamage(full, 10, 'normal', 6);
    expect(dying).toEqual(track(0, 12, 2));
    const marks = trackMarks(dying, 10);
    expect(marks.critical).toEqual(['normal', 'normal', 'normal', 'normal', '']);
    expect(marks.state).toBe('dying');
    expect(trackMarks(takeDamage(dying, 10, 'normal', 9), 10).state).toBe('dead');
  });

  test('fatigue on a full track is ignored, and a full track means down', () => {
    const full = takeDamage(track(3, 7), 10, 'fatigue', 2);
    expect(full).toEqual(track(3, 7));
    expect(trackMarks(full, 10).state).toBe('down');
  });

  test('a short rest clears fatigue and half the normal damage, rounded up', () => {
    expect(rest(track(3, 5, 1), 10)).toEqual(track(0, 0, 3));
  });

  test('healing takes normal, then fatigue, then lasting', () => {
    expect(heal(track(2, 3, 2), 10, 6)).toEqual(track(0, 0, 1));
  });
});

describe('scale', () => {
  test('a roll uses the higher scale of its attribute and initiative or defence', () => {
    const data = parse({ scales: { mind: 2, initiative: 3, agility: 1 } });
    expect(rollScale(data, 'mind', 'initiative')).toBe(3);
    expect(rollScale(data, 'mind', 'melee')).toBe(2);
    expect(rollScale(data, '', undefined)).toBe(1);
  });

  test('the scale difference adds bonus or penalty dice', () => {
    expect(netDice(0, 3, 2)).toBe(1);
    expect(netDice(1, 1, 3)).toBe(-1);
    expect(netDice(3, 6, 0)).toBe(9);
    expect(netDice(-3, 0, 6)).toBe(-9);
  });
});

describe('credit rating', () => {
  test('starts at mind + appeal + the current career rank', () => {
    const data = parse({
      attributes: { mind: 1, appeal: 1 },
      careers: [{ name: 'Journalist', rank: 2 }],
      currentCareer: 0,
    });
    expect(creditBase(data)).toBe(4);
    expect(creditBase({ ...data, currentCareer: -1 })).toBe(2);
  });

  test('a success costs the excess, a Mighty Success one less, a failure nothing yet', () => {
    expect(creditLoss('success', 2)).toBe(2);
    expect(creditLoss('automaticSuccess', 2)).toBe(2);
    expect(creditLoss('mighty', 2)).toBe(1);
    expect(creditLoss('mighty', 0)).toBe(0);
    expect(creditLoss('failure', 2)).toBeNull();
  });
});

test('pool maximums follow the linked career and the bonus', () => {
  const data = parse({
    attributes: { mind: 2 },
    careers: [
      { name: 'Sorcerer', rank: 3 },
      { name: 'Priest', rank: 2 },
      { name: 'Psionic', rank: 1 },
    ],
    heroPoints: { bonus: 1 },
    arcanePoints: { career: 0, bonus: 2 },
    faithPoints: { career: 1 },
    psionicPoints: { career: 2 },
  });
  expect(poolMax(data, 'heroPoints')).toBe(6);
  expect(poolMax(data, 'arcanePoints')).toBe(15);
  expect(poolMax(data, 'faithPoints')).toBe(2);
  expect(poolMax(data, 'psionicPoints')).toBe(13);
  expect(
    poolMax({ ...data, faithPoints: { career: -1, bonus: 1, current: 0 } }, 'faithPoints'),
  ).toBe(1);
});

test('stabilising turns all damage lasting and stops the dying', () => {
  const dying = track(0, 12, 0);
  expect(trackMarks(dying, 10).state).toBe('dying');
  const stable = stabilise(dying, 10);
  expect(stable).toEqual(track(0, 0, 12));
  expect(trackMarks(stable, 10).state).toBe('stable');
});
