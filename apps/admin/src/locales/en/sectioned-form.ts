import type { Catalog } from '../catalog';
import type { sectionedForm as source } from '../zh-CN/sectioned-form';

export const sectionedForm: Catalog<typeof source> = {
  actionBar: {
    save: 'Save',
    noChanges: 'No unsaved changes',
    invalid_one: '{{count, number}} field to fix',
    invalid_other: '{{count, number}} fields to fix',
    saveFailed: "Couldn't save: {{error}}. Your changes are kept.",
    unknownError: 'Unknown error',
    saved: 'All changes saved',
    discard: 'Discard changes',
  },
  discardDialog: {
    title: 'Discard unsaved changes?',
    description_one: "{{count, number}} change will go back to its last saved value. You can't undo this.",
    description_other: "{{count, number}} changes will go back to their last saved values. You can't undo this.",
    cancel: 'Cancel',
    confirm: 'Discard changes',
  },
  changeSummary: {
    trigger_one: '{{count, number}} unsaved change',
    trigger_other: '{{count, number}} unsaved changes',
    triggerShort_one: '{{count, number}} change',
    triggerShort_other: '{{count, number}} changes',
    title_one: 'Unsaved changes ({{count, number}})',
    title_other: 'Unsaved changes ({{count, number}})',
    other: 'Other',
    needsFix: 'Needs fixing',
    hidden: 'Hidden',
    changed: 'Changed',
  },
  sectionNav: {
    label: 'Form sections',
    jumpTo: 'Jump to section',
    hasErrors: ', has fields to fix',
    hasChanges: ', has unsaved changes',
  },
};
