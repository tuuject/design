import { Button, Field, TimeRangePicker } from '@tuuject/koi-react';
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
  title: 'Components/TimeRangePicker',
  component: TimeRangePicker,
  args: {
    'aria-label': '时间范围',
    className: width,
    onChange: fn(),
    onOpenChange: fn(),
  },
  argTypes: {
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
  },
} satisfies Meta<typeof TimeRangePicker>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The end can't be before the start: earlier times are disabled, and a later start takes the end with it. */
export const Playground: Story = { decorators: inRoom };

export const States: Story = {
  render: (args) => (
    <div className={stack}>
      <div className={row}>
        <span className={label}>placeholder</span>
        <TimeRangePicker {...args} />
      </div>
      <div className={row}>
        <span className={label}>filled</span>
        <TimeRangePicker {...args} defaultValue={{ start: '09:00', end: '18:00' }} />
      </div>
      <div className={row}>
        <span className={label}>invalid</span>
        <TimeRangePicker {...args} invalid />
      </div>
      <div className={row}>
        <span className={label}>read-only</span>
        <TimeRangePicker {...args} defaultValue={{ start: '09:00', end: '18:00' }} readOnly />
      </div>
      <div className={row}>
        <span className={label}>disabled</span>
        <TimeRangePicker {...args} disabled />
      </div>
      <div className={row}>
        <span className={label}>disabled filled</span>
        <TimeRangePicker {...args} defaultValue={{ start: '09:00', end: '18:00' }} disabled />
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
          <TimeRangePicker {...args} size={size} className={narrow} defaultValue={{ start: '09:00', end: '18:00' }} />
          <Button size={size}>保存</Button>
        </div>
      ))}
    </div>
  ),
};

/** The start and the end side by side. */
export const Open: Story = {
  tags: ['shot-viewport'],
  args: {
    defaultOpen: true,
    defaultValue: { start: '09:00', end: '18:00' },
    minuteStep: 5,
    clearable: true,
  },
  decorators: inRoom,
};

/** `overnight` lets the end mean the next day, and says so. */
export const Overnight: Story = {
  tags: ['shot-viewport'],
  args: { defaultOpen: true, defaultValue: { start: '22:00', end: '06:00' }, overnight: true },
  decorators: inRoom,
};

/** Inside a Field it picks up the label, help, error and required state. */
export const InField: Story = {
  name: 'In a Field',
  render: (args) => (
    <div className={stack}>
      <Field label="营业时间" help="顾客在这段时间内可以下单。" className={width}>
        <TimeRangePicker {...args} aria-label={undefined} className={undefined} />
      </Field>
      <Field label="营业时间" error="请选择营业时间。" required className={width}>
        <TimeRangePicker {...args} aria-label={undefined} className={undefined} />
      </Field>
    </div>
  ),
};
