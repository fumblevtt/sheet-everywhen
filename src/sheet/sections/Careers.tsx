import { useLocalize } from '@fumblevtt/sdk';

import {
  Card,
  NumberInput,
  RollButton,
  TextInput,
  type SectionProps,
  type StartRoll,
} from '../fields';

export function Careers({
  data,
  onChange,
  readOnly,
  startRoll,
}: SectionProps & { startRoll: StartRoll }) {
  const t = useLocalize();
  const setCareer = (index: number, patch: Partial<SectionProps['data']['careers'][number]>) =>
    onChange((sheet) => ({
      ...sheet,
      careers: sheet.careers.map((career, at) => (at === index ? { ...career, ...patch } : career)),
    }));

  return (
    <Card
      title={t('careers.title')}
      className="ew-careers"
    >
      <ul>
        {data.careers.map((career, index) => {
          const current = data.currentCareer === index;
          const name = career.name.trim() || t('careers.default', { n: index + 1 });
          return (
            <li
              key={index}
              className={current ? 'ew-careers__current' : undefined}
            >
              <button
                type="button"
                className="ew-star"
                aria-pressed={current}
                disabled={readOnly}
                title={t('careers.current')}
                onClick={() =>
                  onChange((sheet) => ({ ...sheet, currentCareer: current ? -1 : index }))
                }
              >
                <span className="ew-sr-only">{t('careers.currentLabel', { name })}</span>
              </button>
              <TextInput
                value={career.name}
                disabled={readOnly}
                label={t('careers.nameLabel', { n: index + 1 })}
                placeholder={t('careers.default', { n: index + 1 })}
                onChange={(value) => setCareer(index, { name: value })}
              />
              <RollButton
                label={t('roll.open', { name })}
                disabled={readOnly || !career.name.trim()}
                onClick={() => startRoll({ attribute: 'mind', ability: `career:${index}` })}
              />
              <NumberInput
                className="ew-value"
                value={career.rank}
                min={0}
                max={6}
                disabled={readOnly}
                label={t('careers.rankLabel', { name })}
                onChange={(rank) => setCareer(index, { rank })}
              />
            </li>
          );
        })}
      </ul>
    </Card>
  );
}
