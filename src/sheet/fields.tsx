import type { ReactNode } from 'react';
import type { SheetProps } from '@fumblevtt/sdk';

import type { AttributeKey, CombatKey, EverywhenSheetData } from '../schema';
import { DiceIcon } from './DiceIcon';

export type SectionProps = {
  data: EverywhenSheetData;
  onChange: SheetProps<EverywhenSheetData>['onChange'];
  readOnly: boolean;
};

/** What a core roll adds to the attribute: a combat ability or a career row. */
export type AbilityRef = `combat:${CombatKey}` | `career:${number}` | '';

/** The roll dialog's starting choices. */
export type Draft = { attribute: AttributeKey | ''; ability: AbilityRef };
export type StartRoll = (draft: Draft) => void;

export function Card({
  title,
  className,
  children,
}: {
  title: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section className={`ew-card ${className ?? ''}`}>
      <h2 className="ew-card__title">{title}</h2>
      {children}
    </section>
  );
}

type InputProps<T> = {
  value: T;
  onChange: (value: T) => void;
  disabled: boolean;
  label?: string;
  placeholder?: string;
};

export function TextInput({ value, onChange, disabled, label, placeholder }: InputProps<string>) {
  return (
    <input
      type="text"
      value={value}
      disabled={disabled}
      aria-label={label}
      placeholder={placeholder}
      onChange={(event) => onChange(event.currentTarget.value)}
    />
  );
}

export function TextArea({ value, onChange, disabled, label }: InputProps<string>) {
  return (
    <textarea
      value={value}
      disabled={disabled}
      aria-label={label}
      onChange={(event) => onChange(event.currentTarget.value)}
    />
  );
}

export function NumberInput({
  value,
  onChange,
  disabled,
  label,
  min,
  max,
  className,
}: InputProps<number> & { min: number; max: number; className?: string }) {
  return (
    <input
      type="number"
      inputMode="numeric"
      className={className}
      min={min}
      max={max}
      value={value}
      disabled={disabled}
      aria-label={label}
      onChange={(event) => {
        const parsed = Math.trunc(Number(event.currentTarget.value));
        onChange(Number.isFinite(parsed) ? Math.min(max, Math.max(min, parsed)) : 0);
      }}
    />
  );
}

/** A scale in brackets after a value, as the book writes it: 3 (2). Highlighted above 1. */
export function ScaleInput({ value, onChange, disabled, label }: InputProps<number>) {
  return (
    <span className={`ew-scale ${value === 1 ? '' : 'ew-scale--on'}`}>
      (
      <NumberInput
        value={value}
        min={0}
        max={6}
        disabled={disabled}
        label={label}
        onChange={onChange}
      />
      )
    </span>
  );
}

/** A labelled text area filling its card. */
export function NoteCard({
  title,
  value,
  onChange,
  disabled,
  className,
}: InputProps<string> & { title: string; className?: string }) {
  return (
    <Card
      title={title}
      className={`ew-note ${className ?? ''}`}
    >
      <TextArea
        value={value}
        onChange={onChange}
        disabled={disabled}
        label={title}
      />
    </Card>
  );
}

export function RollButton({
  label,
  disabled,
  onClick,
}: {
  label: string;
  disabled: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      className="ew-roll"
      disabled={disabled}
      title={label}
      onClick={onClick}
    >
      <span className="ew-sr-only">{label}</span>
      <DiceIcon />
    </button>
  );
}

export const signed = (value: number) => (value < 0 ? `−${-value}` : `+${value}`);
