import { Button } from '@tuuject/koi-react/button';
import { Dialog } from '@tuuject/koi-react/dialog';
import { ErrorIcon, SuccessIcon } from '@tuuject/koi-react/icons';
import { css, cx } from '@tuuject/koi-react/styled-system/css';
import { sizes } from '@tuuject/koi-tokens/dimensions';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ActionBar } from '../sectioned-page/ActionBar';
import { ChangeSummary } from './ChangeSummary';
import type { FieldMark } from './changes';
import { type PageOutline, isTouch, type SectionEntry } from '../sectioned-page/outline';

interface FormActionBarProps {
  outline: PageOutline;
  sections: SectionEntry[];
  dirty: FieldMark[];
  invalid: FieldMark[];
  submitting: boolean;
  /** The last save went through and nothing has changed since. */
  saved: boolean;
  /** Why the last save failed, in the current language; the edits are still in the form. */
  submitError: string | undefined;
  disabled: boolean;
  submitLabel: string;
  /** Null hides Discard changes. */
  onDiscard: (() => void) | null;
  /** The form the Save button submits: the bar sits outside it, on the SectionedPage skeleton. */
  form: string;
}

const statusLine = css({ display: 'flex', alignItems: 'center', gap: '2', paddingInline: '4', textStyle: 'body' });

/**
 * The bar at the bottom of a SectionedForm: what's unsaved, what needs fixing, how the last save went, and the
 * buttons, on the floating ActionBar the SectionedPage skeleton draws.
 */
export function FormActionBar({
  outline,
  sections,
  dirty,
  invalid,
  submitting,
  saved,
  submitError,
  disabled,
  submitLabel,
  onDiscard,
  form,
}: FormActionBarProps) {
  const { t } = useTranslation();
  const [confirmOpen, setConfirmOpen] = useState(false);
  // Frozen when the dialog opens: the count drops to 0 on discard while the dialog is still fading out.
  const [discardCount, setDiscardCount] = useState(0);
  const invalidNames = new Set(invalid.map((m) => m.name));

  return (
    <ActionBar>
      <div
        className={css({
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          gap: '2',
          flex: '1 1 auto',
          minWidth: '0',
        })}
      >
        {dirty.length > 0 ? (
          <ChangeSummary outline={outline} sections={sections} dirty={dirty} invalidNames={invalidNames} />
        ) : saved ? null : (
          // Inset like the ghost button's label that replaces it, so the text doesn't jump.
          <span className={css({ paddingInline: '4', textStyle: 'body', color: 'text-muted' })}>
            {t('sectionedForm.actionBar.noChanges')}
          </span>
        )}
        {invalid.length > 0 ? (
          <Button
            variant="ghost"
            color="error"
            iconStart={<ErrorIcon />}
            onClick={(event) => outline.goToTarget(invalid[0].name, { touch: isTouch(event) })}
          >
            {t('sectionedForm.actionBar.invalid', { count: invalid.length })}
          </Button>
        ) : null}
        {/* Always mounted, so screen readers announce the outcome when it appears. `data-save-state` is the bar's
            state for the capture scenarios, which must not match on the translated text. */}
        <span
          role="status"
          data-save-state={submitError ? 'error' : saved ? 'saved' : dirty.length ? 'dirty' : 'idle'}
          className={css({ minWidth: '0' })}
        >
          {submitError ? (
            <span className={cx(statusLine, css({ color: 'error-fg' }))}>
              <ErrorIcon size={sizes['icon-sm']} className={css({ flex: 'none' })} />
              {t('sectionedForm.actionBar.saveFailed', { error: submitError })}
            </span>
          ) : saved ? (
            <span className={cx(statusLine, css({ color: 'text-muted' }))}>
              <SuccessIcon size={sizes['icon-sm']} className={css({ flex: 'none', color: 'text-brand' })} />
              {t('sectionedForm.actionBar.saved')}
            </span>
          ) : null}
        </span>
      </div>
      <div className={css({ display: 'flex', gap: '2', marginInlineStart: 'auto' })}>
        {onDiscard && dirty.length > 0 ? (
          <Button
            variant="ghost"
            color="secondary"
            data-bar-action="discard"
            disabled={submitting || disabled}
            onClick={() => {
              setDiscardCount(dirty.length);
              setConfirmOpen(true);
            }}
          >
            {t('sectionedForm.actionBar.discard')}
          </Button>
        ) : null}
        <Button
          type="submit"
          form={form}
          data-bar-action="save"
          loading={submitting}
          disabled={dirty.length === 0 || disabled}
        >
          {submitLabel}
        </Button>
      </div>
      <Dialog
        role="alertdialog"
        hideClose
        size="sm"
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title={t('sectionedForm.discardDialog.title')}
        description={t('sectionedForm.discardDialog.description', { count: discardCount })}
        footer={
          <>
            <Button variant="ghost" color="secondary" onClick={() => setConfirmOpen(false)}>
              {t('sectionedForm.discardDialog.cancel')}
            </Button>
            <Button
              color="error"
              onClick={() => {
                onDiscard?.();
                setConfirmOpen(false);
              }}
            >
              {t('sectionedForm.discardDialog.confirm')}
            </Button>
          </>
        }
      />
    </ActionBar>
  );
}
