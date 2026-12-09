"use client";

import { useActionState, useEffect, useRef } from "react";
import { CheckCircle2, Loader2, Send } from "lucide-react";

import {
  submitEnquiry,
  type EnquiryActionState,
} from "@/app/actions/enquiries";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

const initialState: EnquiryActionState = { status: "idle", message: "" };

export function EnquiryForm({
  vehicleId,
  vehicleLabel,
  compact = false,
  className,
}: {
  vehicleId?: string;
  vehicleLabel?: string;
  compact?: boolean;
  className?: string;
}) {
  const [state, formAction, pending] = useActionState(
    submitEnquiry,
    initialState,
  );
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.status === "success") formRef.current?.reset();
  }, [state.status]);

  return (
    <form
      ref={formRef}
      action={formAction}
      className={cn("space-y-4", className)}
      noValidate
    >
      {vehicleId && <input type="hidden" name="vehicleId" value={vehicleId} />}
      <div className="absolute -left-[9999px]" aria-hidden="true">
        <label>
          Website
          <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div className={cn("grid gap-3", !compact && "sm:grid-cols-2")}>
        <div>
          <Label htmlFor="customerName" className="mb-1.5 block">
            Full name
          </Label>
          <Input
            id="customerName"
            name="customerName"
            autoComplete="name"
            placeholder="Your name"
            required
            aria-invalid={!!state.errors?.customerName}
          />
          {state.errors?.customerName && (
            <p className="mt-1.5 text-xs text-red-700">
              {state.errors.customerName[0]}
            </p>
          )}
        </div>
        <div>
          <Label htmlFor="phone" className="mb-1.5 block">
            Phone
          </Label>
          <Input
            id="phone"
            name="phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder="+255 7…"
            required
            aria-invalid={!!state.errors?.phone}
          />
          {state.errors?.phone && (
            <p className="mt-1.5 text-xs text-red-700">{state.errors.phone[0]}</p>
          )}
        </div>
      </div>

      <div>
        <Label htmlFor="email" className="mb-1.5 block">
          Email <span className="font-normal normal-case tracking-normal text-ink-muted">(optional)</span>
        </Label>
        <Input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          aria-invalid={!!state.errors?.email}
        />
        {state.errors?.email && (
          <p className="mt-1.5 text-xs text-red-700">{state.errors.email[0]}</p>
        )}
      </div>

      <div>
        <Label htmlFor="message" className="mb-1.5 block">
          Message
        </Label>
        <Textarea
          id="message"
          name="message"
          rows={compact ? 3 : 4}
          required
          defaultValue={
            vehicleLabel
              ? `I would like to know more about the ${vehicleLabel}. Is it available for a viewing?`
              : ""
          }
          aria-invalid={!!state.errors?.message}
        />
        {state.errors?.message && (
          <p className="mt-1.5 text-xs text-red-700">{state.errors.message[0]}</p>
        )}
      </div>

      <Button type="submit" className="w-full" size="lg" disabled={pending}>
        {pending ? (
          <>
            <Loader2 className="size-4 animate-spin" />
            Sending
          </>
        ) : (
          <>
            <Send className="size-4" />
            Send enquiry
          </>
        )}
      </Button>

      {state.status === "success" && (
        <p
          role="status"
          className="flex items-start gap-2 rounded-lg bg-success/10 px-3.5 py-3 text-xs leading-relaxed text-success"
        >
          <CheckCircle2 className="mt-0.5 size-4 shrink-0" />
          {state.message}
        </p>
      )}
      {state.status === "error" && (
        <p
          role="alert"
          className="rounded-lg bg-red-50 px-3.5 py-3 text-xs leading-relaxed text-red-800"
        >
          {state.message}
        </p>
      )}

      <p className="text-[0.65rem] leading-relaxed text-ink-muted">
        By sending this message you agree to our{" "}
        <a href="/privacy-policy" className="underline hover:text-ink">
          privacy policy
        </a>
        . We only use your details to respond to this enquiry.
      </p>
    </form>
  );
}
