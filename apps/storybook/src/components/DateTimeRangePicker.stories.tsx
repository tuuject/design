import { Button, DateTimeRangePicker, Field, StringsProvider } from '@tuuject/koi-react';
import { css } from '@tuuject/koi-react/styled-system/css';
import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ReactNode } from 'react';
import { fn } from 'storybook/test';
import { label, row, stack } from '../layout';

const width = css({ width: '[360px]', maxWidth: '100%' });
const narrow = css({ width: '[340px]' });
// Room under the trigger so an open panel fits without flipping.
const room = css({ minHeight: '[440px]' });
const inRoom = [
  (Story: () => ReactNode) => (
    <div className={room}>
      <Story />
    </div>
  ),
];

const meta = {
  title: 'Components/DateTimeRangePicker',
  component: DateTimeRangePicker,
  args: {
    'aria-label': '日期和时间范围',
    className: width,
    onChange: fn(),
    onOpenChange: fn(),
  },
  argTypes: {
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
  },
} satisfies Meta<typeof DateTimeRangePicker>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Two clicks pick the days, whole (00:00 to 23:59) until the times say otherwise. */
export const Playground: Story = { decorators: inRoom };

export const States: Story = {
  render: (args) => (
    <div className={stack}>
      <div className={row}>
        <span className={label}>placeholder</span>
        <DateTimeRangePicker {...args} />
      </div>
      <div className={row}>
        <span className={label}>filled</span>
        <DateTimeRangePicker {...args} defaultValue={{ start: '2026-10-07T09:00', end: '2026-10-14T18:00' }} />
      </div>
      <div className={row}>
        <span className={label}>invalid</span>
        <DateTimeRangePicker {...args} invalid />
      </div>
      <div className={row}>
        <span className={label}>read-only</span>
        <DateTimeRangePicker {...args} defaultValue={{ start: '2026-10-07T09:00', end: '2026-10-14T18:00' }} readOnly />
      </div>
      <div className={row}>
        <span className={label}>disabled</span>
        <DateTimeRangePicker {...args} disabled />
      </div>
      <div className={row}>
        <span className={label}>disabled filled</span>
        <DateTimeRangePicker {...args} defaultValue={{ start: '2026-10-07T09:00', end: '2026-10-14T18:00' }} disabled />
      </div>
    </div>
  ),
};

export const Sizes: Story = {
  render: (args) => (
    <div className={stack}>
      {(['sm', 'md', 'lg'] as const).map((size) => (
        <div key={size} className={row}>
          <span className={label}>{size}</span>
          <DateTimeRangePicker
            {...args}
            size={size}
            className={narrow}
            defaultValue={{ start: '2026-10-07T09:00', end: '2026-10-14T18:00' }}
          />
          <Button size={size}>保存</Button>
        </div>
      ))}
    </div>
  ),
};

/** One calendar for both days, a pair of columns for each end. */
export const Open: Story = {
  tags: ['shot-viewport'],
  args: {
    defaultOpen: true,
    defaultValue: { start: '2026-10-07T09:00', end: '2026-10-14T18:00' },
    clearable: true,
  },
  decorators: inRoom,
};

/** On a phone the times go under the calendar. */
export const Phone: Story = {
  tags: ['shot-viewport', 'koi-shot-390x844', '!autodocs'],
  args: { defaultOpen: true, defaultValue: { start: '2026-10-07T09:00', end: '2026-10-14T18:00' } },
  decorators: inRoom,
};

const english = {
  locale: 'en-US',
  dateTimeRangePlaceholder: 'Select dates and times',
  prevMonth: 'Previous month',
  nextMonth: 'Next month',
  year: 'Year',
  month: 'Month',
  hour: 'Hour',
  minute: 'Minute',
  rangeStart: 'Start',
  rangeEnd: 'End',
  clear: 'Clear',
  confirm: 'Done',
};

/** `locale` in the strings sets how dates are written and which day a week starts on. */
export const OtherLanguage: Story = {
  name: 'Other language',
  tags: ['shot-viewport'],
  args: {
    'aria-label': 'Dates and times',
    defaultOpen: true,
    defaultValue: { start: '2026-10-07T09:00', end: '2026-10-14T18:00' },
    clearable: true,
  },
  decorators: inRoom,
  render: (args) => (
    <StringsProvider strings={english}>
      <DateTimeRangePicker {...args} />
    </StringsProvider>
  ),
};

/** Inside a Field it picks up the label, help, error and required state. */
export const InField: Story = {
  name: 'In a Field',
  render: (args) => (
    <div className={stack}>
      <Field label="活动时间" help="开始前一天会提醒参加的人。" className={width}>
        <DateTimeRangePicker {...args} aria-label={undefined} className={undefined} />
      </Field>
      <Field label="活动时间" error="请选择活动时间。" required className={width}>
        <DateTimeRangePicker {...args} aria-label={undefined} className={undefined} />
      </Field>
    </div>
  ),
};
