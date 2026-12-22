import { css } from '@tuuject/koi-react/styled-system/css';
import { type FormEvent, type ReactNode, useId, useRef, useState, useSyncExternalStore } from 'react';
import {
  type FieldValues,
  FormProvider,
  get,
  type Path,
  type PathValue,
  type UseFormReturn,
  useFormState,
} from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { errorMessage } from '../../lib/errors';
import { PageOutline } from '../sectioned-page/outline';
import { SectionedPage } from '../sectioned-page/SectionedPage';
import { changedPaths, collectMarks } from './changes';
import { FormActionBar } from './FormActionBar';
import { ChangedDot, InvalidMark } from './markers';

export interface SectionedFormProps<T extends FieldValues> {
  /** The page's own `useForm()`. Pass `shouldFocusError: false`: the form moves to the first error itself. */
  form: UseFormReturn<T>;
  /**
   * Persists valid values. Resolve with what the server stored: it becomes the new baseline. Reject to keep every
   * edit as it is; the bar then says why (`errorMessage`: an `ApiError` code's text, or the Error's message).
   */
  onSubmit: (values: T) => Promise<T>;
  /** PageSections. */
  children: ReactNode;
  /** Defaults to Save in the current language. */
  submitLabel?: string;
  /** Offer Discard changes, which resets every field to the baseline after a confirmation. Default true. */
  discardable?: boolean;
}

/**
 * A long form on the SectionedPage skeleton: the sticky section list, the scrollspy and the floating action bar,
 * plus everything react-hook-form adds — a bar that counts unsaved fields and lists them by name (never their
 * values, so a changed API key stays hidden), and a save flow that keeps edits on failure and rebases on the
 * server's copy on success. All form state stays in react-hook-form: dirty means `dirtyFields` (against
 * `defaultValues`, the last loaded or saved values), errors mean `errors`; this component only maps them onto the
 * sections and fields it knows about.
 *
 * Use it for a page whose values are one react-hook-form form saved as a unit. A page with other state uses
 * SectionedPage directly; never both in one file.
 */
export function SectionedForm<T extends FieldValues>({
  form,
  onSubmit,
  children,
  submitLabel,
  discardable = true,
}: SectionedFormProps<T>) {
  const { t } = useTranslation();
  const [outline] = useState(() => new PageOutline());
  const formId = useId();
  const { dirtyFields, errors, isSubmitting, isSubmitSuccessful, disabled } = useFormState({ control: form.control });
  const { sections, targets } = useSyncExternalStore(outline.subscribe, outline.getStructure);
  // react-hook-form puts register()ed values back into the DOM only when the component that called register
  // re-renders after reset() (after a save, on discard). Reading isDirty through the page's own formState
  // subscribes the page to it, so it re-renders even if it reads no form state itself; without this, a discard
  // left the inputs empty and unregistered.
  form.formState.isDirty;
  const { dirty, invalid } = collectMarks(targets, dirtyFields, errors);
  const dirtySections = new Set(dirty.map((m) => m.sectionId));
  const invalidSections = new Set(invalid.map((m) => m.sectionId));
  // The Save button only disables on the next render; this also stops an Enter or click that comes before it.
  const inFlight = useRef(false);
  // Why the last save failed: the error itself, not its text, so the message follows a language switch. Shown while
  // react-hook-form's `root.submit` error is set (until the next submit, or a reset).
  const [saveError, setSaveError] = useState<unknown>(null);

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (inFlight.current) {
      return;
    }
    inFlight.current = true;
    const run = form.handleSubmit(
      async (submitted) => {
        let saved: T;
        try {
          saved = await onSubmit(submitted);
        } catch (error) {
          // A form-level error: react-hook-form clears it on the next submit. Values and dirty state stay.
          setSaveError(error);
          form.setError('root.submit', { type: 'server' });
          return;
        }
        // The server's copy is the new baseline. Anything edited while the request was in flight is put back on
        // top, and stays dirty against it.
        const current = form.getValues();
        const editedMeanwhile = changedPaths(submitted, current);
        form.reset(saved);
        for (const path of editedMeanwhile) {
          form.setValue(path as Path<T>, get(current, path) as PathValue<T, Path<T>>, { shouldDirty: true });
        }
      },
      (submitErrors) => {
        const first = outline
          .getStructure()
          .targets.find((target) => target.mounted && get(submitErrors, target.name) != null);
        if (first) {
          outline.goToTarget(first.name);
        }
      },
    );
    run(event).finally(() => {
      inFlight.current = false;
    });
  };

  // The navigation's marks, in the language the page is in now.
  const renderNavEnd = (id: string) => (
    <>
      {invalidSections.has(id) ? <InvalidMark label={t('sectionedForm.sectionNav.hasErrors')} /> : null}
      {dirtySections.has(id) ? <ChangedDot label={t('sectionedForm.sectionNav.hasChanges')} /> : null}
    </>
  );

  return (
    <FormProvider {...form}>
      <SectionedPage
        outline={outline}
        renderNavEnd={renderNavEnd}
        actionBar={
          <FormActionBar
            outline={outline}
            sections={sections}
            dirty={dirty}
            invalid={invalid}
            submitting={isSubmitting}
            saved={isSubmitSuccessful && dirty.length === 0}
            submitError={
              errors.root?.submit ? errorMessage(saveError, t('sectionedForm.actionBar.unknownError')) : undefined
            }
            disabled={Boolean(disabled)}
            submitLabel={submitLabel ?? t('sectionedForm.actionBar.save')}
            onDiscard={discardable ? () => form.reset() : null}
            form={formId}
          />
        }
      >
        <form id={formId} noValidate onSubmit={submit}>
          <div className={css({ display: 'flex', flexDirection: 'column', gap: '6' })}>{children}</div>
        </form>
      </SectionedPage>
    </FormProvider>
  );
}
