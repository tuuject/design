import { Button, DateTimePicker, Field } from '@tuuject/koi-react';
import { css } from '@tuuject/koi-react/styled-system/css';
import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ReactNode } from 'react';
import { fn } from 'storybook/test';
import { label, row, stack } from '../layout';

const width = css({ width: '[280px]', maxWidth: '100%' });
const narrow = css({ width: '[260px]' });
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
  title: 'Components/DateTimePicker',
  component: DateTimePicker,
  args: {
    'aria-label': '日期和时间',
    className: width,
    onChange: fn(),
    onOpenChange: fn(),
  },
  argTypes: {
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
  },
} satisfies Meta<typeof DateTimePicker>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A day alone is already a complete choice (at 00:00); "确定" applies it. */
export const Playground: Story = { decorators: inRoom };

export const States: Story = {
  render: (args) => (
    <div className={stack}>
      <div className={row}>
        <span className={label}>placeholder</span>
        <DateTimePicker {...args} />
      </div>
      <div className={row}>
        <span className={label}>filled</span>
        <DateTimePicker {...args} defaultValue="2026-10-07T09:30" />
      </div>
      <div className={row}>
        <span className={label}>invalid</span>
        <DateTimePicker {...args} invalid />
      </div>
      <div className={row}>
        <span className={label}>read-only</span>
        <DateTimePicker {...args} defaultValue="2026-10-07T09:30" readOnly />
      </div>
      <div className={row}>
        <span className={label}>disabled</span>
        <DateTimePicker {...args} disabled />
      </div>
      <div className={row}>
        <span className={label}>disabled filled</span>
        <DateTimePicker {...args} defaultValue="2026-10-07T09:30" disabled />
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
          <DateTimePicker {...args} size={size} className={narrow} defaultValue="2026-10-07T09:30" />
          <Button size={size}>保存</Button>
        </div>
      ))}
    </div>
  ),
};

/** The time stands beside the calendar, as tall as it is. */
export const Open: Story = {
  tags: ['shot-viewport'],
  args: { defaultOpen: true, defaultValue: '2026-10-07T09:30', clearable: true },
  decorators: inRoom,
};

/** On a phone the time goes under the calendar. */
export const Phone: Story = {
  tags: ['shot-viewport', 'koi-shot-390x844', '!autodocs'],
  args: { defaultOpen: true, defaultValue: '2026-10-07T09:30' },
  decorators: inRoom,
};

/** `min` and `max` carry a time: on the first and last day they bound the hours too. */
export const Limits: Story = {
  tags: ['shot-viewport'],
  args: {
    defaultOpen: true,
    defaultValue: '2026-10-07T09:30',
    min: '2026-10-07T09:15',
    max: '2026-10-20T18:00',
    minuteStep: 15,
  },
  decorators: inRoom,
};

/** Inside a Field it picks up the label, help, error and required state. */
export const InField: Story = {
  name: 'In a Field',
  render: (args) => (
    <div className={stack}>
      <Field label="发布时间" help="到时间后自动发布。" className={width}>
        <DateTimePicker {...args} aria-label={undefined} className={undefined} />
      </Field>
      <Field label="发布时间" error="请选择发布时间。" required className={width}>
        <DateTimePicker {...args} aria-label={undefined} className={undefined} />
      </Field>
    </div>
  ),
};
