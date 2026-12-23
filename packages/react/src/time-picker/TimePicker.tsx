import {
  type BoundsProps,
  currentTime,
  dateFormats,
  parseTimeValue,
  type TimeOwnProps,
  type TimePickerOwnProps,
  withinBounds,
} from '@tuuject/koi-core';
import { useState } from 'react';
import { ClockIcon } from '../icons.js';
import { Picker, PickerPanel, type TriggerAttributes, usePickerValue } from '../picker/Picker.js';
import { TimeColumns } from '../picker/TimeColumns.js';
import { clockTime } from '../picker/values.js';
import { useStrings } from '../strings.js';

export interface TimePickerProps extends TimePickerOwnProps<Event>, Omit<TriggerAttributes, keyof TimePickerOwnProps> {
  /** Submitted with the form, as `09:30`. */
  name?: string;
}

/** Picks a time of day, on the 24-hour clock, from a column of hours and one of minutes. */
export function TimePicker({
  value: valueProp,
  defaultValue,
  onChange,
  min,
  max,
  minuteStep,
  clearable,
  name,
  ...rest
}: TimePickerProps) {
  const t = useStrings();
  const [value, setValue] = usePickerValue(valueProp, defaultValue, onChange);
  const time = clockTime(value);
  return (
    <Picker
      {...rest}
      prompt={t.timePlaceholder}
      icon={<ClockIcon />}
      text={time && dateFormats(t.locale).time(time)}
      parts={[{ name, value: value ?? '' }]}
    >
      {(close) => (
        <Panel
          {...{ min, max, minuteStep }}
          value={parseTimeValue(value) ? value : null}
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

interface PanelArgs extends TimeOwnProps, BoundsProps {
  value: string | null;
  clearable?: boolean;
  onCommit: (value: string | null) => void;
}

function Panel({ value, clearable, onCommit, minuteStep, min, max }: PanelArgs) {
  const [draft, setDraft] = useState(value);
  const bounds = { min, max };
  const now = currentTime(new Date(), minuteStep);
  const submit = draft !== null && withinBounds(draft, bounds) ? () => onCommit(draft) : null;
  return (
    <PickerPanel
      onClear={clearable ? () => onCommit(null) : undefined}
      onNow={withinBounds(now, bounds) ? () => onCommit(now) : null}
      onSubmit={submit}
    >
      <TimeColumns value={draft} onPick={setDraft} onEnter={submit ?? undefined} bounds={bounds} step={minuteStep} />
    </PickerPanel>
  );
}
