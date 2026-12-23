import { type DatePickerOwnProps, dateFormats, parseDateValue } from '@tuuject/koi-core';
import { CalendarIcon } from '../icons.js';
import { SingleCalendar } from '../picker/Calendar.js';
import { Picker, PickerPanel, type TriggerAttributes, usePickerValue } from '../picker/Picker.js';
import { useStrings } from '../strings.js';

export interface DatePickerProps extends DatePickerOwnProps<Event>, Omit<TriggerAttributes, keyof DatePickerOwnProps> {
  /** Submitted with the form, as `2026-10-07`. */
  name?: string;
}

/** Picks a day from a month calendar. A click on the day picks it and closes the panel. */
export function DatePicker({
  value: valueProp,
  defaultValue,
  onChange,
  min,
  max,
  isDateDisabled,
  weekStartsOn,
  clearable,
  name,
  ...rest
}: DatePickerProps) {
  const t = useStrings();
  const [value, setValue] = usePickerValue(valueProp, defaultValue, onChange);
  const date = parseDateValue(value);
  return (
    <Picker
      {...rest}
      prompt={t.datePlaceholder}
      icon={<CalendarIcon />}
      text={date && dateFormats(t.locale).date(date)}
      parts={[{ name, value: value ?? '' }]}
    >
      {(close) => {
        const commit = (next: string | null) => {
          setValue(next);
          close();
        };
        return (
          <PickerPanel onClear={clearable && value !== null ? () => commit(null) : undefined}>
            <SingleCalendar {...{ min, max, isDateDisabled, weekStartsOn }} value={value} onPick={commit} />
          </PickerPanel>
        );
      }}
    </Picker>
  );
}
