import type { Catalog } from '../catalog';
import type { integrationSettings as source } from '../zh-CN/integration-settings';

export const integrationSettings: Catalog<typeof source> = {
  description: 'The request headers sent to the assistant API, and the origins allowed to call it',
  headers: {
    title: 'Request headers',
    description: 'Sent with every request',
    namePlaceholder: 'Key',
    valuePlaceholder: 'Value',
    nameLabel: 'Header name',
    valueLabel: 'Header value',
    nameRequired: 'Enter a name',
  },
  origins: {
    title: 'Allowed origins',
    description: 'Only origins on this list can call the API',
    label: 'Allowed origin',
    required: 'Enter an origin',
  },
  invalid: {
    title: 'Some entries need fixing',
    description: 'Duplicate or empty entries are marked in red. Fix them, then save again.',
  },
  saved: 'Integration settings saved',
  save: 'Save',
  reset: 'Reset',
};
