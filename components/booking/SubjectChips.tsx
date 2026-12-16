"use client";

import {
  Atom,
  Check,
  Dna,
  FlaskConical,
  Microscope,
  Sigma,
  type LucideIcon,
} from "lucide-react";
import { motion } from "motion/react";

import { useFormField } from "@/components/ui/form";
import type { SelectOption } from "@/content/types";
import { cn } from "@/lib/utils";

const ICONS: Record<string, LucideIcon> = {
  Physics: Atom,
  Chemistry: FlaskConical,
  Mathematics: Sigma,
  Biology: Dna,
  "General Science": Microscope,
};

type SubjectChipsProps = {
  options: SelectOption[];
  value: string[];
  onChange: (value: string[]) => void;
  onBlur: () => void;
  labelId: string;
};

/** Multi-select. Use inside a <FormItem>. */
export function SubjectChips({
  options,
  value,
  onChange,
  onBlur,
  labelId,
}: SubjectChipsProps) {
  const { error, formMessageId } = useFormField();

  const toggle = (subject: string) =>
    onChange(
      options
        .map((option) => option.value)
        .filter((item) =>
          item === subject ? !value.includes(item) : value.includes(item),
        ),
    );

  return (
    <div
      role="group"
      aria-labelledby={labelId}
      aria-describedby={error ? formMessageId : undefined}
      className="grid grid-cols-2 gap-2 tablet:flex tablet:flex-wrap"
      onBlur={(event) => {
        // Only when focus leaves the whole group.
        if (!event.currentTarget.contains(event.relatedTarget)) onBlur();
      }}
    >
      {options.map((option, index) => {
        const checked = value.includes(option.value);
        const Icon = checked ? Check : ICONS[option.value];
        return (
          <motion.button
            key={option.value}
            type="button"
            role="checkbox"
            aria-checked={checked}
            data-focus={index === 0 ? "" : undefined}
            whileTap={{ scale: 0.95 }}
            animate={{ scale: checked ? [1, 1.06, 1] : 1 }}
            transition={{ duration: 0.3 }}
            onClick={() => toggle(option.value)}
            className={cn(
              "flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-full border px-3.5 py-2 text-sm leading-tight font-semibold transition-colors",
              checked
                ? "border-ampy-royal bg-ampy-royal text-white"
                : "border-border-soft bg-white text-ampy-navy hover:border-ampy-royal",
              error && "border-destructive ring-[3px] ring-destructive/20",
            )}
          >
            {Icon && <Icon aria-hidden className="size-4 shrink-0" />}
            {option.label}
          </motion.button>
        );
      })}
    </div>
  );
}
