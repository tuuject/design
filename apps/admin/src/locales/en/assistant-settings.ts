import type { Catalog } from '../catalog';
import type { assistantSettings as source } from '../zh-CN/assistant-settings';

export const assistantSettings: Catalog<typeof source> = {
  simulateFailure: 'Simulate save failure',
  profile: {
    title: 'General',
    intro: 'What customers see of the assistant in a conversation.',
    name: {
      label: 'Assistant name',
      help_one: 'Shown at the top of the chat window, up to {{count, number}} character',
      help_other: 'Shown at the top of the chat window, up to {{count, number}} characters',
      required: 'Enter a name for the assistant',
      tooLong_one: 'The name can be at most {{count, number}} character long',
      tooLong_other: 'The name can be at most {{count, number}} characters long',
    },
    description: { label: 'Description' },
    language: { label: 'Default language', zhCN: 'Simplified Chinese', en: 'English', ja: 'Japanese' },
    greeting: { label: 'Greeting', help: 'Sent automatically when a customer opens a conversation' },
    enabled: {
      label: 'Enable assistant',
      description: "When it's off, customers don't see the assistant in their conversations",
    },
  },
  schedule: {
    title: 'Scheduled messages',
    intro: 'Send messages to subscribed customers at fixed times.',
    enabled: { label: 'Enable scheduled messages' },
    frequency: { label: 'Frequency', daily: 'Every day', weekly: 'Every Monday', monthly: 'On the 1st of every month' },
    time: { label: 'Send time', required: 'Choose a send time' },
    timezone: {
      label: 'Time zone',
      shanghai: 'Beijing time ({{offset}})',
      tokyo: 'Tokyo time ({{offset}})',
      london: 'London time ({{offset}})',
      losAngeles: 'Los Angeles time ({{offset}})',
    },
    skipHolidays: { label: "Don't send on public holidays" },
  },
  model: {
    title: 'Model',
    intro: 'The model and parameters used to generate replies.',
    name: {
      label: 'Model',
      quality: '{{model}} (best quality)',
      speed: '{{model}} (fastest)',
      cost: '{{model}} (lowest cost)',
    },
    temperature: {
      label: 'Temperature',
      help: '{{min, number}} to {{max, number}}. Higher values make replies more varied',
      range: 'Temperature must be between {{min, number}} and {{max, number}}',
    },
    maxTokens: {
      label: 'Max reply length',
      help: 'In tokens, {{min, number}} to {{max, number}}',
      range: 'Max reply length must be between {{min, number}} and {{max, number}} tokens',
    },
    systemPrompt: { label: 'System prompt' },
    apiKey: { label: 'API key', required: 'Enter the API key' },
  },
  access: {
    title: 'Permissions',
    intro: 'Who can use the assistant, and which data it can read.',
    visibility: {
      label: 'Available to',
      all: { label: 'All members', description: 'Anyone who can sign in to the admin' },
      team: { label: 'Support team', description: 'Only members of the support team' },
      admins: { label: 'Admins only', description: 'Good for a trial run' },
    },
    readOrders: { label: 'Allow reading orders' },
    readCustomers: {
      label: 'Allow reading customer profiles',
      description: 'Includes phone numbers and shipping addresses',
    },
    externalLinks: { label: 'Allow sending external links' },
    reviewReplies: {
      label: 'Review replies before they are sent',
      description: "The assistant's replies wait in a review queue and reach the customer only once approved",
    },
  },
  advanced: {
    title: 'Advanced',
    intro: 'Callbacks and logging. Unless you need something specific, keep the defaults.',
    webhookUrl: {
      label: 'Callback URL',
      help: 'Receives a summary when a conversation ends',
      invalid: 'The callback URL must start with https://',
    },
    timeoutSeconds: {
      label: 'Request timeout',
      help: 'In seconds, {{min, number}} to {{max, number}}',
      range: 'Request timeout must be between {{min, number}} and {{max, number}} seconds',
    },
    retries: {
      label: 'Retries on failure',
      none: "Don't retry",
      times_one: 'Retry once',
      times_other: 'Retry {{count, number}} times',
    },
    logging: { label: 'Keep conversation logs' },
    logRetentionDays: {
      label: 'Keep logs for',
      days_one: '{{count, number}} day',
      days_other: '{{count, number}} days',
    },
  },
};
