import {
  dateFormats,
  intersectBounds,
  nearestTime,
  type RangeValue,
  type TimeRangePickerOwnProps,
  withinBounds,
} from '@tuuject/koi-core';
import { css } from '@tuuject/koi-react/styled-system/css';
import { useState } from 'react';
import { ClockIcon } from '../icons.js';
import { Picker, PickerPanel, type TriggerAttributes, usePickerValue } from '../picker/Picker.js';
import { TimeColumns } from '../picker/TimeColumns.js';
import { clockTime } from '../picker/values.js';
import { useStrings } from '../strings.js';

export interface TimeRangePickerProps
  extends TimeRangePickerOwnProps<Event>,
    Omit<TriggerAttributes, keyof TimeRangePickerOwnProps> {
  /** The start, submitted with the form as `09:00`. */
  startName?: string;
  /** The end, submitted with the form as `18:00`. */
  endName?: string;
}

/** Picks a start and an end time. The end can't be before the start, unless `overnight` lets it mean the next day. */
export function TimeRangePicker({
  value: valueProp,
  defaultValue,
  onChange,
  min,
  max,
  minuteStep,
  overnight,
  clearable,
  startName,
  endName,
  ...rest
}: TimeRangePickerProps) {
  const t = useStrings();
  const [value, setValue] = usePickerValue(valueProp, defaultValue, onChange);
  const start = clockTime(value?.start);
  const end = clockTime(value?.end);
  const { time } = dateFormats(t.locale);
  return (
    <Picker
      {...rest}
      prompt={t.timeRangePlaceholder}
      icon={<ClockIcon />}
      text={start && end && `${time(start)} – ${end < start ? `${t.nextDay} ` : ''}${time(end)}`}
      parts={[
        { name: startName, value: value?.start ?? '' },
        { name: endName, value: value?.end ?? '' },
      ]}
    >
      {(close) => (
        <Panel
          {...{ min, max, minuteStep, overnight }}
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

interface PanelArgs extends Pick<TimeRangePickerOwnProps, 'min' | 'max' | 'minuteStep' | 'overnight' | 'clearable'> {
  value: RangeValue | null;
  onCommit: (value: RangeValue | null) => void;
}

function Panel({ value, clearable, onCommit, minuteStep, min, max, overnight }: PanelArgs) {
  const t = useStrings();
  const [start, setStart] = useState(value?.start ?? null);
  const [pickedEnd, setPickedEnd] = useState(value?.end ?? null);
  const bounds = { min, max };
  const endBounds = overnight || start === null ? bounds : intersectBounds(bounds, { min: start });
  // An end the start has passed goes along with it.
  const end = pickedEnd && (nearestTime(pickedEnd, endBounds, minuteStep) ?? pickedEnd);
  const complete = start !== null && end !== null && withinBounds(start, bounds) && withinBounds(end, endBounds);
  const submit = complete ? () => onCommit({ start, end }) : null;
  const shared = { onEnter: submit ?? undefined, step: minuteStep };
  return (
    <PickerPanel onClear={clearable ? () => onCommit(null) : undefined} onSubmit={submit}>
      <div className={css({ display: 'flex', gap: '4' })}>
        <TimeColumns {...shared} heading={t.rangeStart} value={start} bounds={bounds} onPick={setStart} />
        <TimeColumns
          {...shared}
          heading={t.rangeEnd}
          note={start !== null && end !== null && end < start ? t.nextDay : undefined}
          value={end}
          bounds={endBounds}
          onPick={setPickedEnd}
        />
      </div>
    </PickerPanel>
  );
}
