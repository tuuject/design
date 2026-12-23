import {
  currentTime,
  type DateTimePickerOwnProps,
  dateFormats,
  nearestTime,
  parseDateTimeValue,
  splitDateTime,
  timeBoundsOn,
  toDateValue,
  withinBounds,
} from '@tuuject/koi-core';
import { picker } from '@tuuject/koi-react/styled-system/recipes';
import { useState } from 'react';
import { CalendarIcon } from '../icons.js';
import { SingleCalendar } from '../picker/Calendar.js';
import { Picker, PickerPanel, type TriggerAttributes, usePickerValue } from '../picker/Picker.js';
import { TimeColumns } from '../picker/TimeColumns.js';
import { useStrings } from '../strings.js';

export interface DateTimePickerProps
  extends DateTimePickerOwnProps<Event>,
    Omit<TriggerAttributes, keyof DateTimePickerOwnProps> {
  /** Submitted with the form, as `2026-10-07T09:30`. */
  name?: string;
}

/** Picks a day and a time of day together: a calendar with the time columns beside it. */
export function DateTimePicker({
  value: valueProp,
  defaultValue,
  onChange,
  min,
  max,
  isDateDisabled,
  weekStartsOn,
  minuteStep,
  clearable,
  name,
  ...rest
}: DateTimePickerProps) {
  const t = useStrings();
  const [value, setValue] = usePickerValue(valueProp, defaultValue, onChange);
  const date = parseDateTimeValue(value);
  return (
    <Picker
      {...rest}
      prompt={t.dateTimePlaceholder}
      icon={<CalendarIcon />}
      text={date && dateFormats(t.locale).dateTime(date)}
      parts={[{ name, value: value ?? '' }]}
    >
      {(close) => (
        <Panel
          {...{ min, max, isDateDisabled, weekStartsOn, minuteStep }}
          value={value}
          clearable={clearable && value !== null}
          onCommit={(next) => {
            setValue(next);
            close();
          }}
        />
      )}
    </Picker>
  );
}

interface PanelArgs
  extends Pick<DateTimePickerOwnProps, 'min' | 'max' | 'isDateDisabled' | 'weekStartsOn' | 'minuteStep' | 'clearable'> {
  value: string | null;
  onCommit: (value: string | null) => void;
}

function Panel({ value, clearable, onCommit, minuteStep, min, max, isDateDisabled, weekStartsOn }: PanelArgs) {
  const s = picker();
  const initial = splitDateTime(value);
  const [date, setDate] = useState(initial?.date ?? null);
  // Midnight until the reader says otherwise, so a day alone is already a complete choice.
  const [picked, setPicked] = useState(initial?.time ?? '00:00');
  const bounds = timeBoundsOn(date, { min, max });
  const time = nearestTime(picked, bounds, minuteStep) ?? picked;
  const allowed = (next: string) => withinBounds(next, { min, max }) && !isDateDisabled?.(next.slice(0, 10));
  const draft = date && `${date}T${time}`;
  const submit = draft && allowed(draft) ? () => onCommit(draft) : null;
  const clock = new Date();
  const now = `${toDateValue(clock)}T${currentTime(clock, minuteStep)}`;
  return (
    <PickerPanel
      onClear={clearable ? () => onCommit(null) : undefined}
      onNow={allowed(now) ? () => onCommit(now) : null}
      onSubmit={submit}
    >
      <div className={s.content}>
        <SingleCalendar
          min={min?.slice(0, 10)}
          max={max?.slice(0, 10)}
          {...{ isDateDisabled, weekStartsOn }}
          value={date}
          onPick={setDate}
        />
        <div className={s.times}>
          <TimeColumns
            beside
            value={time}
            onPick={setPicked}
            onEnter={submit ?? undefined}
            bounds={bounds}
            step={minuteStep}
          />
        </div>
      </div>
    </PickerPanel>
  );
}
