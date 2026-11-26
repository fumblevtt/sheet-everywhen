import { useState } from 'react';
import { useLocalize } from '@fumblevtt/sdk';

import { excessCost, TARGET } from '../rules';
import { signed } from './fields';

const showModal = (dialog: HTMLDialogElement | null) => {
  if (dialog && !dialog.open) dialog.showModal();
};

export type Purchase = { item: string; cost: number; modifier: number };

/** Below the Credit Rating an item needs no roll; at or above it, roll 2d6 + CR − cost. */
export function PurchaseDialog({
  credit,
  onRoll,
  onCancel,
}: {
  credit: number;
  onRoll: (purchase: Purchase) => void;
  onCancel: () => void;
}) {
  const t = useLocalize();
  const [item, setItem] = useState('');
  const [cost, setCost] = useState(1);
  // Frugal (+1) and Spendthrift (−1) modify every Credit Rating roll.
  const [modifier, setModifier] = useState(0);
  const noRoll = cost < credit;

  return (
    <dialog
      ref={showModal}
      className="ew-dialog"
      aria-labelledby="ew-purchase-title"
      onClose={onCancel}
    >
      <form
        onSubmit={(event) => {
          event.preventDefault();
          if (noRoll) onCancel();
          else onRoll({ item: item.trim(), cost, modifier });
        }}
      >
        <h2 id="ew-purchase-title">{t('credit.purchaseTitle', { credit })}</h2>
        <div className="ew-dialog__grid">
          <label className="ew-dialog__wide">
            {t('credit.item')}
            <input
              type="text"
              value={item}
              onChange={(event) => setItem(event.currentTarget.value)}
            />
          </label>
          <label>
            {t('credit.cost')}
            <input
              type="number"
              inputMode="numeric"
              min={0}
              max={30}
              value={cost}
              onChange={(event) => setCost(Math.trunc(Number(event.currentTarget.value)) || 0)}
            />
          </label>
          <label>
            {t('dialog.other')}
            <input
              type="number"
              inputMode="numeric"
              value={modifier}
              onChange={(event) => setModifier(Math.trunc(Number(event.currentTarget.value)) || 0)}
            />
          </label>
        </div>
        <p className="ew-dialog__summary">
          {noRoll
            ? t('credit.noRoll')
            : t('credit.summary', {
                modifier: signed(credit - cost + modifier),
                target: TARGET,
                excess: excessCost(credit, cost),
              })}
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
            {noRoll ? t('credit.done') : t('dialog.roll')}
          </button>
        </div>
      </form>
    </dialog>
  );
}
