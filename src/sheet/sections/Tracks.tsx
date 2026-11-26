import { useState } from 'react';
import { useLocalize } from '@fumblevtt/sdk';

import {
  heal,
  lifebloodMax,
  rest,
  resolveMax,
  stabilise,
  takeDamage,
  trackMarks,
  type DamageKind,
  type Mark,
} from '../../rules';
import type { AttributeKey, EverywhenSheetData, Track } from '../../schema';
import { Card, NumberInput, ScaleInput, signed, type SectionProps } from '../fields';

const KINDS = ['fatigue', 'normal', 'lasting'] as const satisfies readonly DamageKind[];

function Boxes({ marks, className }: { marks: Mark[]; className: string }) {
  return (
    <span
      className={`ew-boxes ${className}`}
      aria-hidden="true"
    >
      {marks.map((mark, index) => (
        <span
          key={index}
          className={`ew-box ${mark ? `ew-box--${mark}` : ''}`}
        />
      ))}
    </span>
  );
}

function DamageTrack({
  name,
  track,
  max,
  attribute,
  data,
  setTrack,
  readOnly,
}: {
  name: 'lifeblood' | 'resolve';
  track: Track;
  max: number;
  /** The attribute added to 10 for the maximum. */
  attribute: AttributeKey;
  data: EverywhenSheetData;
  setTrack: (update: (track: Track, max: number) => Track) => void;
  readOnly: boolean;
}) {
  const t = useLocalize();
  const [amount, setAmount] = useState(1);
  const { boxes, critical, state, settled } = trackMarks(track, max);
  const title = t(`tracks.${name}`);

  return (
    <Card
      title={title}
      className={`ew-track ew-track--${state}`}
    >
      <div className="ew-track__max">
        <span
          className="ew-track__total"
          title={t('tracks.formula', {
            attribute: t(`attributes.${attribute}`),
            value: signed(data.attributes[attribute]),
            bonus: signed(track.bonus),
          })}
        >
          {max}
        </span>
        <label>
          {t('tracks.bonus')}
          <NumberInput
            value={track.bonus}
            min={-10}
            max={20}
            disabled={readOnly}
            label={t('tracks.bonusLabel', { name: title })}
            onChange={(bonus) => setTrack((current) => ({ ...current, bonus }))}
          />
        </label>
        <label>
          {t('scale.title')}
          <ScaleInput
            value={track.scale}
            disabled={readOnly}
            label={t('scale.label', { name: title })}
            onChange={(scale) => setTrack((current) => ({ ...current, scale }))}
          />
        </label>
      </div>

      <div
        className="ew-track__rows"
        role="img"
        aria-label={t('tracks.summary', {
          name: title,
          max,
          fatigue: settled.fatigue,
          normal: settled.normal,
          lasting: settled.lasting,
        })}
      >
        <Boxes
          marks={boxes}
          className="ew-boxes--main"
        />
        <span className="ew-track__critical">
          <small>{t('tracks.critical')}</small>
          <Boxes
            marks={critical}
            className="ew-boxes--critical"
          />
        </span>
      </div>

      <div className="ew-track__controls">
        {state !== 'fine' && (
          <span className={`ew-badge ew-badge--${state}`}>{t(`tracks.state.${state}`)}</span>
        )}
        {state === 'dying' && (
          <button
            type="button"
            className="ew-chip ew-chip--urgent"
            disabled={readOnly}
            title={t('tracks.stabiliseTitle')}
            onClick={() => setTrack(stabilise)}
          >
            {t('tracks.stabilise')}
          </button>
        )}
        <NumberInput
          className="ew-track__amount"
          value={amount}
          min={1}
          max={30}
          disabled={readOnly}
          label={t('tracks.amountLabel')}
          onChange={setAmount}
        />
        {KINDS.map((kind) => (
          <button
            key={kind}
            type="button"
            className={`ew-chip ew-chip--${kind}`}
            disabled={readOnly}
            title={t(`tracks.take.${kind}Title`)}
            onClick={() => setTrack((current, at) => takeDamage(current, at, kind, amount))}
          >
            <span
              className={`ew-box ew-box--${kind}`}
              aria-hidden="true"
            />
            {t(`tracks.take.${kind}`)}
          </button>
        ))}
        <button
          type="button"
          className="ew-chip"
          disabled={readOnly}
          title={t('tracks.healTitle')}
          onClick={() => setTrack((current, at) => heal(current, at, amount))}
        >
          {t('tracks.heal')}
        </button>
        <button
          type="button"
          className="ew-chip"
          disabled={readOnly}
          title={t('tracks.restTitle')}
          onClick={() => setTrack(rest)}
        >
          {t('tracks.rest')}
        </button>
      </div>
    </Card>
  );
}

export function Tracks({ data, onChange, readOnly }: SectionProps) {
  const tracks = [
    { name: 'lifeblood', max: lifebloodMax, attribute: 'strength' },
    { name: 'resolve', max: resolveMax, attribute: 'mind' },
  ] as const;

  return tracks.map(({ name, max, attribute }) => (
    <DamageTrack
      key={name}
      name={name}
      track={data[name]}
      max={max(data)}
      attribute={attribute}
      data={data}
      readOnly={readOnly}
      // The maximum is taken from the latest data, like the track.
      setTrack={(update) =>
        onChange((sheet: EverywhenSheetData) => ({
          ...sheet,
          [name]: update(sheet[name], max(sheet)),
        }))
      }
    />
  ));
}
