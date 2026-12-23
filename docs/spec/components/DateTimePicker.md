# DateTimePicker

A field that holds a day and a time: DatePicker's calendar with TimePicker's columns beside it.

**When to use:** one moment, such as a publishing time or a deadline. When only the day matters, use DatePicker: a time nobody needs is one more thing to decide.

**The value is a string, `2026-10-07T09:30`:** the time on the reader's wall clock, without a time zone; `null` is empty. When readers in several zones share the value, the app converts it (`parseDateTimeValue`, `toDateTimeValue`) and names the zone in the Field's `help`.

**Behavior:** nothing is picked until "确定", or Enter in a time column; Esc or a click outside drops the choice. A day alone is a complete choice, at 00:00. "此刻" picks the current minute and closes. `min` and `max` carry a time, so on the first and the last day they limit the hours and minutes too; moving to such a day moves the time to the nearest one allowed.

**Look:** from 768px up the columns stand beside the calendar, as tall as it is; below that they go under it.

Everything else is DatePicker's and TimePicker's.

Values: `packages/react/src/recipes/picker.ts`; props: `packages/core/src/date-time.ts`.
