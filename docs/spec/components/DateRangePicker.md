# DateRangePicker

A field that holds a first and a last day, picked in one calendar.

**When to use:** a period the reader chooses freely: a report's dates, a stay, a leave. With times of day, use DateTimeRangePicker. When either end may stay open ("从 10 月 7 日起"), use two DatePickers: a range here is whole or empty.

The value is `{ start, end }`, two days in DatePicker's format, both included; `null` is empty. In a form the two ends have their own names, `startName` and `endName`.

**Behavior:** the first click starts the range and the second ends it, in either order; the second one picks the range and closes the panel. In between, the range follows the pointer, or the focus of a keyboard user. Closing the panel halfway keeps the old value. A click while a range is chosen starts a new one. A range may span days `isDateDisabled` takes out, but can't start or end on one.

**Look:**
- Both ends are solid `action`, the days between them a band in `action-subtle`, rounded where a week or a month breaks it.
- From 768px up it shows two months side by side; below that, one.
- Where the language writes the year first, the trigger leaves out an end year that repeats the start's: "2026年10月7日 – 10月14日".

Everything else is DatePicker's.

Values: `packages/react/src/recipes/calendar.ts`; props: `packages/core/src/date-time.ts`.
