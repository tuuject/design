# TimeRangePicker

A field that holds a start and an end time.

**When to use:** hours that repeat every day, such as opening hours or a quiet period. When the range belongs to particular days, use DateTimeRangePicker.

The value is `{ start, end }`, two times in TimePicker's format; `null` is empty. In a form the two ends have their own names, `startName` and `endName`.

**Behavior:** the panel has a pair of columns for each end, which work as in TimePicker; "确定" or Enter picks the range once both ends are set. The end can't be before the start: earlier times are disabled, and a start past the end takes the end along.

`overnight` lifts that limit: an end earlier than the start is on the next day (22:00 to 06:00), and both the panel and the trigger mark it "次日".

Everything else is TimePicker's.

Values: `packages/react/src/recipes/time-columns.ts`; props: `packages/core/src/date-time.ts`.
