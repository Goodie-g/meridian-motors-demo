"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  KeyRound,
  Loader2,
  Plus,
  Save,
  Trash2,
} from "lucide-react";

import {
  changePasswordAction,
  saveSettingsAction,
  type SettingsActionState,
} from "@/app/actions/settings";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import type {
  BusinessHour,
  DealershipService,
  DealershipSettings,
  SocialLinks,
} from "@/lib/types";
import { cn } from "@/lib/utils";

const initialState: SettingsActionState = { status: "idle", message: "" };

function Section({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="admin-panel p-5 md:p-6">
      <div className="mb-5 border-b border-line pb-3">
        <h2 className="text-sm font-semibold text-ink">{title}</h2>
        {description && (
          <p className="mt-1 text-[0.68rem] leading-relaxed text-ink-muted">
            {description}
          </p>
        )}
      </div>
      {children}
    </section>
  );
}

function Field({
  label,
  htmlFor,
  error,
  hint,
  children,
}: {
  label: string;
  htmlFor: string;
  error?: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <Label htmlFor={htmlFor} className="mb-1.5 block">
        {label}
      </Label>
      {children}
      {hint && !error && (
        <p className="mt-1 text-[0.65rem] text-ink-muted">{hint}</p>
      )}
      {error && <p className="mt-1 text-[0.68rem] text-red-700">{error}</p>}
    </div>
  );
}

function Feedback({ state }: { state: SettingsActionState }) {
  if (!state.message) return null;
  return (
    <div
      role={state.status === "error" ? "alert" : "status"}
      className={cn(
        "flex items-start gap-2 rounded-lg px-3.5 py-2.5 text-xs leading-relaxed",
        state.status === "success"
          ? "bg-success/10 text-success"
          : "bg-red-50 text-red-800",
      )}
    >
      {state.status === "success" ? (
        <CheckCircle2 className="mt-0.5 size-4 shrink-0" />
      ) : (
        <AlertCircle className="mt-0.5 size-4 shrink-0" />
      )}
      {state.message}
    </div>
  );
}

export function SettingsForm({
  settings,
  adminEmail,
  saveAction,
  passwordAction,
  previewMode = false,
}: {
  settings: DealershipSettings;
  adminEmail: string;
  saveAction?: typeof saveSettingsAction;
  passwordAction?: typeof changePasswordAction;
  previewMode?: boolean;
}) {
  const [state, formAction, pending] = useActionState(
    saveAction ?? saveSettingsAction,
    initialState,
  );
  const [passwordState, passwordFormAction, passwordPending] = useActionState(
    passwordAction ?? changePasswordAction,
    initialState,
  );
  const passwordFormRef = useRef<HTMLFormElement>(null);

  const [hours, setHours] = useState<BusinessHour[]>(
    settings.businessHours.length
      ? settings.businessHours
      : [{ days: "Monday - Friday", hours: "08:30 - 18:00" }],
  );
  const [social, setSocial] = useState<SocialLinks>(settings.socialLinks);
  const [services, setServices] = useState<DealershipService[]>(
    settings.services,
  );

  const error = (field: string) => state.errors?.[field]?.[0];
  const passwordError = (field: string) =>
    passwordState.errors?.[field]?.[0];

  useEffect(() => {
    if (passwordState.status === "success") passwordFormRef.current?.reset();
  }, [passwordState.status]);

  return (
    <div className="space-y-4">
      <form action={formAction}>
        <input type="hidden" name="businessHours" value={JSON.stringify(hours)} />
        <input type="hidden" name="socialLinks" value={JSON.stringify(social)} />
        <input type="hidden" name="services" value={JSON.stringify(services)} />

        <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_22rem] xl:items-start">
          <div className="space-y-4">
            {state.message && <Feedback state={state} />}

            <Section
              title="Showroom identity"
              description="The name, tagline and introduction used across the public site and metadata."
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <Field
                  label="Dealership name"
                  htmlFor="dealershipName"
                  error={error("dealershipName")}
                >
                  <Input
                    id="dealershipName"
                    name="dealershipName"
                    defaultValue={settings.dealershipName}
                    required
                  />
                </Field>
                <Field
                  label="Tagline"
                  htmlFor="tagline"
                  error={error("tagline")}
                >
                  <Input
                    id="tagline"
                    name="tagline"
                    defaultValue={settings.tagline}
                  />
                </Field>
                <div className="sm:col-span-2">
                  <Field
                    label="Description"
                    htmlFor="description"
                    error={error("description")}
                    hint="Used in structured data and as a fallback description."
                  >
                    <Textarea
                      id="description"
                      name="description"
                      rows={3}
                      defaultValue={settings.description}
                    />
                  </Field>
                </div>
                <Field
                  label="Founded year"
                  htmlFor="foundedYear"
                  error={error("foundedYear")}
                >
                  <Input
                    id="foundedYear"
                    name="foundedYear"
                    type="number"
                    defaultValue={settings.foundedYear}
                  />
                </Field>
                <Field
                  label="Display currency"
                  htmlFor="currency"
                  error={error("currency")}
                  hint="TZS by default. Applies to new listings."
                >
                  <Input
                    id="currency"
                    name="currency"
                    defaultValue={settings.currency}
                  />
                </Field>
              </div>
            </Section>

            <Section
              title="Contact & location"
              description="Shown in the header, footer, contact page and vehicle details."
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Phone" htmlFor="phone" error={error("phone")}>
                  <Input
                    id="phone"
                    name="phone"
                    defaultValue={settings.phone}
                    required
                  />
                </Field>
                <Field
                  label="Alternative phone"
                  htmlFor="phoneAlt"
                  error={error("phoneAlt")}
                >
                  <Input
                    id="phoneAlt"
                    name="phoneAlt"
                    defaultValue={settings.phoneAlt}
                  />
                </Field>
                <Field
                  label="WhatsApp"
                  htmlFor="whatsapp"
                  error={error("whatsapp")}
                >
                  <Input
                    id="whatsapp"
                    name="whatsapp"
                    defaultValue={settings.whatsapp}
                    required
                  />
                </Field>
                <Field label="Email" htmlFor="email" error={error("email")}>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    defaultValue={settings.email}
                    required
                  />
                </Field>
                <div className="sm:col-span-2">
                  <Field
                    label="Street address"
                    htmlFor="address"
                    error={error("address")}
                  >
                    <Input
                      id="address"
                      name="address"
                      defaultValue={settings.address}
                      required
                    />
                  </Field>
                </div>
                <Field label="City" htmlFor="city" error={error("city")}>
                  <Input
                    id="city"
                    name="city"
                    defaultValue={settings.city}
                    required
                  />
                </Field>
                <Field
                  label="Country"
                  htmlFor="country"
                  error={error("country")}
                >
                  <Input
                    id="country"
                    name="country"
                    defaultValue={settings.country}
                    required
                  />
                </Field>
                <div className="sm:col-span-2">
                  <Field
                    label="Map embed URL"
                    htmlFor="mapEmbedUrl"
                    error={error("mapEmbedUrl")}
                    hint="A Google Maps embed URL. Leave blank to hide the map."
                  >
                    <Input
                      id="mapEmbedUrl"
                      name="mapEmbedUrl"
                      defaultValue={settings.mapEmbedUrl}
                    />
                  </Field>
                </div>
              </div>
            </Section>

            <Section
              title="Opening hours"
              description="Displayed on the contact page and in the header."
            >
              <div className="space-y-2">
                {hours.map((entry, index) => (
                  <div key={index} className="flex gap-2">
                    <Input
                      value={entry.days}
                      onChange={(event) =>
                        setHours((current) =>
                          current.map((item, itemIndex) =>
                            itemIndex === index
                              ? { ...item, days: event.target.value }
                              : item,
                          ),
                        )
                      }
                      placeholder="Days"
                      aria-label={`Opening days row ${index + 1}`}
                      className="h-10 flex-1 text-sm"
                    />
                    <Input
                      value={entry.hours}
                      onChange={(event) =>
                        setHours((current) =>
                          current.map((item, itemIndex) =>
                            itemIndex === index
                              ? { ...item, hours: event.target.value }
                              : item,
                          ),
                        )
                      }
                      placeholder="08:30 - 18:00"
                      aria-label={`Opening hours row ${index + 1}`}
                      className="h-10 w-36 text-sm"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setHours((current) =>
                          current.filter((_, itemIndex) => itemIndex !== index),
                        )
                      }
                       aria-label={`Remove opening hours row ${index + 1}`}
                      className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-line text-ink-muted hover:border-red-200 hover:text-red-700"
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  </div>
                ))}
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="mt-3"
                onClick={() =>
                  setHours((current) => [...current, { days: "", hours: "" }])
                }
              >
                <Plus className="size-3.5" />
                Add row
              </Button>
            </Section>

            <Section
              title="Social profiles"
              description="Leave a field blank to hide that link in the footer."
            >
              <div className="grid gap-4 sm:grid-cols-2">
                {(
                  [
                    ["instagram", "Instagram"],
                    ["facebook", "Facebook"],
                    ["x", "X / Twitter"],
                    ["linkedin", "LinkedIn"],
                  ] as const
                ).map(([key, label]) => (
                  <Field
                    key={key}
                    label={label}
                    htmlFor={`social-${key}`}
                  >
                    <Input
                      id={`social-${key}`}
                      type="url"
                      value={social[key] ?? ""}
                      onChange={(event) =>
                        setSocial((current) => ({
                          ...current,
                          [key]: event.target.value,
                        }))
                      }
                      placeholder="https://"
                    />
                  </Field>
                ))}
              </div>
            </Section>
          </div>

          <aside className="space-y-4 xl:sticky xl:top-6">
            <Section
              title="Search appearance"
              description="Titles and descriptions used by Google and social sharing."
            >
              <div className="space-y-4">
                <Field
                  label="SEO title"
                  htmlFor="seoTitle"
                  error={error("seoTitle")}
                >
                  <Input
                    id="seoTitle"
                    name="seoTitle"
                    defaultValue={settings.seoTitle}
                  />
                </Field>
                <Field
                  label="SEO description"
                  htmlFor="seoDescription"
                  error={error("seoDescription")}
                >
                  <Textarea
                    id="seoDescription"
                    name="seoDescription"
                    rows={4}
                    defaultValue={settings.seoDescription}
                  />
                </Field>
              </div>
            </Section>

            <Section
              title="Showroom services"
              description="Toggle the services offered on the public services page."
            >
              <div className="space-y-2.5">
                {services.map((service, index) => (
                  <label
                    key={service.slug}
                    className="flex items-center justify-between gap-3 rounded-lg border border-line px-3 py-2.5"
                  >
                    <span className="text-xs font-medium text-ink">
                      {service.title}
                    </span>
                    <Switch
                      checked={service.enabled}
                      onCheckedChange={(checked) =>
                        setServices((current) =>
                          current.map((item, itemIndex) =>
                            itemIndex === index
                              ? { ...item, enabled: checked }
                              : item,
                          ),
                        )
                      }
                      aria-label={`Show ${service.title}`}
                    />
                  </label>
                ))}
              </div>
            </Section>

            <div className="admin-panel p-5">
              <Button
                type="submit"
                size="lg"
                className="w-full"
                disabled={pending}
              >
                {pending ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    Saving
                  </>
                ) : (
                  <>
                    <Save className="size-4" />
                    Save settings
                  </>
                )}
              </Button>
              <p className="mt-2.5 text-center text-[0.65rem] leading-relaxed text-ink-muted">
                {previewMode
                  ? "Saved in this browser only. The public website is unchanged."
                  : "Changes are visible across the site immediately."}
              </p>
            </div>
          </aside>
        </div>
      </form>

      <form
        ref={passwordFormRef}
        action={passwordFormAction}
        className="admin-panel p-5 md:p-6"
      >
        <div className="flex items-center gap-2 border-b border-line pb-3">
          <KeyRound className="size-4 text-ember" />
          <div>
            <h2 className="text-sm font-semibold text-ink">Sign-in password</h2>
            <p className="text-[0.68rem] text-ink-muted">
              Signed in as {adminEmail}
            </p>
            {previewMode && (
              <p className="mt-1 text-[0.65rem] leading-relaxed text-ink-muted">
                Password changes are disabled in the hosted preview — the demo
                sign-in is a browser-only gate.
              </p>
            )}
          </div>
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <Field
            label="Current password"
            htmlFor="currentPassword"
            error={passwordError("currentPassword")}
          >
            <Input
              id="currentPassword"
              name="currentPassword"
              type="password"
              autoComplete="current-password"
              required
              disabled={previewMode}
            />
          </Field>
          <Field
            label="New password"
            htmlFor="newPassword"
            error={passwordError("newPassword")}
            hint="10+ characters, upper and lower case, a number."
          >
            <Input
              id="newPassword"
              name="newPassword"
              type="password"
              autoComplete="new-password"
              required
              disabled={previewMode}
            />
          </Field>
          <Field
            label="Confirm new password"
            htmlFor="confirmPassword"
            error={passwordError("confirmPassword")}
          >
            <Input
              id="confirmPassword"
              name="confirmPassword"
              type="password"
              autoComplete="new-password"
              required
              disabled={previewMode}
            />
          </Field>
        </div>
        {passwordState.message && (
          <div className="mt-4">
            <Feedback state={passwordState} />
          </div>
        )}
        <Button
          type="submit"
          variant="outline"
          className="mt-4"
          disabled={previewMode || passwordPending}
        >
          {passwordPending ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              Updating
            </>
          ) : (
            "Update password"
          )}
        </Button>
      </form>
    </div>
  );
}
