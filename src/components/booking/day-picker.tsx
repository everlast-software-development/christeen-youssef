'use client';

import { useMemo, useState, useSyncExternalStore, type ReactNode } from 'react';
import { useWatch, type Control, type UseFormRegister } from 'react-hook-form';
import { PillChoice } from '@/components/booking/choice';
import { FieldError, Optional } from '@/components/ui/field';
import { schedule } from '@/data/schedule';
import {
  bookableDays,
  bookableTimes,
  clinicToday,
  dayLabel,
  timeLabel,
  type BookableDay,
  type BookingRequest,
  type BookingValues,
} from '@/lib/booking';

type PickerProps = {
  register: UseFormRegister<BookingValues>;
  control: Control<BookingValues, unknown, BookingRequest>;
  error?: string;
};

/** Weeks shown before "Show later days". */
const WEEKS_AT_FIRST = 3;

const columns = {
  gridTemplateColumns: `repeat(${schedule.workingDays.length}, minmax(0, 1fr))`,
};

const subscribe = (notify: () => void) => {
  const timer = window.setInterval(notify, 60_000);
  return () => window.clearInterval(timer);
};

type Cell = BookableDay & { column: number; opensMonth: boolean };

/** The bookable days as calendar rows, one per week. */
function inWeeks(days: BookableDay[]) {
  const weeks: Cell[][] = [];
  let last: Cell | undefined;

  for (const day of days) {
    const cell: Cell = {
      ...day,
      column: schedule.workingDays.indexOf(day.weekday),
      opensMonth: day.month !== last?.month,
    };
    if (!last || cell.column <= last.column) weeks.push([]);
    weeks[weeks.length - 1].push(cell);
    last = cell;
  }

  return weeks;
}

/**
 * The days the clinic works, laid out as its own calendar: a column for each
 * working day and none for the day it is closed.
 *
 * Which days those are depends on today in Abu Dhabi. The page is built ahead of
 * time, so they are worked out in the browser, and again if the page is still
 * open after midnight. The rows hold their height until then.
 */
export function DayPicker({ register, control, error }: PickerProps) {
  const today = useSyncExternalStore<number | null>(
    subscribe,
    clinicToday,
    () => null,
  );
  const weeks = useMemo(
    () => (today === null ? [] : inWeeks(bookableDays(today))),
    [today],
  );
  const chosen = useWatch({ control, name: 'day' });

  const [expanded, setExpanded] = useState(false);
  const later = weeks.slice(WEEKS_AT_FIRST).flat();
  const lastDay = later.at(-1);
  // Folding away the day someone has chosen would look like losing it.
  const holdsChoice = later.some((day) => day.value === chosen);
  const open = expanded || holdsChoice;

  return (
    <Picker
      id="day"
      label="Preferred day"
      answer={chosen && dayLabel(chosen)}
      error={error}
      any={
        <PillChoice outlined value="" className="px-5" {...register('day')}>
          Any day
        </PillChoice>
      }
    >
      <div
        aria-hidden
        style={columns}
        className="grid pb-2.5 text-center text-[0.95rem] text-dusk"
      >
        {schedule.workingDays.map((day) => (
          <span key={day}>{day.slice(0, 3)}</span>
        ))}
      </div>

      <div className="min-h-[13.6875rem] sm:min-h-[12.1875rem]">
        {weeks.slice(0, open ? undefined : WEEKS_AT_FIRST).map((week) => (
          <div
            key={week[0].value}
            style={columns}
            className="grid border-t border-ink/15 py-1"
          >
            {week.map((day) => (
              <PillChoice
                key={day.value}
                value={day.value}
                aria-label={day.label}
                className="min-h-16 sm:min-h-14"
                style={{ gridColumnStart: day.column + 1 }}
                {...register('day')}
              >
                <span className="flex flex-col items-center sm:flex-row sm:items-baseline sm:gap-1.5">
                  <span className="font-display text-[1.5rem]/[1.1] lining-nums">
                    {day.date}
                  </span>
                  {day.opensMonth && (
                    <span className="text-[0.95rem]/[1.1]">{day.month.slice(0, 3)}</span>
                  )}
                </span>
              </PillChoice>
            ))}
          </div>
        ))}
      </div>

      <div className="border-t border-ink/15">
        {!holdsChoice && lastDay && (
          <button
            type="button"
            aria-expanded={open}
            onClick={() => setExpanded((value) => !value)}
            className="mt-1 cursor-pointer py-2.5 font-medium text-eosin-deep underline decoration-eosin-deep/35 underline-offset-[0.35em] transition-colors duration-300 hover:decoration-eosin-deep"
          >
            {open
              ? 'Show fewer days'
              : `Show days up to ${lastDay.date} ${lastDay.month}`}
          </button>
        )}
      </div>
    </Picker>
  );
}

/** The hours the clinic is open, one choice for each. */
export function TimePicker({ register, control, error }: PickerProps) {
  const chosen = useWatch({ control, name: 'time' });

  return (
    <Picker
      id="time"
      label="Preferred time"
      answer={chosen && timeLabel(chosen)}
      error={error}
      any={
        <PillChoice outlined value="" className="px-5" {...register('time')}>
          Any time
        </PillChoice>
      }
    >
      <div className="grid grid-cols-4 border-y border-ink/15 py-1 sm:grid-cols-7">
        {bookableTimes.map(({ value, label }) => (
          <PillChoice key={value} value={value} {...register('time')}>
            <span className="font-display text-[1.3rem]/[1.1] lining-nums">{label}</span>
          </PillChoice>
        ))}
      </div>
    </Picker>
  );
}

/** One radio group: its name, what is chosen, and the way back to no preference. */
function Picker({
  id,
  label,
  answer,
  any,
  error,
  children,
}: {
  id: string;
  label: string;
  answer: string;
  any: ReactNode;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div
      role="radiogroup"
      aria-labelledby={`${id}-label`}
      aria-invalid={Boolean(error)}
      aria-describedby={error ? `${id}-error` : undefined}
    >
      <div className="mb-5 flex items-center justify-between gap-5">
        <p className="font-medium">
          <span id={`${id}-label`}>{label}</span>
          {/* Said back in full. A screen reader has already heard the radio. */}
          {answer ? (
            <span aria-hidden className="block font-normal text-eosin-deep sm:inline sm:pl-3">
              {answer}
            </span>
          ) : (
            <Optional />
          )}
        </p>
        {any}
      </div>
      <FieldError id={`${id}-error`} className="mt-0 mb-5">
        {error}
      </FieldError>
      {children}
    </div>
  );
}
