import { type ChatRollProps, type Roll, useLocalize } from '@fumblevtt/sdk';
import { type Static, type TSchema, Type } from '@sinclair/typebox';
import { Value } from '@sinclair/typebox/value';

import { coreOutcome, creditLoss, excessCost, purchaseModifier, STEPS, TARGET } from './rules';

/** `Roll.data` is opaque JSON; only rolls made by this sheet have it. */
const CoreData = Type.Object({
  kind: Type.Literal('core'),
  modifier: Type.Integer(),
});
const DamageData = Type.Object({
  kind: Type.Union([Type.Literal('damage'), Type.Literal('protection')]),
  step: Type.Union(STEPS.map((step) => Type.Literal(step))),
  modifier: Type.Integer(),
  // Missing on rolls made before scale existed.
  scale: Type.Optional(Type.Integer()),
});
const PurchaseData = Type.Object({
  kind: Type.Literal('purchase'),
  credit: Type.Integer(),
  cost: Type.Integer(),
  modifier: Type.Integer(),
});

function dataOf<T extends TSchema>(schema: T, roll: Roll): Static<T> | null {
  const data: unknown = roll.data;
  return Value.Check(schema, data) ? data : null;
}

const signed = (value: number) => (value < 0 ? ` − ${-value}` : value > 0 ? ` + ${value}` : '');

/** Every rolled die; the ones the server dropped (bonus, penalty, L and H dice) are struck through. */
function Dice({ roll }: { roll: Roll }) {
  return (
    <span className="ew-chat__dice">
      {roll.dice.map((die, index) => (
        <span
          key={index}
          className={`ew-die ${roll.dropped?.includes(index) ? 'ew-die--dropped' : ''}`}
        >
          {die}
        </span>
      ))}
    </span>
  );
}

function RollBody({ roll }: { roll: Roll }) {
  const t = useLocalize();

  const core = dataOf(CoreData, roll);
  if (core) {
    const outcome = coreOutcome(roll.total, core.modifier);
    return (
      <>
        <p className="ew-chat__result">
          <Dice roll={roll} />
          {signed(core.modifier)} = <strong>{roll.total}</strong>{' '}
          <span className="ew-chat__target">{t('chat.versus', { target: TARGET })}</span>
        </p>
        <p className={`ew-outcome ew-outcome--${outcome}`}>{t(`outcome.${outcome}`)}</p>
      </>
    );
  }

  const purchase = dataOf(PurchaseData, roll);
  if (purchase) {
    const modifier = purchaseModifier(purchase);
    const outcome = coreOutcome(roll.total, modifier);
    const excess = excessCost(purchase.credit, purchase.cost);
    const loss = creditLoss(outcome, excess);
    return (
      <>
        <p className="ew-chat__result">
          <Dice roll={roll} />
          {signed(modifier)} = <strong>{roll.total}</strong>{' '}
          <span className="ew-chat__target">
            {t('chat.purchase', { credit: purchase.credit, cost: purchase.cost })}
          </span>
        </p>
        <p className={`ew-outcome ew-outcome--${outcome}`}>{t(`outcome.${outcome}`)}</p>
        <p className="ew-chat__note">
          {loss === null
            ? t('chat.purchaseFailed', { excess: excess + 1 })
            : t('chat.purchaseCost', { loss })}
        </p>
      </>
    );
  }

  const damage = dataOf(DamageData, roll);
  if (damage) {
    const scale = damage.scale ?? 1;
    return (
      <p className="ew-chat__result">
        <span className="ew-chat__step">
          {damage.step}
          {signed(damage.modifier)}
          {scale !== 1 && ` (${scale})`}
        </span>{' '}
        {roll.dice.length > 0 && <Dice roll={roll} />} ={' '}
        {/* Damage and protection are never negative. */}
        <strong>{Math.max(0, roll.total)}</strong>{' '}
        <span className="ew-chat__target">{t(`chat.${damage.kind}`)}</span>
      </p>
    );
  }

  return (
    <p className="ew-chat__result">
      {roll.formula} {roll.dice.length > 0 && <Dice roll={roll} />} = <strong>{roll.total}</strong>
    </p>
  );
}

export function EverywhenChatRoll({ roll }: ChatRollProps) {
  return (
    <div className="ew-chat">
      <p className="ew-chat__label">{roll.label}</p>
      <RollBody roll={roll} />
    </div>
  );
}
