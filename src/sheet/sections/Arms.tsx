import { useLocalize } from '@fumblevtt/sdk';

import { parseDamage, type DamageRollData } from '../../rules';
import { Card, RollButton, TextInput, type SectionProps, type StartRoll } from '../fields';

type Data = SectionProps['data'];
export type RollDamage = (label: string, kind: DamageRollData['kind'], text: string) => void;

export function Arms({
  data,
  onChange,
  readOnly,
  startRoll,
  rollDamage,
}: SectionProps & { startRoll: StartRoll; rollDamage: RollDamage }) {
  const t = useLocalize();
  const setWeapon = (index: number, patch: Partial<Data['weapons'][number]>) =>
    onChange((sheet) => ({
      ...sheet,
      weapons: sheet.weapons.map((row, at) => (at === index ? { ...row, ...patch } : row)),
    }));
  const setArmour = (index: number, patch: Partial<Data['armour'][number]>) =>
    onChange((sheet) => ({
      ...sheet,
      armour: sheet.armour.map((row, at) => (at === index ? { ...row, ...patch } : row)),
    }));

  return (
    <>
      <Card
        title={t('weapons.title')}
        className="ew-arms"
      >
        <table>
          <thead>
            <tr>
              <th scope="col">{t('weapons.name')}</th>
              <th scope="col">{t('weapons.attack')}</th>
              <th scope="col">{t('weapons.damage')}</th>
              <th scope="col">{t('weapons.notes')}</th>
            </tr>
          </thead>
          <tbody>
            {data.weapons.map((weapon, index) => {
              const name = weapon.name.trim() || t('weapons.default', { n: index + 1 });
              const { attack } = weapon;
              return (
                <tr key={index}>
                  <td>
                    <TextInput
                      value={weapon.name}
                      disabled={readOnly}
                      label={t('weapons.nameLabel', { n: index + 1 })}
                      onChange={(value) => setWeapon(index, { name: value })}
                    />
                  </td>
                  <td>
                    <span className="ew-cell">
                      <select
                        value={attack}
                        disabled={readOnly}
                        aria-label={t('weapons.attackLabel', { name })}
                        onChange={(event) => {
                          const value = event.currentTarget.value;
                          setWeapon(index, {
                            attack: value === 'melee' || value === 'ranged' ? value : '',
                          });
                        }}
                      >
                        <option value="">—</option>
                        <option value="melee">{t('combat.melee')}</option>
                        <option value="ranged">{t('combat.ranged')}</option>
                      </select>
                      {attack && (
                        <RollButton
                          label={t('weapons.rollAttack', { name })}
                          disabled={readOnly}
                          onClick={() =>
                            startRoll({ attribute: 'agility', ability: `combat:${attack}` })
                          }
                        />
                      )}
                    </span>
                  </td>
                  <td>
                    <span className="ew-cell">
                      <TextInput
                        value={weapon.damage}
                        disabled={readOnly}
                        label={t('weapons.damageLabel', { name })}
                        onChange={(value) => setWeapon(index, { damage: value })}
                      />
                      {parseDamage(weapon.damage) && (
                        <RollButton
                          label={t('weapons.rollDamage', { name, formula: weapon.damage })}
                          disabled={readOnly}
                          onClick={() =>
                            rollDamage(t('roll.damage', { name }), 'damage', weapon.damage)
                          }
                        />
                      )}
                    </span>
                  </td>
                  <td>
                    <TextInput
                      value={weapon.notes}
                      disabled={readOnly}
                      label={t('weapons.notesLabel', { name })}
                      onChange={(value) => setWeapon(index, { notes: value })}
                    />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </Card>

      <Card
        title={t('armour.title')}
        className="ew-arms"
      >
        <table>
          <thead>
            <tr>
              <th scope="col">{t('armour.name')}</th>
              <th scope="col">{t('armour.protection')}</th>
              <th scope="col">{t('armour.notes')}</th>
            </tr>
          </thead>
          <tbody>
            {data.armour.map((armour, index) => {
              const name = armour.name.trim() || t('armour.default', { n: index + 1 });
              return (
                <tr key={index}>
                  <td>
                    <TextInput
                      value={armour.name}
                      disabled={readOnly}
                      label={t('armour.nameLabel', { n: index + 1 })}
                      onChange={(value) => setArmour(index, { name: value })}
                    />
                  </td>
                  <td>
                    <span className="ew-cell">
                      <TextInput
                        value={armour.protection}
                        disabled={readOnly}
                        label={t('armour.protectionLabel', { name })}
                        onChange={(value) => setArmour(index, { protection: value })}
                      />
                      {parseDamage(armour.protection) && (
                        <RollButton
                          label={t('armour.roll', { name, formula: armour.protection })}
                          disabled={readOnly}
                          onClick={() =>
                            rollDamage(
                              t('roll.protection', { name }),
                              'protection',
                              armour.protection,
                            )
                          }
                        />
                      )}
                    </span>
                  </td>
                  <td>
                    <TextInput
                      value={armour.notes}
                      disabled={readOnly}
                      label={t('armour.notesLabel', { name })}
                      onChange={(value) => setArmour(index, { notes: value })}
                    />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </Card>
    </>
  );
}
