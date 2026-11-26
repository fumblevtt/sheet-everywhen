import { expect, test } from 'bun:test';
import { Value } from '@sinclair/typebox/value';

import { lifebloodMax, poolMax, resolveMax } from './rules';
import { createData, EverywhenSchema, getName, parse } from './schema';

test('a new hero has the name, 5 Hero Points and 10 lifeblood and resolve', () => {
  const data = createData('Aulius');
  expect(Value.Check(EverywhenSchema, data)).toBe(true);
  expect(getName(data)).toBe('Aulius');
  expect(data.heroPoints).toEqual({ career: -1, bonus: 0, current: 5 });
  expect(poolMax(data, 'heroPoints')).toBe(5);
  expect(poolMax(data, 'arcanePoints')).toBe(0);
  expect(data.scales.size).toBe(1);
  expect(data.lifeblood.scale).toBe(1);
  expect(data.careers).toHaveLength(6);
  expect(lifebloodMax(data)).toBe(10);
  expect(resolveMax(data)).toBe(10);
});

test('the maxima follow strength, mind and the bonus', () => {
  const data = parse({
    attributes: { strength: 2, mind: -1 },
    lifeblood: { bonus: 3 },
  });
  expect(lifebloodMax(data)).toBe(15);
  expect(resolveMax(data)).toBe(9);
});

test('parse turns partial, invalid and garbage data into valid sheets', () => {
  const partial = parse({
    name: 'Hero',
    attributes: { strength: 9, agility: 'lots' },
    weapons: [{ name: 'Sword', attack: 'magic' }],
  });
  expect(Value.Check(EverywhenSchema, partial)).toBe(true);
  expect(partial.name).toBe('Hero');
  expect(partial.weapons).toHaveLength(4);
  expect(partial.weapons[0]?.name).toBe('Sword');

  for (const garbage of [{}, null, undefined, 'hero', [1, 2], 42]) {
    expect(Value.Check(EverywhenSchema, parse(garbage))).toBe(true);
  }
});
