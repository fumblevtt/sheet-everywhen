import { useState } from 'react';
import { useLocalize } from '@fumblevtt/sdk';

import {
  ATTRIBUTES,
  COMBAT,
  DIFFICULTIES,
  MAX_EXTRA_DICE,
  netDice,
  rollScale,
  SCALES,
  TARGET,
} from '../rules';
import type { AttributeKey, EverywhenSheetData } from '../schema';
import { signed, type AbilityRef, type Draft } from './fields';

const showModal = (dialog: HTMLDialogElement | null) => {
  if (dialog && !dialog.open) dialog.showModal();
};

const EXTRA_DICE = Array.from(
  { length: MAX_EXTRA_DICE * 2 + 1 },
  (_, index) => index - MAX_EXTRA_DICE,
);

export type CoreRoll = { label: string; modifier: number; net: number };

export function RollDialog({
  draft,
  data,
  onRoll,
  onCancel,
}: {
  draft: Draft;
  data: EverywhenSheetData;
  onRoll: (roll: CoreRoll) => void;
  onCancel: () => void;
}) {
  const t = useLocalize();
  const [attribute, setAttribute] = useState<AttributeKey | ''>(draft.attribute);
  const [ability, setAbility] = useState<AbilityRef>(draft.ability);
  const [difficulty, setDifficulty] = useState(0);
  const [extra, setExtra] = useState('');
  const [picked, setPicked] = useState(0);
  const [opposing, setOpposing] = useState(1);

  const abilities = [
    ...COMBAT.map((key) => ({
      ref: `combat:${key}` as const,
      label: t(`combat.${key}`),
      value: data.combat[key],
    })),
    ...data.careers.flatMap((career, index) =>
      career.name.trim()
        ? [{ ref: `career:${index}` as const, label: career.name.trim(), value: career.rank }]
        : [],
    ),
  ];
  const chosen = abilities.find((entry) => entry.ref === ability);
  const extraModifier = Math.trunc(Number(extra)) || 0;
  const parts = [
    ...(attribute
      ? [{ label: t(`attributes.${attribute}`), value: data.attributes[attribute] }]
      : []),
    ...(chosen ? [chosen] : []),
    ...(difficulty ? [{ label: t('dialog.difficulty'), value: difficulty }] : []),
    ...(extraModifier ? [{ label: t('dialog.other'), value: extraModifier }] : []),
  ];
  const modifier = parts.reduce((total, part) => total + part.value, 0);
  const scale = rollScale(
    data,
    attribute,
    COMBAT.find((key) => `combat:${key}` === ability),
  );
  const net = netDice(picked, scale, opposing);
  const label = [attribute && t(`attributes.${attribute}`), chosen?.label]
    .filter(Boolean)
    .join(' + ');

  return (
    <dialog
      ref={showModal}
      className="ew-dialog"
      aria-labelledby="ew-dialog-title"
      onClose={onCancel}
    >
      <form
        onSubmit={(event) => {
          event.preventDefault();
          onRoll({ label: label || t('dialog.title'), modifier, net });
        }}
      >
        <h2 id="ew-dialog-title">{label || t('dialog.title')}</h2>

        <div className="ew-dialog__grid">
          <label>
            {t('dialog.attribute')}
            <select
              value={attribute}
              onChange={(event) => {
                const value = event.currentTarget.value;
                setAttribute(ATTRIBUTES.find((key) => key === value) ?? '');
              }}
            >
              <option value="">—</option>
              {ATTRIBUTES.map((key) => (
                <option
                  key={key}
                  value={key}
                >
                  {t(`attributes.${key}`)} ({signed(data.attributes[key])})
                </option>
              ))}
            </select>
          </label>
          <label>
            {t('dialog.ability')}
            <select
              value={chosen ? ability : ''}
              onChange={(event) => {
                const value = event.currentTarget.value;
                setAbility(abilities.find((entry) => entry.ref === value)?.ref ?? '');
              }}
            >
              <option value="">—</option>
              {abilities.map((entry) => (
                <option
                  key={entry.ref}
                  value={entry.ref}
                >
                  {entry.label} ({signed(entry.value)})
                </option>
              ))}
            </select>
          </label>
          <label>
            {t('dialog.difficulty')}
            <select
              value={difficulty}
              onChange={(event) => setDifficulty(Number(event.currentTarget.value))}
            >
              {DIFFICULTIES.map(([key, value]) => (
                <option
                  key={key}
                  value={value}
                >
                  {t(`difficulty.${key}`)} ({signed(value)})
                </option>
              ))}
            </select>
          </label>
          <label>
            {t('dialog.opposingScale')}
            <select
              value={opposing}
              onChange={(event) => setOpposing(Number(event.currentTarget.value))}
            >
              {SCALES.map((value) => (
                <option
                  key={value}
                  value={value}
                >
                  {value}
                </option>
              ))}
            </select>
          </label>
          <label>
            {t('dialog.other')}
            <input
              type="number"
              inputMode="numeric"
              step={1}
              placeholder={t('dialog.otherPlaceholder')}
              value={extra}
              onChange={(event) => setExtra(event.currentTarget.value)}
            />
          </label>
        </div>

        <fieldset className="ew-dialog__dice">
          <legend>{t('dialog.extraDice')}</legend>
          {EXTRA_DICE.map((value) => (
            <label
              key={value}
              className={value < 0 ? 'ew-penalty' : value > 0 ? 'ew-bonus' : undefined}
            >
              <input
                type="radio"
                name="ew-extra-dice"
                checked={picked === value}
                onChange={() => setPicked(value)}
              />
              <span
                title={t(value < 0 ? 'dialog.penalty' : value > 0 ? 'dialog.bonus' : 'dialog.none')}
              >
                {value === 0 ? '0' : signed(value)}
              </span>
            </label>
          ))}
        </fieldset>

        {scale !== opposing && (
          <p className="ew-dialog__summary">
            {t('dialog.scaleDice', { scale, opposing, dice: signed(scale - opposing) })}
          </p>
        )}
        <p className="ew-dialog__summary">
          {t(
            net > 0 ? 'dialog.summaryBonus' : net < 0 ? 'dialog.summaryPenalty' : 'dialog.summary',
            {
              dice: 2 + Math.abs(net),
              modifier: signed(modifier),
              target: TARGET,
            },
          )}
        </p>

        <div className="ew-dialog__actions">
          <button
            type="button"
            onClick={onCancel}
          >
            {t('dialog.cancel')}
          </button>
          <button
            type="submit"
            className="ew-primary"
          >
            {t('dialog.roll')}
          </button>
        </div>
      </form>
    </dialog>
  );
}
