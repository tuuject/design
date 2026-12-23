# DatePicker

A field that opens a month calendar and holds one day.

**When to use:** any single day: a birthday, a due date, an expiry. With a time of day, use DateTimePicker; for a first and a last day, DateRangePicker. For a handful of fixed periods ("最近 7 天"), a Select is quicker than a calendar.

**The value is a string, `2026-10-07`:** the format of the platform's own date input. It has no time zone, so a day can't slip by one on its way through JSON or a URL. `null` is empty. `min`, `max` and `isDateDisabled` speak the same format, and `parseDateValue` and `toDateValue` convert to and from a `Date` where an app needs one. The other pickers follow the same idea.

**Behavior:** a click, ↓, Enter or Space opens the calendar on the chosen day, or on today. A click on a day picks it and closes the panel; the caption's year and month open the platform's own list. Arrow keys move by day and week, Home and End to the ends of the week, Page Up and Page Down by month (with Shift, by year). Esc or a click outside closes it and changes nothing; focus returns to the trigger.

- `clearable` puts "清除" in the panel while there is a value. Leave it out when the field is required.
- A value outside `min` and `max` still shows in the trigger, but the calendar opens on the nearest month with something to pick.
- Without `min` and `max` the year list runs from 100 years back to 20 years ahead.
- `name` submits the value with a form, and `required` takes part in the browser's validation.
- Read-only shows the value and doesn't open.

**Language:** the strings' `locale` decides how dates are written, the order of year and month, and the first day of the week (`weekStartsOn` overrides it). The calendar is Gregorian in every language.

**Look:**
- The trigger is identical to SelectPanel's, with a calendar in place of the chevron. Its edge stays the focus ring while the panel is open.
- The panel is the one Menu and Popover share. It always shows six weeks, so it doesn't change height under the pointer.
- The chosen day is a solid `action` fill; today is bold in `text-brand`, and is announced as the current date; days of the neighboring months are `text-muted`, and can be picked.
- A day has the corner of the buttons around it: rounded by default, a circle under `ShapeProvider shape="pill"`.

Values: `packages/react/src/recipes/calendar.ts` and `packages/react/src/recipes/picker.ts`; props: `packages/core/src/date-time.ts`.
