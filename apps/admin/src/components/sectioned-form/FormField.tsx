import { Field, type FieldProps } from '@tuuject/koi-react/field';
import { css, cx } from '@tuuject/koi-react/styled-system/css';
import { useCallback } from 'react';
import { get, useFormState } from 'react-hook-form';
import { usePageOutline, usePageSectionId } from '../sectioned-page/context';

export interface FormFieldProps extends Omit<FieldProps, 'label' | 'error'> {
  /** The value's react-hook-form path, as given to `register` or `Controller`. */
  name: string;
  /** Labels the control, and names the field in the change summary. */
  label: string;
  /** The control labels itself (Checkbox): don't repeat the label above it. */
  inlineLabel?: boolean;
  /**
   * Error text by react-hook-form error type: a built-in rule (`required`) or a key of a `validate` object whose
   * validators only return true or false. Worked out when rendering, so an error already on screen follows a language
   * switch; a validator's own string message is shown when no entry matches.
   */
  errorMessages?: Readonly<Record<string, string>>;
}

/**
 * A Field that the SectionedForm knows about: it is counted when its value changes, listed in the change summary,
 * and can be scrolled to and highlighted. The error comes from react-hook-form by `name`.
 */
export function FormField({ name, label, inlineLabel, errorMessages, className, ...rest }: FormFieldProps) {
  const outline = usePageOutline();
  const sectionId = usePageSectionId();
  // Scoped to this field, so typing elsewhere doesn't re-render it.
  const { errors } = useFormState({ name });
  // react-hook-form types `get()` through the form's field values; the path is dynamic here, so narrow it.
  const fieldError = get(errors, name) as { type?: unknown; message?: unknown } | undefined;
  const byType = typeof fieldError?.type === 'string' ? errorMessages?.[fieldError.type] : undefined;
  const error = byType ?? fieldError?.message;
  const register = useCallback(
    (el: HTMLDivElement) => outline.registerTarget(name, label, sectionId, el),
    [outline, name, label, sectionId],
  );

  return (
    <div
      ref={register}
      data-page-target={name}
      // Takes focus itself only when jumped to by touch (see PageOutline.goToTarget); the control inside keeps Tab.
      tabIndex={-1}
      className={cx(
        css({
          // The highlight bleeds 12px around the field into the 16px gap, without moving anything.
          margin: '-3',
          padding: '3',
          borderRadius: 'panel',
          outline: 'none',
          transitionProperty: 'background-color',
          transitionDuration: 'fast',
          '&[data-flash]': { bg: 'highlight' },
        }),
        className,
      )}
    >
      <Field {...rest} label={inlineLabel ? undefined : label} error={typeof error === 'string' ? error : undefined} />
    </div>
  );
}

/**
 * Stands in for the FormFields of a part that is hidden right now (a group behind a switch that is off). Renders
 * nothing visible, but keeps their labels current: if a hidden field still holds an unsaved value, the change
 * summary names it in the language the page is in now, not the one it was in when the field was hidden. Keyed by
 * react-hook-form path; render it inside the same PageSection, in place of the hidden fields.
 */
export function HiddenFormFields({ labels }: { labels: Readonly<Record<string, string>> }) {
  return (
    <>
      {Object.entries(labels).map(([name, label]) => (
        <HiddenFormField key={name} name={name} label={label} />
      ))}
    </>
  );
}

function HiddenFormField({ name, label }: { name: string; label: string }) {
  const outline = usePageOutline();
  const sectionId = usePageSectionId();
  const declare = useCallback(() => outline.declareTarget(name, label, sectionId), [outline, name, label, sectionId]);
  return <span ref={declare} hidden />;
}
