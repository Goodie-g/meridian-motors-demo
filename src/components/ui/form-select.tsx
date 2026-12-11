"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

export interface FormSelectOption {
  value: string;
  label: string;
}

type FormSelectVariant = "field" | "compact" | "pill" | "bare" | "status";

const triggerVariants: Record<FormSelectVariant, string> = {
  field: "h-11 rounded-lg",
  compact: "h-10 rounded-lg pl-3 pr-8 text-[0.82rem]",
  pill: "h-10 w-auto rounded-full pl-4 pr-9 text-[0.78rem] font-medium",
  bare: "h-12 w-full rounded-xl border-0 bg-transparent pl-4 pr-9 text-sm shadow-none focus:border-transparent focus-visible:outline-none",
  status:
    "h-8 w-auto rounded-full pl-3 pr-8 text-[0.66rem] font-medium capitalize",
};

/*
 * Radix Select does not allow an empty string as an item value, but several
 * filters use "" for "Any". The empty option is stored under this sentinel and
 * translated back before it reaches the caller or a form field.
 */
const EMPTY_VALUE = "__empty__";

export function FormSelect({
  id,
  name,
  options,
  value,
  defaultValue = "",
  onValueChange,
  placeholder = "Select…",
  variant = "field",
  className,
  contentClassName,
  disabled,
  pending,
  ariaLabel,
}: {
  id?: string;
  name?: string;
  options: FormSelectOption[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  placeholder?: string;
  variant?: FormSelectVariant;
  className?: string;
  contentClassName?: string;
  disabled?: boolean;
  pending?: boolean;
  ariaLabel?: string;
}) {
  const controlled = value !== undefined;
  const [internal, setInternal] = useState(defaultValue);
  const current = controlled ? value : internal;
  const radixValue = current === "" ? EMPTY_VALUE : current;

  const change = (next: string) => {
    const actual = next === EMPTY_VALUE ? "" : next;
    if (!controlled) setInternal(actual);
    onValueChange?.(actual);
  };

  return (
    <>
      {name && <input type="hidden" name={name} value={current} />}
      <Select
        value={radixValue}
        onValueChange={change}
        disabled={disabled || pending}
      >
        <SelectTrigger
          id={id}
          aria-label={ariaLabel}
          className={cn(triggerVariants[variant], className)}
        >
          <SelectValue placeholder={placeholder} />
          {pending && (
            <Loader2 className="size-3 animate-spin text-ink-muted" />
          )}
        </SelectTrigger>
        <SelectContent className={contentClassName}>
          {options.map((option) => (
            <SelectItem
              key={option.value || EMPTY_VALUE}
              value={option.value || EMPTY_VALUE}
            >
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </>
  );
}
