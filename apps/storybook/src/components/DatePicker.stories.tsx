import { Button, DatePicker, Field, parseDateValue } from '@tuuject/koi-react';
import { css } from '@tuuject/koi-react/styled-system/css';
import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ReactNode } from 'react';
import { fn } from 'storybook/test';
import { label, row, stack } from '../layout';

const width = css({ width: '[240px]', maxWidth: '100%' });
const narrow = css({ width: '[220px]' });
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
  title: 'Components/DatePicker',
  component: DatePicker,
  args: {
    'aria-label': '日期',
    className: width,
    onChange: fn(),
    onOpenChange: fn(),
  },
  argTypes: {
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
  },
} satisfies Meta<typeof DatePicker>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Click the trigger, or press ↓, Enter or Space on it. A click on a day picks it and closes the panel. */
export const Playground: Story = { decorators: inRoom };

export const States: Story = {
  render: (args) => (
    <div className={stack}>
      <div className={row}>
        <span className={label}>placeholder</span>
        <DatePicker {...args} />
      </div>
      <div className={row}>
        <span className={label}>filled</span>
        <DatePicker {...args} defaultValue="2026-10-07" />
      </div>
      <div className={row}>
        <span className={label}>invalid</span>
        <DatePicker {...args} invalid />
      </div>
      <div className={row}>
        <span className={label}>read-only</span>
        <DatePicker {...args} defaultValue="2026-10-07" readOnly />
      </div>
      <div className={row}>
        <span className={label}>disabled</span>
        <DatePicker {...args} disabled />
      </div>
      <div className={row}>
        <span className={label}>disabled filled</span>
        <DatePicker {...args} defaultValue="2026-10-07" disabled />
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
          <DatePicker {...args} size={size} className={narrow} defaultValue="2026-10-07" />
          <Button size={size}>保存</Button>
        </div>
      ))}
    </div>
  ),
};

/** Open on the chosen day, with "清除" in the footer because it is `clearable`. */
export const Open: Story = {
  tags: ['shot-viewport'],
  args: { defaultOpen: true, defaultValue: '2026-10-07', clearable: true },
  decorators: inRoom,
};

/** `min` and `max` bound the calendar; `isDateDisabled` takes out single days, here the weekends. */
export const Limits: Story = {
  tags: ['shot-viewport'],
  args: {
    defaultOpen: true,
    defaultValue: '2026-10-14',
    min: '2026-10-06',
    max: '2026-12-31',
    isDateDisabled: (date) => [0, 6].includes(parseDateValue(date)?.getDay() ?? 1),
  },
  decorators: inRoom,
};

/** Inside a Field it picks up the label, help, error and required state. */
export const InField: Story = {
  name: 'In a Field',
  render: (args) => (
    <div className={stack}>
      <Field label="出生日期" help="用于生日当天的祝福。" className={width}>
        <DatePicker {...args} aria-label={undefined} className={undefined} />
      </Field>
      <Field label="出生日期" error="请选择出生日期。" required className={width}>
        <DatePicker {...args} aria-label={undefined} className={undefined} />
      </Field>
    </div>
  ),
};
