import { useState } from 'react';
import { type SheetProps, useLocalize } from '@fumblevtt/sdk';

import {
  coreFormula,
  coreOutcome,
  creditLoss,
  damageFormula,
  DIFFICULTIES,
  excessCost,
  parseDamage,
  purchaseModifier,
  STEPS,
  type CoreRollData,
  type DamageRollData,
  type PurchaseRollData,
} from '../rules';
import type { EverywhenSheetData } from '../schema';
import { NoteCard, signed, type Draft } from './fields';
import { PurchaseDialog, type Purchase } from './PurchaseDialog';
import { RollDialog, type CoreRoll } from './RollDialog';
import { Arms, type RollDamage } from './sections/Arms';
import { Careers } from './sections/Careers';
import { Pools } from './sections/Pools';
import { Ratings } from './sections/Ratings';
import { Tracks } from './sections/Tracks';

export function EverywhenSheet({ data, onChange, roll, readOnly }: SheetProps<EverywhenSheetData>) {
  const t = useLocalize();
  const [draft, setDraft] = useState<Draft | null>(null);
  const [purchasing, setPurchasing] = useState(false);
  const [rollError, setRollError] = useState('');

  async function attempt(what: string, run: () => Promise<unknown>) {
    setRollError('');
    try {
      await run();
    } catch (error) {
      setRollError(
        error instanceof Error
          ? t('error.rollWithReason', { what, reason: error.message })
          : t('error.roll', { what }),
      );
    }
  }

  const rollCore = ({ label, modifier, net }: CoreRoll) => {
    const rollData: CoreRollData = { kind: 'core', modifier };
    void attempt(label, () => roll({ formula: coreFormula(net, modifier), label, data: rollData }));
  };

  const rollDamage: RollDamage = (label, kind, text) => {
    const parsed = parseDamage(text);
    if (!parsed) return;
    const rollData: DamageRollData = { kind, ...parsed };
    void attempt(label, () =>
      roll({ formula: damageFormula(parsed.step, parsed.modifier), label, data: rollData }),
    );
  };

  /** A success spends the excess cost (one less on a Mighty Success); a failure leaves it to the player. */
  const rollPurchase = ({ item, cost, modifier }: Purchase) => {
    const credit = data.credit;
    const rollData: PurchaseRollData = { kind: 'purchase', credit, cost, modifier };
    const total = purchaseModifier(rollData);
    const label = item ? t('roll.purchaseItem', { item }) : t('roll.purchase');
    void attempt(label, async () => {
      const result = await roll({ formula: coreFormula(0, total), label, data: rollData });
      const loss = creditLoss(coreOutcome(result.total, total), excessCost(credit, cost));
      if (loss) onChange((sheet) => ({ ...sheet, credit: sheet.credit - loss }));
    });
  };

  const section = { data, onChange, readOnly };
  const note = (key: 'languages' | 'boons' | 'flaws' | 'temporaryFlaws' | 'gear' | 'notes') => ({
    title: t(`notes.${key}`),
    value: data[key],
    disabled: readOnly,
    onChange: (value: string) => onChange((sheet) => ({ ...sheet, [key]: value })),
  });

  return (
    <div className="ew-sheet">
      <article
        className="ew-page"
        aria-label={t('sheet.page', { page: 1 })}
      >
        <header className="ew-header">
          <span
            className="ew-wordmark"
            aria-hidden="true"
          >
            every<b>when</b>
          </span>
          <label className="ew-name">
            <span>{t('sheet.name')}</span>
            <input
              type="text"
              value={data.name}
              disabled={readOnly}
              onChange={(event) => {
                const name = event.currentTarget.value;
                onChange((sheet) => ({ ...sheet, name }));
              }}
            />
          </label>
        </header>

        <div className="ew-grid ew-grid--top">
          <Ratings
            {...section}
            startRoll={setDraft}
          />
          <Careers
            {...section}
            startRoll={setDraft}
          />
        </div>

        <Pools
          {...section}
          onPurchase={() => setPurchasing(true)}
        />

        <Tracks {...section} />

        <div className="ew-grid ew-grid--halves">
          <div className="ew-column">
            <NoteCard {...note('boons')} />
            <NoteCard {...note('flaws')} />
            <NoteCard {...note('temporaryFlaws')} />
            <NoteCard {...note('languages')} />
          </div>
          <div className="ew-column">
            <Arms
              {...section}
              startRoll={setDraft}
              rollDamage={rollDamage}
            />
            <NoteCard
              {...note('gear')}
              className="ew-grow"
            />
          </div>
        </div>

        <footer className="ew-reference">
          <ol aria-label={t('reference.difficulty')}>
            {DIFFICULTIES.map(([key, value]) => (
              <li key={key}>
                {t(`difficulty.${key}`)} <b>{signed(value)}</b>
              </li>
            ))}
          </ol>
          <ol aria-label={t('reference.damage')}>
            {STEPS.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </footer>
      </article>

      <article
        className="ew-page"
        aria-label={t('sheet.page', { page: 2 })}
      >
        <NoteCard
          {...note('notes')}
          className="ew-notes"
        />
      </article>

      {rollError && (
        <p
          className="ew-error"
          role="alert"
        >
          {rollError}
        </p>
      )}

      {purchasing && (
        <PurchaseDialog
          credit={data.credit}
          onRoll={(purchase) => {
            setPurchasing(false);
            rollPurchase(purchase);
          }}
          onCancel={() => setPurchasing(false)}
        />
      )}

      {draft && (
        <RollDialog
          draft={draft}
          data={data}
          onRoll={(core) => {
            setDraft(null);
            rollCore(core);
          }}
          onCancel={() => setDraft(null)}
        />
      )}
    </div>
  );
}
