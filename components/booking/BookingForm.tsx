"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { animate } from "motion/react";
import * as m from "motion/react-m";
import {
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
  type FormEvent,
} from "react";
import {
  useForm,
  useFormState,
  useWatch,
  type FieldErrors,
} from "react-hook-form";

import { bookSession } from "@/app/actions/book-session";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { booking } from "@/content/booking";
import { programs } from "@/content/home";
import { HOVER_QUERY } from "@/hooks/useMediaQuery";
import { prefersReducedMotion } from "@/hooks/useReducedMotion";
import type { BookingPrefill } from "@/lib/store";
import { cn } from "@/lib/utils";

import { CONTROL, RequiredLabel, SelectField, TextField } from "./fields";
import { DEFAULT_COUNTRY, PhoneField } from "./PhoneField";
import {
  bookingSchema,
  CHALLENGE_MAX,
  FIELD_ORDER,
  MIN_FILL_MS,
  type BookingField,
  type BookingResult,
  type BookingValues,
} from "./schema";
import { SubjectChips } from "./SubjectChips";
import { SuccessState } from "./SuccessState";
import { Turnstile, type TurnstileHandle } from "./Turnstile";

const { fields, ui, messages } = booking;

/** Two-step mode: what is on the first step. */
const STEP_1: BookingField[] = ["parentName", "phone"];

const noSubscribe = () => () => {};

const DEFAULTS: BookingValues = {
  parentName: "",
  phone: { country: DEFAULT_COUNTRY, number: "" },
  pupilName: "",
  grade: "",
  board: "",
  subjects: [],
  challenge: "",
};

declare global {
  interface Window {
    dataLayer?: Record<string, unknown>[];
  }
}

type BookingFormProps = {
  gradeBand?: BookingPrefill["gradeBand"];
  /** Phones: two short steps instead of one long form. */
  twoStep?: boolean;
  /**
   * Before hydration, when twoStep is not known yet: CSS shows phones the
   * first step already (globals.css, .form-steps-pending), so that nothing
   * jumps when JavaScript decides. For /book.
   */
  phoneStepsBeforeHydration?: boolean;
  /** Phones: the fields scroll above a fixed submit bar. Needs a flex column. */
  sheet?: boolean;
  /** Focus the first field, unless that would open a touch keyboard. */
  autoFocus?: boolean;
  onDirtyChange?: (dirty: boolean) => void;
  onSuccess?: () => void;
  /** In the popup. Without it, success links back to the home page. */
  onClose?: () => void;
};

export function BookingForm({
  gradeBand,
  twoStep = false,
  phoneStepsBeforeHydration = false,
  sheet = false,
  autoFocus = false,
  onDirtyChange,
  onSuccess,
  onClose,
}: BookingFormProps) {
  const formRef = useRef<HTMLFormElement>(null);
  const honeypot = useRef<HTMLInputElement>(null);
  const openedAt = useRef(0);
  const turnstile = useRef<TurnstileHandle>(null);
  const busy = useRef(false);
  const subjectsLabel = useId();
  const [step, setStep] = useState(0);
  const hydrated = useSyncExternalStore(
    noSubscribe,
    () => true,
    () => false,
  );
  const pending = phoneStepsBeforeHydration && !hydrated;
  const [direction, setDirection] = useState(0);
  const [status, setStatus] = useState("");
  /** For screen readers, after the status: which fields need attention. */
  const [errorLabels, setErrorLabels] = useState<string[]>([]);
  const [done, setDone] = useState(false);

  const form = useForm<BookingValues>({
    resolver: zodResolver(bookingSchema),
    defaultValues: DEFAULTS,
    mode: "onTouched", // on blur, then on every change
    shouldFocusError: false, // done below, with a shake
  });
  const { control } = form;
  const { isDirty, isSubmitting } = useFormState({ control });
  const challenge = useWatch({ control, name: "challenge" });

  useEffect(() => {
    openedAt.current = Date.now();
    if (!autoFocus || !matchMedia(HOVER_QUERY).matches) return;
    // After the dialog has taken focus itself.
    const frame = requestAnimationFrame(() =>
      formRef.current
        ?.querySelector<HTMLElement>("[data-focus]")
        ?.focus({ preventScroll: true }),
    );
    return () => cancelAnimationFrame(frame);
  }, [autoFocus]);

  useEffect(() => onDirtyChange?.(isDirty), [isDirty, onDirtyChange]);

  // A new step starts at its first field.
  useEffect(() => {
    if (direction !== 0)
      formRef.current?.querySelector<HTMLElement>("[data-focus]")?.focus();
  }, [step, direction]);

  const shows = (field: BookingField) =>
    !twoStep || STEP_1.includes(field) === (step === 0);

  const goTo = (next: number) => {
    setStatus("");
    setErrorLabels([]);
    setDirection(next > step ? 1 : -1);
    setStep(next);
  };

  const showErrors = (errors: BookingField[], message: string) => {
    // Cleared first, so that the same message is announced again.
    setStatus("");
    const labels = FIELD_ORDER.filter((field) => errors.includes(field)).map(
      (field) => fields[field].label,
    );
    requestAnimationFrame(() => {
      setStatus(message);
      setErrorLabels(labels);
    });

    const first = FIELD_ORDER.find((field) => errors.includes(field));
    const item = formRef.current?.querySelector<HTMLElement>(
      `[data-field="${first}"]`,
    );
    if (!item) return;
    item.scrollIntoView({ block: "center" });
    item
      .querySelector<HTMLElement>("[data-focus]")
      ?.focus({ preventScroll: true });
    if (!prefersReducedMotion())
      animate(item, { x: [0, -7, 7, -5, 5, 0] }, { duration: 0.4 });
  };

  const onInvalid = (errors: FieldErrors<BookingValues>) =>
    showErrors(Object.keys(errors) as BookingField[], messages.invalid);

  const onNext = async () => {
    if (await form.trigger(STEP_1)) return goTo(1);
    showErrors(
      STEP_1.filter((field) => form.getFieldState(field).error),
      messages.invalid,
    );
  };

  const onValid = async (values: BookingValues) => {
    setStatus("");
    setErrorLabels([]);
    // People are never told off for being fast (autofill): just wait.
    const wait = MIN_FILL_MS + 200 - (Date.now() - openedAt.current);
    if (wait > 0) await new Promise((resolve) => setTimeout(resolve, wait));

    const turnstileToken = await turnstile.current?.getToken();
    const result = await bookSession({
      ...values,
      company: honeypot.current?.value ?? "",
      elapsedMs: Date.now() - openedAt.current,
      turnstileToken,
      source: location.pathname,
    }).catch((): BookingResult => ({ ok: false, message: messages.failed }));

    if (result.ok) {
      window.dataLayer?.push({ event: "booking_submitted" });
      onSuccess?.();
      setDone(true);
      return;
    }

    turnstile.current?.reset();
    const errors = Object.entries(result.fieldErrors ?? {}) as [
      BookingField,
      string,
    ][];
    for (const [field, message] of errors) form.setError(field, { message });
    const names = errors.map(([field]) => field);
    if (twoStep && names.some((name) => STEP_1.includes(name))) goTo(0);
    // Once the right step is on screen.
    requestAnimationFrame(() => showErrors(names, result.message));
  };

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (busy.current) return; // double submit
    busy.current = true;
    try {
      // Enter on the first step moves on.
      if (twoStep && step === 0) await onNext();
      else await form.handleSubmit(onValid, onInvalid)();
    } finally {
      busy.current = false;
    }
  };

  if (done) return <SuccessState onClose={onClose} />;

  return (
    <Form {...form}>
      <form
        ref={formRef}
        noValidate
        method="post" // never puts details in the URL, even before hydration
        onSubmit={onSubmit}
        className={cn(
          "relative",
          sheet && "flex min-h-0 flex-1 flex-col",
          pending && "form-steps-pending",
        )}
        onFocus={({ target }) => {
          // Phones: clear of the on-screen keyboard, once it has opened.
          if (!target.matches("input, textarea")) return;
          if (matchMedia(HOVER_QUERY).matches) return;
          setTimeout(() => target.scrollIntoView({ block: "center" }), 350);
        }}
      >
        {/* Honeypot: bots fill it, people never see it. */}
        <div
          aria-hidden
          className="pointer-events-none absolute size-px overflow-hidden opacity-0"
        >
          <input
            ref={honeypot}
            type="text"
            name="company"
            tabIndex={-1}
            autoComplete="off"
            data-1p-ignore
            data-lpignore="true"
          />
        </div>

        <div
          className={cn(
            sheet &&
              "min-h-0 flex-1 overflow-x-clip overflow-y-auto overscroll-contain px-5 pt-1 pb-6",
          )}
        >
          {(twoStep || pending) && (
            <div
              role="progressbar"
              aria-label={ui.progress}
              aria-valuemin={1}
              aria-valuemax={2}
              aria-valuenow={step + 1}
              className={cn("mb-6 flex gap-2", pending && "tablet:hidden")}
            >
              {[0, 1].map((segment) => (
                <div
                  key={segment}
                  className="h-1.5 flex-1 overflow-hidden rounded-full bg-border-soft"
                >
                  <div
                    className={cn(
                      "h-full origin-left rounded-full bg-gradient-brand transition-transform duration-500",
                      segment > step && "scale-x-0",
                    )}
                  />
                </div>
              ))}
            </div>
          )}

          <m.div
            key={twoStep ? step : "all"}
            initial={
              direction === 0 ? false : { x: direction * 48, opacity: 0 }
            }
            animate={{ x: 0, opacity: 1 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="grid gap-5 tablet:grid-cols-2 tablet:gap-x-4"
          >
            {shows("parentName") && (
              <TextField name="parentName" autoComplete="name" form={form} />
            )}

            {shows("phone") && (
              <FormField
                control={control}
                name="phone"
                render={({ field: { value, onChange, onBlur } }) => (
                  <FormItem data-field="phone" className="content-start">
                    <RequiredLabel>{fields.phone.label}</RequiredLabel>
                    <PhoneField
                      value={value}
                      onChange={onChange}
                      onBlur={onBlur}
                      className={cn(CONTROL, "border-input shadow-xs")}
                    />
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}

            {shows("pupilName") && (
              <TextField name="pupilName" autoComplete="off" form={form} />
            )}

            {shows("grade") && (
              <SelectField
                name="grade"
                form={form}
                options={fields.grade.options}
                first={
                  programs.bands.find((band) => band.id === gradeBand)
                    ?.gradeOptions
                }
              />
            )}

            {shows("board") && (
              <SelectField
                name="board"
                form={form}
                options={fields.board.options}
                className="tablet:col-span-2"
              />
            )}

            {shows("subjects") && (
              <FormField
                control={control}
                name="subjects"
                render={({ field: { value, onChange, onBlur } }) => (
                  <FormItem data-field="subjects" className="tablet:col-span-2">
                    <div
                      id={subjectsLabel}
                      className="text-sm leading-snug font-semibold"
                    >
                      {fields.subjects.label}
                      <span aria-hidden className="text-destructive">
                        {" *"}
                      </span>
                      <span className="sr-only"> (required)</span>
                    </div>
                    <SubjectChips
                      options={fields.subjects.options}
                      value={value}
                      onChange={onChange}
                      onBlur={onBlur}
                      labelId={subjectsLabel}
                    />
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}

            {shows("challenge") && (
              <FormField
                control={control}
                name="challenge"
                render={({ field }) => (
                  <FormItem
                    data-field="challenge"
                    className="tablet:col-span-2"
                  >
                    <FormLabel className="block leading-snug font-semibold">
                      {fields.challenge.label}:
                    </FormLabel>
                    <FormDescription className="text-muted-ink">
                      {`"${fields.challenge.question}"`}
                    </FormDescription>
                    <FormControl>
                      <Textarea
                        {...field}
                        rows={4}
                        maxLength={CHALLENGE_MAX}
                        className="max-h-60 min-h-30 rounded-xl bg-white"
                      />
                    </FormControl>
                    <p
                      aria-hidden
                      data-generated
                      className="text-right font-sans text-xs text-muted-ink"
                    >
                      {challenge.length}/{CHALLENGE_MAX}
                    </p>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}
          </m.div>
          <Turnstile ref={turnstile} />
        </div>

        <div
          className={cn(
            sheet
              ? "shrink-0 border-t border-border-soft bg-white px-5 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]"
              : "mt-6",
          )}
        >
          <p
            role="status"
            aria-live="polite"
            className={cn(
              "text-center font-sans text-sm font-medium text-destructive",
              status && "mb-3",
            )}
          >
            {status}
            {status && errorLabels.length > 0 && (
              <span className="sr-only"> {errorLabels.join(", ")}.</span>
            )}
          </p>
          <div className="flex gap-3">
            {twoStep && step === 1 && (
              <Button
                type="button"
                variant="outline"
                className="h-auto min-h-13 rounded-xl"
                disabled={isSubmitting}
                onClick={() => goTo(0)}
              >
                {ui.back}
              </Button>
            )}
            <Button
              type="submit"
              variant="brand"
              disabled={isSubmitting}
              aria-busy={isSubmitting}
              className="h-auto min-h-13 min-w-0 flex-1 rounded-xl px-3 py-2 text-base leading-tight text-balance whitespace-normal disabled:opacity-80"
            >
              {isSubmitting && <Loader2 aria-hidden className="animate-spin" />}
              {pending ? (
                <>
                  <span className="tablet:hidden">{ui.next}</span>
                  <span className="max-tablet:hidden">{booking.submit}</span>
                </>
              ) : twoStep && step === 0 ? (
                ui.next
              ) : (
                booking.submit
              )}
              {isSubmitting && <span className="sr-only">{ui.sending}</span>}
            </Button>
          </div>
        </div>
      </form>
    </Form>
  );
}
