import { components as c } from '@tuuject/koi-tokens/dimensions';
import { defineSlotRecipe } from '@pandacss/dev/define';
import { fieldTrigger, fieldTriggerSizes } from './field-trigger.js';
import { state } from './headless.js';

// What the six date and time pickers share: the trigger (SelectPanel's, with a calendar or a clock for the chevron) and
// how a calendar and the time columns sit together. The panel itself is floatingPanel's `picker` content.
export const picker = defineSlotRecipe({
  className: 'koi-picker',
  slots: ['trigger', 'value', 'icon', 'content', 'times', 'submit'],
  base: {
    trigger: { ...fieldTrigger.trigger, '&[aria-readonly=true]': { cursor: 'default' } },
    value: { ...fieldTrigger.value, fontVariantNumeric: 'tabular-nums' },
    icon: {
      display: 'inline-flex',
      flex: 'none',
      color: 'text-muted',
      '& > svg': { width: 'icon', height: 'icon' },
      [`${state.disabled} > &` as const]: { color: 'text-disabled' },
    },
    // On a phone the times go under the calendar; from md they stand beside it, as tall as it is.
    content: { display: 'flex', flexDirection: { base: 'column', md: 'row' }, gap: '3' },
    times: {
      display: 'grid',
      // One pair of columns or two, equally wide: as wide as the longer heading needs.
      gridAutoFlow: 'column',
      gridAutoColumns: '1fr',
      gap: '4',
      flex: '1',
      borderStyle: 'solid',
      borderColor: 'divider',
      borderWidth: '0',
      borderTopWidth: { base: `${c.stroke.hairline}px`, md: '0' },
      borderInlineStartWidth: { base: '0', md: `${c.stroke.hairline}px` },
      pt: { base: '3', md: '0' },
      ps: { base: '0', md: '3' },
    },
    // The main action, at the end of the footer.
    submit: { ms: 'auto' },
  },
  variants: {
    size: {
      sm: { trigger: fieldTriggerSizes.sm },
      md: { trigger: fieldTriggerSizes.md },
      lg: { trigger: fieldTriggerSizes.lg },
    },
  },
  defaultVariants: { size: 'md' },
});
