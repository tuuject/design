# DateTimeRangePicker

A field that holds a start and an end, each a day and a time.

**When to use:** an event, a maintenance window, a log query. When the times don't matter, use DateRangePicker; when the hours repeat every day, TimeRangePicker.

The value is `{ start, end }`, two moments in DateTimePicker's format; `null` is empty. In a form the two ends have their own names, `startName` and `endName`.

**Behavior:** two clicks in the calendar pick the days, in either order, and "确定" or Enter in a time column picks the range. The days count whole until the reader says otherwise, from 00:00 to the last minute of the day (23:45 with a `minuteStep` of 15), so two clicks are already a complete choice. When both ends are on one day, the end time can't be before the start time.

**Look:** one calendar for both days, and a pair of time columns for each end, headed "开始" and "结束" with the day they belong to. A range within one day writes the day once: "2026年10月7日 09:00 – 18:00".

Everything else is DateRangePicker's and TimeRangePicker's.

Values: `packages/react/src/recipes/picker.ts`; props: `packages/core/src/date-time.ts`.
