import {
  type DateTimeRangePickerOwnProps,
  dateFormats,
  intersectBounds,
  lastTime,
  nearestTime,
  parseDateTimeValue,
  parseDateValue,
  type RangeValue,
  splitDateTime,
  timeBoundsOn,
  withinBounds,
} from '@tuuject/koi-core';
import { picker } from '@tuuject/koi-react/styled-system/recipes';
import { useState } from 'react';
import { CalendarIcon } from '../icons.js';
import { type DateSpan, RangeCalendar } from '../picker/Calendar.js';
import { Picker, PickerPanel, type TriggerAttributes, usePickerValue } from '../picker/Picker.js';
import { TimeColumns } from '../picker/TimeColumns.js';
import { useStrings } from '../strings.js';

export interface DateTimeRangePickerProps
  extends DateTimeRangePickerOwnProps<Event>,
    Omit<TriggerAttributes, keyof DateTimeRangePickerOwnProps> {
  /** The start, submitted with the form as `2026-10-07T09:00`. */
  startName?: string;
  /** The end, submitted with the form as `2026-10-14T18:00`. */
  endName?: string;
}

/** Picks a start and an end, each a day and a time: one calendar for the days, a pair of time columns for each end. */
export function DateTimeRangePicker({
  value: valueProp,
  defaultValue,
  onChange,
  min,
  max,
  isDateDisabled,
  weekStartsOn,
  minuteStep,
  clearable,
  startName,
  endName,
  ...rest
}: DateTimeRangePickerProps) {
  const t = useStrings();
  const [value, setValue] = usePickerValue(valueProp, defaultValue, onChange);
  const start = parseDateTimeValue(value?.start);
  const end = parseDateTimeValue(value?.end);
  return (
    <Picker
      {...rest}
      prompt={t.dateTimeRangePlaceholder}
      icon={<CalendarIcon />}
      text={start && end && dateFormats(t.locale).dateTimeRange(start, end)}
      parts={[
        { name: startName, value: value?.start ?? '' },
        { name: endName, value: value?.end ?? '' },
      ]}
    >
      {(close) => (
        <Panel
          {...{ min, max, isDateDisabled, weekStartsOn, minuteStep }}
          value={start && end ? value : null}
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
  extends Pick<
    DateTimeRangePickerOwnProps,
    'min' | 'max' | 'isDateDisabled' | 'weekStartsOn' | 'minuteStep' | 'clearable'
  > {
  value: RangeValue | null;
  onCommit: (value: RangeValue | null) => void;
}

function Panel({ value, clearable, onCommit, minuteStep, min, max, isDateDisabled, weekStartsOn }: PanelArgs) {
  const t = useStrings();
  const s = picker();
  const { monthDay } = dateFormats(t.locale);
  const from = splitDateTime(value?.start);
  const to = splitDateTime(value?.end);
  const [days, setDays] = useState<DateSpan>({ start: from?.date ?? null, end: to?.date ?? null });
  // The whole of both days until the reader says otherwise, so two clicks are already a complete choice.
  const [pickedStart, setPickedStart] = useState(from?.time ?? '00:00');
  const [pickedEnd, setPickedEnd] = useState(to?.time ?? lastTime(minuteStep));

  // Both move to where the days allow them; within one day the end also stays after the start.
  const startBounds = timeBoundsOn(days.start, { min, max });
  const startTime = nearestTime(pickedStart, startBounds, minuteStep) ?? pickedStart;
  const oneDay = days.start !== null && days.start === days.end;
  const endBounds = intersectBounds(timeBoundsOn(days.end, { min, max }), oneDay ? { min: startTime } : {});
  const endTime = nearestTime(pickedEnd, endBounds, minuteStep) ?? pickedEnd;

  const start = days.start && `${days.start}T${startTime}`;
  const end = days.end && `${days.end}T${endTime}`;
  const complete = start && end && start <= end && withinBounds(start, { min, max }) && withinBounds(end, { min, max });
  const submit = complete ? () => onCommit({ start, end }) : null;
  const shared = { beside: true, onEnter: submit ?? undefined, step: minuteStep };
  const dayNote = (day: string | null) => {
    const d = parseDateValue(day);
    return d ? monthDay(d) : undefined;
  };
  return (
    <PickerPanel onClear={clearable ? () => onCommit(null) : undefined} onSubmit={submit}>
      <div className={s.content}>
        <RangeCalendar
          min={min?.slice(0, 10)}
          max={max?.slice(0, 10)}
          {...{ isDateDisabled, weekStartsOn }}
          value={days}
          onPick={setDays}
        />
        <div className={s.times}>
          <TimeColumns
            {...shared}
            heading={t.rangeStart}
            note={dayNote(days.start)}
            value={startTime}
            bounds={startBounds}
            onPick={setPickedStart}
          />
          <TimeColumns
            {...shared}
            heading={t.rangeEnd}
            note={dayNote(days.end)}
            value={endTime}
            bounds={endBounds}
            onPick={setPickedEnd}
          />
        </div>
      </div>
    </PickerPanel>
  );
}
