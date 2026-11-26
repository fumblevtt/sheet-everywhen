import { useLocalize } from '@fumblevtt/sdk';

import { creditBase, poolMax } from '../../rules';
import type { PoolKey } from '../../schema';
import { Card, NumberInput, type SectionProps } from '../fields';

const POOLS = [
  'heroPoints',
  'faithPoints',
  'arcanePoints',
  'psionicPoints',
] as const satisfies readonly PoolKey[];

type Pool = SectionProps['data'][PoolKey];

export function Pools({
  data,
  onChange,
  readOnly,
  onPurchase,
}: SectionProps & { onPurchase: () => void }) {
  const t = useLocalize();
  const setPool = (key: PoolKey, patch: Partial<Pool>) =>
    onChange((sheet) => ({ ...sheet, [key]: { ...sheet[key], ...patch } }));
  const careers = data.careers.flatMap((career, index) =>
    career.name.trim() ? [{ index, name: career.name.trim() }] : [],
  );
  const base = creditBase(data);

  return (
    <Card
      title={t('pools.title')}
      className="ew-pools"
    >
      {POOLS.map((key) => {
        const name = t(`pools.${key}`);
        const { current, career, bonus } = data[key];
        const max = poolMax(data, key);
        // Calamitous Failures can push Hero Points past the maximum.
        const pips = Math.max(max, current);
        return (
          <div
            key={key}
            className={`ew-pool ${pips === 0 ? 'ew-pool--empty' : ''}`}
          >
            <span className="ew-pool__name">{name}</span>
            <span
              className="ew-pool__count"
              title={t(`pools.formula.${key}`)}
            >
              <b>{current}</b>/{max}
            </span>
            <span
              className="ew-pips"
              role="group"
              aria-label={name}
            >
              {Array.from({ length: pips }, (_, index) => {
                const filled = index < current;
                return (
                  <button
                    key={index}
                    type="button"
                    className={`ew-pip ${filled ? 'ew-pip--on' : ''} ${index >= max ? 'ew-pip--extra' : ''}`}
                    disabled={readOnly}
                    aria-label={t('pools.setLabel', { name, n: index + 1 })}
                    aria-pressed={filled}
                    onClick={() =>
                      setPool(key, { current: current === index + 1 ? index : index + 1 })
                    }
                  />
                );
              })}
            </span>
            <span className="ew-pool__setup">
              {key !== 'heroPoints' && (
                <select
                  value={career}
                  disabled={readOnly}
                  aria-label={t('pools.careerLabel', { name })}
                  onChange={(event) => setPool(key, { career: Number(event.currentTarget.value) })}
                >
                  <option value={-1}>{t('pools.noCareer')}</option>
                  {careers.map((entry) => (
                    <option
                      key={entry.index}
                      value={entry.index}
                    >
                      {entry.name}
                    </option>
                  ))}
                </select>
              )}
              <label>
                {t('pools.bonus')}
                <NumberInput
                  value={bonus}
                  min={-10}
                  max={20}
                  disabled={readOnly}
                  label={t('pools.bonusLabel', { name })}
                  onChange={(value) => setPool(key, { bonus: value })}
                />
              </label>
            </span>
          </div>
        );
      })}

      <div className="ew-pool ew-credit">
        <span className="ew-pool__name">{t('credit.title')}</span>
        <NumberInput
          className="ew-value"
          value={data.credit}
          min={-10}
          max={30}
          disabled={readOnly}
          label={t('credit.title')}
          onChange={(credit) => onChange((sheet) => ({ ...sheet, credit }))}
        />
        <span className="ew-pool__setup">
          <button
            type="button"
            className="ew-chip"
            disabled={readOnly}
            title={t('credit.baseTitle')}
            onClick={() => onChange((sheet) => ({ ...sheet, credit: creditBase(sheet) }))}
          >
            {t('credit.base', { base })}
          </button>
          <button
            type="button"
            className="ew-chip"
            disabled={readOnly}
            onClick={onPurchase}
          >
            {t('credit.purchase')}
          </button>
        </span>
      </div>
    </Card>
  );
}
