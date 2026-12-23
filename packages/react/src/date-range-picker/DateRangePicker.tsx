import { type DateRangePickerOwnProps, dateFormats, parseDateValue, type RangeValue } from '@tuuject/koi-core';
import { useState } from 'react';
import { CalendarIcon } from '../icons.js';
import { type CalendarArgs, type DateSpan, RangeCalendar } from '../picker/Calendar.js';
import { Picker, PickerPanel, type TriggerAttributes, usePickerValue } from '../picker/Picker.js';
import { useStrings } from '../strings.js';

export interface DateRangePickerProps
  extends DateRangePickerOwnProps<Event>,
    Omit<TriggerAttributes, keyof DateRangePickerOwnProps> {
  /** The start, submitted with the form as `2026-10-07`. */
  startName?: string;
  /** The end, submitted with the form as `2026-10-14`. */
  endName?: string;
}

/** Picks a first and a last day. The second click picks the range and closes the panel. */
export function DateRangePicker({
  value: valueProp,
  defaultValue,
  onChange,
  min,
  max,
  isDateDisabled,
  weekStartsOn,
  clearable,
  startName,
  endName,
  ...rest
}: DateRangePickerProps) {
  const t = useStrings();
  const [value, setValue] = usePickerValue(valueProp, defaultValue, onChange);
  const start = parseDateValue(value?.start);
  const end = parseDateValue(value?.end);
  return (
    <Picker
      {...rest}
      prompt={t.dateRangePlaceholder}
      icon={<CalendarIcon />}
      text={start && end && dateFormats(t.locale).dateRange(start, end)}
      parts={[
        { name: startName, value: value?.start ?? '' },
        { name: endName, value: value?.end ?? '' },
      ]}
    >
      {(close) => {
        const commit = (next: RangeValue | null) => {
          setValue(next);
          close();
        };
        return (
          <PickerPanel onClear={clearable && value !== null ? () => commit(null) : undefined}>
            <Panel {...{ min, max, isDateDisabled, weekStartsOn }} value={value} onCommit={commit} />
          </PickerPanel>
        );
      }}
    </Picker>
  );
}

interface PanelArgs extends CalendarArgs {
  value: RangeValue | null;
  onCommit: (value: RangeValue) => void;
}

function Panel({ value, onCommit, ...calendar }: PanelArgs) {
  const [span, setSpan] = useState<DateSpan>(value ?? { start: null, end: null });
  return (
    <RangeCalendar
      {...calendar}
      wide
      value={span}
      onPick={({ start, end }) => {
        setSpan({ start, end });
        if (start !== null && end !== null) {
          onCommit({ start, end });
        }
      }}
    />
  );
}
