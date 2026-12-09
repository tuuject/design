import { Field as BaseField } from '@base-ui/react/field';
import type { FieldOwnProps } from '@tuuject/koi-core';
import { cx } from '@tuuject/koi-react/styled-system/css';
import { type FieldSlot, field } from '@tuuject/koi-react/styled-system/recipes';
import { sizes } from '@tuuject/koi-tokens/dimensions';
import { type HTMLAttributes, useMemo } from 'react';
import { ErrorIcon } from '../icons.js';
import { useStrings } from '../strings.js';
import type { SlotClassNames } from '../types.js';
import { KoiFieldContext } from './context.js';
import { filled } from '../slot.js';

export interface FieldProps extends FieldOwnProps, Omit<HTMLAttributes<HTMLDivElement>, keyof FieldOwnProps | 'id'> {
  /** The control's id (the label points at it). Generated when omitted. */
  id?: string;
  classNames?: SlotClassNames<FieldSlot>;
}

/**
 * A form row: label, one control, error and help text, wired together by Base UI's Field.
 * Stack Fields with space-4 between them.
 */
export function Field({
  label,
  help,
  error,
  required,
  optional,
  optionalLabel,
  id,
  className,
  classNames,
  children,
  ...rest
}: FieldProps) {
  const s = field();
  const t = useStrings();
  const hasError = error != null && error !== false && error !== '';
  const ctx = useMemo(() => ({ id, required }), [id, required]);
  return (
    <KoiFieldContext.Provider value={ctx}>
      <BaseField.Root {...rest} invalid={hasError} className={cx(s.root, className)}>
        {label != null ? (
          <BaseField.Label className={cx(s.label, classNames?.label)}>
            {label}
            {required ? (
              <span className={cx(s.required, classNames?.required)} aria-hidden="true">
                {' '}
                *
              </span>
            ) : null}
            {optional ? (
              <span className={cx(s.optional, classNames?.optional)}>{optionalLabel ?? t.optional}</span>
            ) : null}
          </BaseField.Label>
        ) : null}
        {children}
        {hasError ? (
          <BaseField.Error match className={cx(s.error, classNames?.error)} render={<p />}>
            <ErrorIcon size={sizes['icon-xs']} />
            <span>{error}</span>
          </BaseField.Error>
        ) : null}
        {filled(help) ? (
          <BaseField.Description className={cx(s.help, classNames?.help)}>{help}</BaseField.Description>
        ) : null}
      </BaseField.Root>
    </KoiFieldContext.Provider>
  );
}
