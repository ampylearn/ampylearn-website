"use client";

import {
  getCountries,
  getCountryCallingCode,
  type CountryCode,
} from "libphonenumber-js";
import { ChevronDown } from "lucide-react";

import { Input } from "@/components/ui/input";
import { useFormField } from "@/components/ui/form";
import { booking } from "@/content/booking";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { cn } from "@/lib/utils";

export const DEFAULT_COUNTRY = "IN";

/** "IN" → 🇮🇳 (Windows has no flags and shows the letters) */
const flag = (country: string) =>
  String.fromCodePoint(
    ...[...country].map((letter) => 0x1f1a5 + letter.charCodeAt(0)),
  );

const code = (country: string) =>
  `+${getCountryCallingCode(country as CountryCode)}`;

function countryList() {
  const names = new Intl.DisplayNames(["en"], { type: "region" });
  return getCountries()
    .map((country) => ({ country, name: names.of(country) ?? country }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

type Phone = { country: string; number: string };

type PhoneFieldProps = {
  value: Phone;
  onChange: (value: Phone) => void;
  onBlur: () => void;
  className?: string;
};

/** Use inside a <FormItem>. */
export function PhoneField({
  value,
  onChange,
  onBlur,
  className,
}: PhoneFieldProps) {
  const { error, formItemId, formMessageId } = useFormField();
  // Country names can differ between Node and the browser: list them there only.
  const inBrowser = useMediaQuery("all");
  const countries = inBrowser
    ? countryList()
    : [{ country: DEFAULT_COUNTRY as string, name: "India" }];

  return (
    <div className="flex gap-2">
      {/* A native select: best for a list this long, above all on phones. */}
      <div
        className={cn(
          className,
          "focus-ring-within relative flex shrink-0 items-center gap-1.5 px-3",
        )}
      >
        {/* data-generated: the country's flag and code, not copy. */}
        <span
          data-generated
          aria-hidden
          className="text-base whitespace-nowrap"
        >
          {flag(value.country)} {code(value.country)}
        </span>
        <ChevronDown aria-hidden className="size-4 opacity-50" />
        <select
          aria-label={booking.ui.country}
          autoComplete="off"
          value={value.country}
          onChange={(event) =>
            onChange({ ...value, country: event.target.value })
          }
          className="absolute inset-0 w-full cursor-pointer text-base opacity-0"
        >
          {countries.map(({ country, name }) => (
            <option key={country} value={country}>
              {name} ({code(country)})
            </option>
          ))}
        </select>
      </div>
      <Input
        id={formItemId}
        data-focus=""
        type="tel"
        inputMode="tel"
        autoComplete="tel"
        maxLength={30}
        aria-required
        aria-invalid={!!error}
        aria-describedby={error ? formMessageId : undefined}
        value={value.number}
        onChange={(event) => onChange({ ...value, number: event.target.value })}
        onBlur={onBlur}
        className={className}
      />
    </div>
  );
}
