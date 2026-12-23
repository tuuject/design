import { Button, Field, TimePicker } from '@tuuject/koi-react';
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
  title: 'Components/TimePicker',
  component: TimePicker,
  args: {
    'aria-label': '时间',
    className: width,
    onChange: fn(),
    onOpenChange: fn(),
  },
  argTypes: {
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
  },
} satisfies Meta<typeof TimePicker>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Click a time, or type it: "0930" fills both columns and Enter confirms. */
export const Playground: Story = { decorators: inRoom };

export const States: Story = {
  render: (args) => (
    <div className={stack}>
      <div className={row}>
        <span className={label}>placeholder</span>
        <TimePicker {...args} />
      </div>
      <div className={row}>
        <span className={label}>filled</span>
        <TimePicker {...args} defaultValue="09:30" />
      </div>
      <div className={row}>
        <span className={label}>invalid</span>
        <TimePicker {...args} invalid />
      </div>
      <div className={row}>
        <span className={label}>read-only</span>
        <TimePicker {...args} defaultValue="09:30" readOnly />
      </div>
      <div className={row}>
        <span className={label}>disabled</span>
        <TimePicker {...args} disabled />
      </div>
      <div className={row}>
        <span className={label}>disabled filled</span>
        <TimePicker {...args} defaultValue="09:30" disabled />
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
          <TimePicker {...args} size={size} className={narrow} defaultValue="09:30" />
          <Button size={size}>保存</Button>
        </div>
      ))}
    </div>
  ),
};

/** Each column opens scrolled to the chosen time. */
export const Open: Story = {
  tags: ['shot-viewport'],
  args: { defaultOpen: true, defaultValue: '09:30', clearable: true },
  decorators: inRoom,
};

/** Every 15 minutes, within office hours: what `min` and `max` leave out is disabled. */
export const Limits: Story = {
  tags: ['shot-viewport'],
  args: { defaultOpen: true, defaultValue: '09:30', minuteStep: 15, min: '09:30', max: '18:00' },
  decorators: inRoom,
};

/** Inside a Field it picks up the label, help, error and required state. */
export const InField: Story = {
  name: 'In a Field',
  render: (args) => (
    <div className={stack}>
      <Field label="提醒时间" help="每天在这个时间提醒一次。" className={width}>
        <TimePicker {...args} aria-label={undefined} className={undefined} />
      </Field>
      <Field label="提醒时间" error="请选择提醒时间。" required className={width}>
        <TimePicker {...args} aria-label={undefined} className={undefined} />
      </Field>
    </div>
  ),
};
