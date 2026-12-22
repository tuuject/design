import { useQuery, useQueryClient } from '@tanstack/react-query';
import { createFileRoute } from '@tanstack/react-router';
import { Checkbox } from '@tuuject/koi-react/checkbox';
import { Input } from '@tuuject/koi-react/input';
import { PageHeader } from '@tuuject/koi-react/page-header';
import { RadioGroup } from '@tuuject/koi-react/radio-group';
import { Select } from '@tuuject/koi-react/select';
import { Skeleton } from '@tuuject/koi-react/skeleton';
import { css } from '@tuuject/koi-react/styled-system/css';
import { Switch } from '@tuuject/koi-react/switch';
import { Textarea } from '@tuuject/koi-react/textarea';
import { useState } from 'react';
import { Controller, useForm, useFormContext, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { FormField, HiddenFormFields } from '../components/sectioned-form/FormField';
import { SectionedForm } from '../components/sectioned-form/SectionedForm';
import { PageSection } from '../components/sectioned-page/PageSection';
import { type AssistantSettings, fetchAssistantSettings, saveAssistantSettings } from '../mock/api';

export const Route = createFileRoute('/_authed/assistant-settings')({
  staticData: { titleKey: 'assistantSettings' },
  component: AssistantSettingsPage,
});

const QUERY_KEY = ['assistant-settings'] as const;

// Limits shared by the validators and the text that states them.
const NAME_MAX_LENGTH = 20;
const TEMPERATURE = { min: 0, max: 2 };
const MAX_TOKENS = { min: 64, max: 4096 };
const TIMEOUT_SECONDS = { min: 5, max: 120 };

function AssistantSettingsPage() {
  const { t } = useTranslation();
  const { data } = useQuery({ queryKey: QUERY_KEY, queryFn: fetchAssistantSettings });
  const [failSaves, setFailSaves] = useState(false);

  return (
    // Capped like the other form pages, wide enough for the section list beside the form.
    <div className={css({ maxWidth: '960px', marginInline: 'auto' })}>
      <PageHeader
        title={t('titles.assistantSettings')}
        actions={
          // A demo control, outside the form: it applies at once and is never part of the saved settings.
          <Switch label={t('assistantSettings.simulateFailure')} checked={failSaves} onCheckedChange={setFailSaves} />
        }
      />
      {data ? (
        <AssistantSettingsForm initial={data} failSaves={failSaves} />
      ) : (
        <Skeleton>
          <div className={css({ height: '480px', borderRadius: 'panel' })} />
        </Skeleton>
      )}
    </div>
  );
}

/** Mounted once the settings have loaded, so they are the form's first baseline (no effect to reset into). */
function AssistantSettingsForm({ initial, failSaves }: { initial: AssistantSettings; failSaves: boolean }) {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const form = useForm<AssistantSettings>({
    mode: 'onTouched',
    defaultValues: initial,
    // SectionedForm scrolls to the first invalid field itself, in page order.
    shouldFocusError: false,
  });
  const { control, register } = form;

  const save = async (values: AssistantSettings) => {
    const saved = await saveAssistantSettings(values, { fail: failSaves });
    // The action bar reports the outcome; no toast on top of it.
    queryClient.setQueryData(QUERY_KEY, saved);
    return saved;
  };

  // Validators only pass or fail; each FormField words the failure by its type when rendering (errorMessages), so
  // an error already on screen follows a language switch.
  return (
    <SectionedForm form={form} onSubmit={save}>
      <PageSection
        id="profile"
        title={t('assistantSettings.profile.title')}
        description={t('assistantSettings.profile.intro')}
      >
        <FormField
          name="profile.name"
          label={t('assistantSettings.profile.name.label')}
          help={t('assistantSettings.profile.name.help', { count: NAME_MAX_LENGTH })}
          errorMessages={{
            required: t('assistantSettings.profile.name.required'),
            maxLength: t('assistantSettings.profile.name.tooLong', { count: NAME_MAX_LENGTH }),
          }}
        >
          <Input
            dir="auto"
            {...register('profile.name', {
              validate: {
                required: (value) => value.trim() !== '',
                maxLength: (value) => value.trim().length <= NAME_MAX_LENGTH,
              },
            })}
          />
        </FormField>
        <FormField name="profile.description" label={t('assistantSettings.profile.description.label')} optional>
          <Textarea dir="auto" {...register('profile.description')} rows={3} maxLength={120} />
        </FormField>
        <FormField name="profile.language" label={t('assistantSettings.profile.language.label')}>
          {/* The language the assistant replies in, named in the language the admin reads. */}
          <Select
            {...register('profile.language')}
            options={[
              { value: 'zh-CN', label: t('assistantSettings.profile.language.zhCN') },
              { value: 'en', label: t('assistantSettings.profile.language.en') },
              { value: 'ja', label: t('assistantSettings.profile.language.ja') },
            ]}
          />
        </FormField>
        <FormField
          name="profile.greeting"
          label={t('assistantSettings.profile.greeting.label')}
          optional
          help={t('assistantSettings.profile.greeting.help')}
        >
          <Textarea dir="auto" {...register('profile.greeting')} rows={2} maxLength={120} />
        </FormField>
        <CheckboxField
          name="profile.enabled"
          label={t('assistantSettings.profile.enabled.label')}
          description={t('assistantSettings.profile.enabled.description')}
        />
      </PageSection>

      <PageSection
        id="schedule"
        title={t('assistantSettings.schedule.title')}
        description={t('assistantSettings.schedule.intro')}
      >
        <CheckboxField name="schedule.enabled" label={t('assistantSettings.schedule.enabled.label')} />
        <ScheduleDetails />
      </PageSection>

      <PageSection
        id="model"
        title={t('assistantSettings.model.title')}
        description={t('assistantSettings.model.intro')}
      >
        <FormField name="model.name" label={t('assistantSettings.model.name.label')}>
          <Select
            {...register('model.name')}
            options={[
              { value: 'koi-large', label: t('assistantSettings.model.name.quality', { model: 'Koi Large' }) },
              { value: 'koi-fast', label: t('assistantSettings.model.name.speed', { model: 'Koi Fast' }) },
              { value: 'koi-mini', label: t('assistantSettings.model.name.cost', { model: 'Koi Mini' }) },
            ]}
          />
        </FormField>
        <FormField
          name="model.temperature"
          label={t('assistantSettings.model.temperature.label')}
          help={t('assistantSettings.model.temperature.help', TEMPERATURE)}
          errorMessages={{ range: t('assistantSettings.model.temperature.range', TEMPERATURE) }}
        >
          <Input
            type="number"
            step={0.1}
            inputMode="decimal"
            className={css({ maxWidth: '200px' })}
            {...register('model.temperature', {
              valueAsNumber: true,
              validate: {
                range: (value) => Number.isFinite(value) && value >= TEMPERATURE.min && value <= TEMPERATURE.max,
              },
            })}
          />
        </FormField>
        <FormField
          name="model.maxTokens"
          label={t('assistantSettings.model.maxTokens.label')}
          help={t('assistantSettings.model.maxTokens.help', MAX_TOKENS)}
          errorMessages={{ range: t('assistantSettings.model.maxTokens.range', MAX_TOKENS) }}
        >
          <Input
            type="number"
            step={1}
            inputMode="numeric"
            className={css({ maxWidth: '200px' })}
            {...register('model.maxTokens', {
              valueAsNumber: true,
              validate: {
                range: (value) => Number.isInteger(value) && value >= MAX_TOKENS.min && value <= MAX_TOKENS.max,
              },
            })}
          />
        </FormField>
        <FormField name="model.systemPrompt" label={t('assistantSettings.model.systemPrompt.label')} optional>
          <Textarea dir="auto" {...register('model.systemPrompt')} rows={5} />
        </FormField>
        <FormField
          name="model.apiKey"
          label={t('assistantSettings.model.apiKey.label')}
          errorMessages={{ required: t('assistantSettings.model.apiKey.required') }}
        >
          <Input
            type="password"
            autoComplete="off"
            dir="ltr"
            {...register('model.apiKey', { validate: { required: (value) => value.trim().length > 0 } })}
          />
        </FormField>
      </PageSection>

      <PageSection
        id="access"
        title={t('assistantSettings.access.title')}
        description={t('assistantSettings.access.intro')}
      >
        <FormField name="access.visibility" label={t('assistantSettings.access.visibility.label')}>
          <Controller
            control={control}
            name="access.visibility"
            render={({ field }) => (
              <RadioGroup
                value={field.value}
                onChange={field.onChange}
                options={[
                  {
                    value: 'all',
                    label: t('assistantSettings.access.visibility.all.label'),
                    description: t('assistantSettings.access.visibility.all.description'),
                  },
                  {
                    value: 'team',
                    label: t('assistantSettings.access.visibility.team.label'),
                    description: t('assistantSettings.access.visibility.team.description'),
                  },
                  {
                    value: 'admins',
                    label: t('assistantSettings.access.visibility.admins.label'),
                    description: t('assistantSettings.access.visibility.admins.description'),
                  },
                ]}
              />
            )}
          />
        </FormField>
        <CheckboxField name="access.readOrders" label={t('assistantSettings.access.readOrders.label')} />
        <CheckboxField
          name="access.readCustomers"
          label={t('assistantSettings.access.readCustomers.label')}
          description={t('assistantSettings.access.readCustomers.description')}
        />
        <CheckboxField name="access.externalLinks" label={t('assistantSettings.access.externalLinks.label')} />
        <CheckboxField
          name="access.reviewReplies"
          label={t('assistantSettings.access.reviewReplies.label')}
          description={t('assistantSettings.access.reviewReplies.description')}
        />
      </PageSection>

      <PageSection
        id="advanced"
        title={t('assistantSettings.advanced.title')}
        description={t('assistantSettings.advanced.intro')}
      >
        <FormField
          name="advanced.webhookUrl"
          label={t('assistantSettings.advanced.webhookUrl.label')}
          optional
          help={t('assistantSettings.advanced.webhookUrl.help')}
          errorMessages={{ https: t('assistantSettings.advanced.webhookUrl.invalid') }}
        >
          <Input
            type="url"
            inputMode="url"
            dir="ltr"
            placeholder="https://"
            {...register('advanced.webhookUrl', {
              validate: { https: (value) => !value.trim() || /^https:\/\/\S+$/.test(value.trim()) },
            })}
          />
        </FormField>
        <FormField
          name="advanced.timeoutSeconds"
          label={t('assistantSettings.advanced.timeoutSeconds.label')}
          help={t('assistantSettings.advanced.timeoutSeconds.help', TIMEOUT_SECONDS)}
          errorMessages={{ range: t('assistantSettings.advanced.timeoutSeconds.range', TIMEOUT_SECONDS) }}
        >
          <Input
            type="number"
            step={1}
            inputMode="numeric"
            className={css({ maxWidth: '200px' })}
            {...register('advanced.timeoutSeconds', {
              valueAsNumber: true,
              validate: {
                range: (value) =>
                  Number.isInteger(value) && value >= TIMEOUT_SECONDS.min && value <= TIMEOUT_SECONDS.max,
              },
            })}
          />
        </FormField>
        <FormField name="advanced.retries" label={t('assistantSettings.advanced.retries.label')}>
          <Select
            {...register('advanced.retries')}
            options={[
              { value: '0', label: t('assistantSettings.advanced.retries.none') },
              ...[1, 3].map((count) => ({
                value: String(count),
                label: t('assistantSettings.advanced.retries.times', { count }),
              })),
            ]}
          />
        </FormField>
        <CheckboxField name="advanced.logging" label={t('assistantSettings.advanced.logging.label')} />
        <LogRetention />
      </PageSection>
    </SectionedForm>
  );
}

type BooleanPath =
  | 'profile.enabled'
  | 'schedule.enabled'
  | 'schedule.skipHolidays'
  | 'access.readOrders'
  | 'access.readCustomers'
  | 'access.externalLinks'
  | 'access.reviewReplies'
  | 'advanced.logging';

/** A Checkbox is its own label, so the Field above it shows none. Checkbox, not Switch: it applies on save. */
function CheckboxField({ name, label, description }: { name: BooleanPath; label: string; description?: string }) {
  return (
    <FormField name={name} label={label} inlineLabel>
      <Controller<AssistantSettings, BooleanPath>
        name={name}
        render={({ field }) => (
          <Checkbox label={label} description={description} checked={field.value} onCheckedChange={field.onChange} />
        )}
      />
    </FormField>
  );
}

// The conditional parts watch only their own switch, so toggling it re-renders just them. Hidden fields keep
// their values (react-hook-form's default): a hidden change is still unsaved, and the summary still lists it, by
// the label HiddenFormFields keeps in the current language.
function ScheduleDetails() {
  const { t } = useTranslation();
  const { control, register } = useFormContext<AssistantSettings>();
  const enabled = useWatch({ control, name: 'schedule.enabled' });
  const labels = {
    'schedule.frequency': t('assistantSettings.schedule.frequency.label'),
    'schedule.time': t('assistantSettings.schedule.time.label'),
    'schedule.timezone': t('assistantSettings.schedule.timezone.label'),
    'schedule.skipHolidays': t('assistantSettings.schedule.skipHolidays.label'),
  };
  if (!enabled) {
    return <HiddenFormFields labels={labels} />;
  }
  return (
    <>
      <FormField name="schedule.frequency" label={labels['schedule.frequency']}>
        <Controller
          control={control}
          name="schedule.frequency"
          render={({ field }) => (
            <RadioGroup
              orientation="horizontal"
              value={field.value}
              onChange={field.onChange}
              options={[
                { value: 'daily', label: t('assistantSettings.schedule.frequency.daily') },
                { value: 'weekly', label: t('assistantSettings.schedule.frequency.weekly') },
                { value: 'monthly', label: t('assistantSettings.schedule.frequency.monthly') },
              ]}
            />
          )}
        />
      </FormField>
      <FormField
        name="schedule.time"
        label={labels['schedule.time']}
        errorMessages={{ required: t('assistantSettings.schedule.time.required') }}
      >
        <Input type="time" className={css({ maxWidth: '200px' })} {...register('schedule.time', { required: true })} />
      </FormField>
      <FormField name="schedule.timezone" label={labels['schedule.timezone']}>
        <Select
          {...register('schedule.timezone')}
          options={[
            { value: 'Asia/Shanghai', label: t('assistantSettings.schedule.timezone.shanghai', { offset: 'UTC+8' }) },
            { value: 'Asia/Tokyo', label: t('assistantSettings.schedule.timezone.tokyo', { offset: 'UTC+9' }) },
            { value: 'Europe/London', label: t('assistantSettings.schedule.timezone.london', { offset: 'UTC+0' }) },
            {
              value: 'America/Los_Angeles',
              label: t('assistantSettings.schedule.timezone.losAngeles', { offset: 'UTC-8' }),
            },
          ]}
        />
      </FormField>
      <CheckboxField name="schedule.skipHolidays" label={labels['schedule.skipHolidays']} />
    </>
  );
}

function LogRetention() {
  const { t } = useTranslation();
  const { control, register } = useFormContext<AssistantSettings>();
  const logging = useWatch({ control, name: 'advanced.logging' });
  const label = t('assistantSettings.advanced.logRetentionDays.label');
  if (!logging) {
    return <HiddenFormFields labels={{ 'advanced.logRetentionDays': label }} />;
  }
  return (
    <FormField name="advanced.logRetentionDays" label={label}>
      <Select
        {...register('advanced.logRetentionDays')}
        options={[7, 30, 90].map((count) => ({
          value: String(count),
          label: t('assistantSettings.advanced.logRetentionDays.days', { count }),
        }))}
      />
    </FormField>
  );
}
