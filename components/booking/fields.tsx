"use client";

import type { useForm } from "react-hook-form";

import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { booking } from "@/content/booking";
import type { SelectOption } from "@/content/types";
import { cn } from "@/lib/utils";

import { NAME_MAX, type BookingValues } from "./schema";

const { fields, ui } = booking;

/** The look shared by every input. */
export const CONTROL =
  "h-12 rounded-xl border border-input bg-white aria-invalid:ring-[3px]";

type BookingFormApi = ReturnType<typeof useForm<BookingValues>>;

/** The input itself says it is required: the "*" is only for the eye. */
export function RequiredLabel({ children }: { children: string }) {
  return (
    <FormLabel className="block leading-snug font-semibold">
      {children}
      <span aria-hidden className="text-destructive">
        {" *"}
      </span>
    </FormLabel>
  );
}

type TextFieldProps = {
  name: "parentName" | "pupilName";
  autoComplete: string;
  form: BookingFormApi;
};

export function TextField({ name, autoComplete, form }: TextFieldProps) {
  return (
    <FormField
      control={form.control}
      name={name}
      render={({ field }) => (
        <FormItem data-field={name} className="content-start">
          <RequiredLabel>{fields[name].label}</RequiredLabel>
          <FormControl>
            <Input
              {...field}
              data-focus=""
              type="text"
              autoComplete={autoComplete}
              maxLength={NAME_MAX}
              aria-required
              className={CONTROL}
            />
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  );
}

type SelectFieldProps = {
  name: "grade" | "board";
  form: BookingFormApi;
  options: SelectOption[];
  /** Shown at the top of the list, highlighted. */
  first?: string[];
  className?: string;
};

export function SelectField({
  name,
  form,
  options,
  first,
  className,
}: SelectFieldProps) {
  const top = options.filter(({ value }) => first?.includes(value));
  const rest = options.filter((option) => !top.includes(option));

  return (
    <FormField
      control={form.control}
      name={name}
      render={({ field: { value, onChange, onBlur } }) => (
        <FormItem data-field={name} className={cn("content-start", className)}>
          <RequiredLabel>{fields[name].label}</RequiredLabel>
          <Select
            value={value}
            onValueChange={onChange}
            onOpenChange={(open) => !open && onBlur()}
          >
            <FormControl>
              <SelectTrigger
                data-focus=""
                aria-required
                className={cn(CONTROL, "w-full data-[size=default]:h-12")}
              >
                <SelectValue placeholder={ui.select} />
              </SelectTrigger>
            </FormControl>
            <SelectContent position="popper">
              {top.length > 0 && (
                <>
                  <SelectGroup>
                    {top.map((option) => (
                      <SelectItem
                        key={option.value}
                        value={option.value}
                        className="bg-ampy-cyan/15 text-base font-semibold"
                      >
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                  <SelectSeparator />
                </>
              )}
              <SelectGroup>
                {rest.map((option) => (
                  <SelectItem
                    key={option.value}
                    value={option.value}
                    className="text-base"
                  >
                    {option.label}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
          <FormMessage />
        </FormItem>
      )}
    />
  );
}
