import type { ReactNode } from 'react';
import { useLocalize } from '@fumblevtt/sdk';

import { ATTRIBUTES, COMBAT } from '../../rules';
import type { CombatKey, ScaleKey } from '../../schema';
import {
  Card,
  NumberInput,
  ScaleInput,
  type Draft,
  type SectionProps,
  type StartRoll,
} from '../fields';

/** Only these abilities have a scale; melee and ranged follow the attribute's. */
const isScaled = (key: string): key is ScaleKey =>
  key === 'initiative' || key === 'defence' || ATTRIBUTES.some((attribute) => attribute === key);

function RatingCard<K extends string>({
  title,
  keys,
  values,
  name,
  onSet,
  draft,
  data,
  onChange,
  startRoll,
  readOnly,
  children,
}: SectionProps & {
  title: string;
  keys: readonly K[];
  values: Record<K, number>;
  name: (key: K) => string;
  onSet: (key: K, value: number) => void;
  draft: (key: K) => Draft;
  startRoll: StartRoll;
  children?: ReactNode;
}) {
  const t = useLocalize();
  const setScale = (key: ScaleKey, value: number) =>
    onChange((sheet) => ({ ...sheet, scales: { ...sheet.scales, [key]: value } }));

  return (
    <Card
      title={title}
      className="ew-ratings"
    >
      <ul>
        {keys.map((key) => (
          <li key={key}>
            <button
              type="button"
              className="ew-test"
              disabled={readOnly}
              title={t('roll.open', { name: name(key) })}
              onClick={() => startRoll(draft(key))}
            >
              {name(key)}
            </button>
            <NumberInput
              className="ew-value"
              value={values[key]}
              min={-1}
              max={6}
              disabled={readOnly}
              label={name(key)}
              onChange={(value) => onSet(key, value)}
            />
            {isScaled(key) ? (
              <ScaleInput
                value={data.scales[key]}
                disabled={readOnly}
                label={t('scale.label', { name: name(key) })}
                onChange={(value) => setScale(key, value)}
              />
            ) : (
              <span className="ew-scale ew-scale--none" />
            )}
          </li>
        ))}
        {children}
      </ul>
    </Card>
  );
}

/** Combat abilities roll with agility, except initiative: the priority roll uses mind. */
const combatDraft = (key: CombatKey): Draft => ({
  attribute: key === 'initiative' ? 'mind' : 'agility',
  ability: `combat:${key}`,
});

export function Ratings({
  data,
  onChange,
  readOnly,
  startRoll,
}: SectionProps & { startRoll: StartRoll }) {
  const t = useLocalize();
  const section = { data, onChange, readOnly, startRoll };
  return (
    <>
      <RatingCard
        {...section}
        title={t('attributes.title')}
        keys={ATTRIBUTES}
        values={data.attributes}
        name={(key) => t(`attributes.${key}`)}
        onSet={(key, value) =>
          onChange((sheet) => ({ ...sheet, attributes: { ...sheet.attributes, [key]: value } }))
        }
        draft={(attribute) => ({ attribute, ability: '' })}
      />
      <RatingCard
        {...section}
        title={t('combat.title')}
        keys={COMBAT}
        values={data.combat}
        name={(key) => t(`combat.${key}`)}
        onSet={(key, value) =>
          onChange((sheet) => ({ ...sheet, combat: { ...sheet.combat, [key]: value } }))
        }
        draft={combatDraft}
      >
        <li className="ew-ratings__size">
          <span>{t('scale.size')}</span>
          <ScaleInput
            value={data.scales.size}
            disabled={readOnly}
            label={t('scale.sizeLabel')}
            onChange={(size) =>
              onChange((sheet) => ({ ...sheet, scales: { ...sheet.scales, size } }))
            }
          />
        </li>
      </RatingCard>
    </>
  );
}
