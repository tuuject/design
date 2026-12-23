import { Button, DateRangePicker, Field } from '@tuuject/koi-react';
import { css } from '@tuuject/koi-react/styled-system/css';
import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ReactNode } from 'react';
import { fn } from 'storybook/test';
import { label, row, stack } from '../layout';

const width = css({ width: '[320px]', maxWidth: '100%' });
const narrow = css({ width: '[300px]' });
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
  title: 'Components/DateRangePicker',
  component: DateRangePicker,
  args: {
    'aria-label': '日期范围',
    className: width,
    onChange: fn(),
    onOpenChange: fn(),
  },
  argTypes: {
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
  },
} satisfies Meta<typeof DateRangePicker>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The first click starts the range, the second ends it, in either order. In between, the range follows the pointer. */
export const Playground: Story = { decorators: inRoom };

export const States: Story = {
  render: (args) => (
    <div className={stack}>
      <div className={row}>
        <span className={label}>placeholder</span>
        <DateRangePicker {...args} />
      </div>
      <div className={row}>
        <span className={label}>filled</span>
        <DateRangePicker {...args} defaultValue={{ start: '2026-10-07', end: '2026-11-04' }} />
      </div>
      <div className={row}>
        <span className={label}>invalid</span>
        <DateRangePicker {...args} invalid />
      </div>
      <div className={row}>
        <span className={label}>read-only</span>
        <DateRangePicker {...args} defaultValue={{ start: '2026-10-07', end: '2026-11-04' }} readOnly />
      </div>
      <div className={row}>
        <span className={label}>disabled</span>
        <DateRangePicker {...args} disabled />
      </div>
      <div className={row}>
        <span className={label}>disabled filled</span>
        <DateRangePicker {...args} defaultValue={{ start: '2026-10-07', end: '2026-11-04' }} disabled />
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
          <DateRangePicker
            {...args}
            size={size}
            className={narrow}
            defaultValue={{ start: '2026-10-07', end: '2026-11-04' }}
          />
          <Button size={size}>保存</Button>
        </div>
      ))}
    </div>
  ),
};

/** Two months side by side from `md`, one below it. */
export const Open: Story = {
  tags: ['shot-viewport'],
  args: {
    defaultOpen: true,
    defaultValue: { start: '2026-10-07', end: '2026-11-04' },
    clearable: true,
  },
  decorators: inRoom,
};

/** One month on a phone. */
export const Phone: Story = {
  tags: ['shot-viewport', 'koi-shot-390x844', '!autodocs'],
  args: { defaultOpen: true, defaultValue: { start: '2026-10-07', end: '2026-10-21' } },
  decorators: inRoom,
};

/** Inside a Field it picks up the label, help, error and required state. */
export const InField: Story = {
  name: 'In a Field',
  render: (args) => (
    <div className={stack}>
      <Field label="统计周期" help="包含开始和结束当天。" className={width}>
        <DateRangePicker {...args} aria-label={undefined} className={undefined} />
      </Field>
      <Field label="统计周期" error="请选择统计周期。" required className={width}>
        <DateRangePicker {...args} aria-label={undefined} className={undefined} />
      </Field>
    </div>
  ),
};
