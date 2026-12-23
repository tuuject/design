# TimePicker

A field that holds a time of day, picked from a column of hours and a column of minutes.

**When to use:** a time on its own, such as a daily reminder or an opening hour. With a day, use DateTimePicker; for a start and an end, TimeRangePicker. A duration ("30 分钟") is not a time of day: use an Input or a Select.

The value is a string, `09:30`, on the 24-hour clock in every language; `null` is empty.

**Behavior:** a click, ↓, Enter or Space opens the panel with the hours focused and scrolled to the chosen time, or near the present one. A choice stays in the panel until "确定", or Enter in a column; Esc or a click outside drops it. "此刻" picks the current time and closes, and is disabled when the limits leave that time out.

- In a column, ↑ and ↓ move by one, Home and End to the ends. Digits work too: "0930" fills both columns, moving on to the minutes by itself. A number that isn't a choice ("24", or "19" when `max` is 18:00) changes nothing, and Enter right after it doesn't confirm.
- Picking an hour first gives it the earliest minute allowed, so one choice is already a whole time.
- `minuteStep` thins the minutes out: 5 or 15 for appointments. A value off the step stays listed.
- `min` and `max` disable the hours and minutes outside them.
- `clearable`, `name`, `required` and read-only work as in DatePicker.

**Look:** the trigger is DatePicker's, with a clock. The chosen hour and minute are solid `action`, centered in their columns where the list allows it. In a right-to-left language the hours stay left of the minutes, as a clock's digits do. A column has no scrollbar; a cut-off row shows that it goes on.

Values: `packages/react/src/recipes/time-columns.ts`; props: `packages/core/src/date-time.ts`.
