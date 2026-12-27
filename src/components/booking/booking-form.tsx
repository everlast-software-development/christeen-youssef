'use client';

import {
  Suspense,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
  type RefObject,
} from 'react';
import { useSearchParams } from 'next/navigation';
import { useForm, useWatch, type FieldPath } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { RowChoice } from '@/components/booking/choice';
import { DayPicker, TimePicker } from '@/components/booking/day-picker';
import {
  EMPTY,
  keepDraft,
  reachedByHistory,
  readDraft,
} from '@/components/booking/draft';
import { useBringUp } from '@/components/booking/use-bring-up';
import { CtaPill, CtaSubmit } from '@/components/ui/cta-pill';
import { Field, FieldError } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { PhoneField } from '@/components/ui/phone-field';
import { Textarea } from '@/components/ui/textarea';
import { countries } from '@/data/countries';
import { schedule } from '@/data/schedule';
import { findTreatment, treatments } from '@/data/treatments';
import {
  bookingMessage,
  bookingSchema,
  NOT_SURE,
  type BookingRequest,
  type BookingResponse,
  type BookingValues,
} from '@/lib/booking';
import { CLINIC_TEL, whatsappLink } from '@/lib/clinic';

/** Longer than the server allows itself to reach the mail server. */
const GIVE_UP_MS = 45_000;

/** What went wrong, in words. Everything else is the same whatever the cause. */
const REASONS: Partial<Record<Problem['code'], string>> = {
  rate_limited:
    'Several requests have come from your connection in the last few minutes, so the form has paused. It opens again within ten minutes.',
  unreachable: 'The page could not reach the server. Check your connection and try again.',
};

type Problem = {
  code: Exclude<BookingResponse, { success: true }>['code'] | 'unreachable';
  request: BookingRequest;
};

const noSubscription = () => () => {};

export function BookingForm({
  again,
  onSent,
}: {
  /** Opened in place of the confirmation, for another request. */
  again: boolean;
  onSent: (request: BookingRequest) => void;
}) {
  const [draft] = useState(readDraft);
  const {
    register,
    control,
    getValues,
    handleSubmit,
    reset,
    setValue,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<BookingValues, unknown, BookingRequest>({
    resolver: zodResolver(bookingSchema),
    defaultValues: draft.values,
  });

  const treatment = useWatch({ control, name: 'treatment' });
  const countryCode = useWatch({ control, name: 'country' });
  const notSure = treatment === NOT_SURE;

  const [problem, setProblem] = useState<Problem | null>(null);
  const problemRef = useRef<HTMLDivElement>(null);

  // Before the script takes over, the browser would post this form itself.
  const ready = useSyncExternalStore(
    noSubscription,
    () => true,
    () => false,
  );

  // Someone who has picked their own code keeps it, however late the answer.
  const pickedCountry = useRef(draft.pickedCountry);

  // For when they come back. See draft.ts.
  useEffect(
    () => () =>
      keepDraft({ values: getValues(), pickedCountry: pickedCountry.current }),
    [getValues],
  );

  const firstHeading = useRef<HTMLHeadingElement>(null);
  useBringUp(firstHeading, again);

  useEffect(() => {
    const abort = new AbortController();

    fetch('/api/country', { signal: abort.signal })
      .then((response) => (response.ok ? response.json() : null))
      .then((data: { countryCode?: string | null } | null) => {
        const known = countries.some(({ code }) => code === data?.countryCode);
        if (known && !pickedCountry.current) {
          setValue('country', data!.countryCode!);
        }
      })
      .catch(() => {
        // Offline, or the lookup failed. The UAE stands.
      });

    return () => abort.abort();
  }, [setValue]);

  // Pressing send again after a failure has to announce the new one too.
  useEffect(() => {
    if (problem) problemRef.current?.focus();
  }, [problem]);

  const send = async (request: BookingRequest) => {
    setProblem(null);

    let body: BookingResponse | null = null;
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(request),
        signal: AbortSignal.timeout(GIVE_UP_MS),
      });
      // A proxy can answer with a page of its own instead.
      body = await response.json().catch(() => null);
    } catch {
      setProblem({ code: 'unreachable', request });
      return;
    }

    if (body?.success) {
      // The next request is likely to be from the same phone, but for someone or
      // something else.
      const { country, phone, email } = getValues();
      reset({ ...EMPTY, country, phone, email });
      onSent(request);
      return;
    }

    // Only when the page has been open so long that a day it offered has passed.
    const wrong = Object.entries(body?.fields ?? {}).filter(([name]) => name in EMPTY);
    if (wrong.length) {
      wrong.forEach(([name, message], index) =>
        setError(
          name as FieldPath<BookingValues>,
          { message },
          { shouldFocus: index === 0 },
        ),
      );
      return;
    }

    setProblem({ code: body?.code ?? 'send_failed', request });
  };

  return (
    <form
      onSubmit={handleSubmit(send)}
      // Never reached with a script running. Without this a submit before then
      // would put someone's name and phone number in the address bar.
      method="post"
      action="/api/contact"
      noValidate
    >
      <Suspense fallback={null}>
        <TreatmentFromLink
          again={again}
          onFound={(slug) => setValue('treatment', slug, { shouldValidate: false })}
        />
      </Suspense>

      <noscript>
        <p className="mb-10 text-[1.0625rem]/[1.6]">
          This form needs JavaScript. Without it, call {schedule.phone} to book a
          consultation.
        </p>
      </noscript>

      {/* ---------------- What it is about ---------------- */}
      <Group
        id="treatment-title"
        title="What would you like help with?"
        headingRef={firstHeading}
      >
        {/* Above the list, which on a phone is as tall as the screen. */}
        <FieldError id="treatment-error" className="mt-0 mb-6">
          {errors.treatment?.message}
        </FieldError>
        <div
          role="radiogroup"
          aria-labelledby="treatment-title"
          aria-required
          aria-invalid={Boolean(errors.treatment)}
          aria-describedby={errors.treatment ? 'treatment-error' : undefined}
          className="group/radios grid grid-cols-1 border-b border-ink/15 sm:grid-cols-2 sm:gap-x-10"
        >
          {treatments.map(({ slug, name, concern }) => (
            <RowChoice
              key={slug}
              value={slug}
              title={name}
              note={concern}
              {...register('treatment')}
            />
          ))}
          <RowChoice
            value={NOT_SURE}
            title="Not sure yet"
            note="Describe it below instead"
            {...register('treatment')}
          />
        </div>

        <Field
          id="message"
          className="mt-9"
          label={
            notSure ? 'What have you noticed?' : 'Anything the clinic should know first?'
          }
          optional={!notSure}
          hint={
            notSure
              ? 'Say where it is and how long it has been there. A sentence is enough.'
              : undefined
          }
          error={errors.message?.message}
        >
          {(field) => <Textarea dir="auto" {...field} {...register('message')} />}
        </Field>
      </Group>

      {/* ---------------- When ---------------- */}
      <Group id="when-title" title="When would suit you?">
        <div className="space-y-12">
          <DayPicker register={register} control={control} error={errors.day?.message} />
          <TimePicker register={register} control={control} error={errors.time?.message} />
        </div>
      </Group>

      {/* ---------------- Who ---------------- */}
      <Group id="who-title" title="How can the clinic reach you?">
        <div className="grid grid-cols-1 gap-x-6 gap-y-8 sm:grid-cols-2">
          <Field id="name" label="Name" error={errors.name?.message} className="sm:col-span-2">
            {(field) => (
              <Input dir="auto" autoComplete="name" {...field} {...register('name')} />
            )}
          </Field>

          <Field id="phone" label="Phone" error={errors.phone?.message}>
            {(field) => (
              <PhoneField
                country={
                  countries.find(({ code }) => code === countryCode) ?? countries[0]
                }
                onCountryChange={({ code }) => {
                  pickedCountry.current = true;
                  setValue('country', code);
                }}
                {...field}
                {...register('phone')}
              />
            )}
          </Field>

          <Field id="email" label="Email" error={errors.email?.message}>
            {(field) => (
              <Input
                type="email"
                inputMode="email"
                autoComplete="email"
                {...field}
                {...register('email')}
              />
            )}
          </Field>
        </div>

        {/* A trap for bots, out of sight and out of the tab order. */}
        <div aria-hidden className="absolute left-0 size-px overflow-hidden opacity-0">
          <label htmlFor="leaveEmpty">Leave this empty</label>
          <input
            id="leaveEmpty"
            tabIndex={-1}
            autoComplete="off"
            {...register('leaveEmpty')}
          />
        </div>
      </Group>

      {/* ---------------- Send ---------------- */}
      <div className="border-t border-ink/15 pt-10">
        {problem && (
          <div
            ref={problemRef}
            tabIndex={-1}
            role="group"
            aria-labelledby="problem-title"
            aria-describedby="problem-reason"
            className="mb-10 scroll-my-32 rounded-2xl bg-rose-soft p-6 outline-none sm:p-8"
          >
            <h3 id="problem-title" className="text-display-xs">
              Your request was not sent
            </h3>
            <p id="problem-reason" className="mt-3 max-w-[58ch] text-[1.0625rem]/[1.6]">
              {REASONS[problem.code] ?? 'The form could not send it just now.'}{' '}
              Everything you typed is still here, and you can send the same request by
              WhatsApp.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
              <CtaPill
                href={whatsappLink(bookingMessage(problem.request))}
                label="Send it by WhatsApp"
              />
              <p className="text-[1.0625rem]">
                Or call{' '}
                <a
                  href={CLINIC_TEL}
                  className="inline-block py-2 underline decoration-ink/30 underline-offset-[0.3em] transition-colors duration-300 hover:decoration-ink"
                >
                  {schedule.phone}
                </a>
              </p>
            </div>
          </div>
        )}

        <div className="flex flex-col gap-7 sm:flex-row sm:items-start sm:gap-10">
          <CtaSubmit
            label="Send booking request"
            pendingLabel={ready ? undefined : 'Send booking request'}
            pending={!ready || isSubmitting}
            // After a failure the button that works is the one in the panel.
            variant={problem ? 'quiet' : 'solid'}
            className="shrink-0"
          />
          <div className="max-w-[46ch] space-y-2 text-base/[1.55] text-dusk">
            <p className="text-ink">
              This is a request. The clinic will contact you to confirm a time.
            </p>
            <p>
              Your details are sent to the clinic by email, to arrange the
              consultation. This site does not keep a copy.
            </p>
          </div>
        </div>
        <p role="status" className="sr-only">
          {isSubmitting ? 'Sending your request' : ''}
        </p>
      </div>
    </form>
  );
}

function Group({
  id,
  title,
  headingRef,
  children,
}: {
  id: string;
  title: string;
  /** Given to the one the focus can be sent to. */
  headingRef?: RefObject<HTMLHeadingElement | null>;
  children: ReactNode;
}) {
  return (
    <section
      aria-labelledby={id}
      className="relative mb-20 lg:mb-28"
    >
      <h2
        ref={headingRef}
        id={id}
        tabIndex={headingRef && -1}
        className="mb-8 text-display-sm outline-none!"
      >
        {title}
      </h2>
      {children}
    </section>
  );
}

/**
 * Chooses the treatment named in /reach-me?treatment=. On its own because
 * reading the query string leaves whatever does it, up to the nearest Suspense,
 * out of the prerendered page, and the rest of the form belongs in it.
 */
function TreatmentFromLink({
  again,
  onFound,
}: {
  again: boolean;
  onFound: (slug: string) => void;
}) {
  const slug = findTreatment(useSearchParams().get('treatment'))?.slug;
  // Already chosen from once, if they went away and came back or have sent it.
  const [settled] = useState(() => (again || reachedByHistory() ? slug : undefined));
  const found = useRef(onFound);

  useEffect(() => {
    found.current = onFound;
  });

  useEffect(() => {
    if (slug && slug !== settled) found.current(slug);
  }, [slug, settled]);

  return null;
}
