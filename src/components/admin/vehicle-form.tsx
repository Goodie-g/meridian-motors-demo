"use client";

import { useActionState, useRef, useState } from "react";
import Image from "next/image";
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  Check,
  ImagePlus,
  Loader2,
  Plus,
  Save,
  Star,
  Trash2,
  UploadCloud,
  X,
} from "lucide-react";

import {
  saveVehicleAction,
  type VehicleActionState,
} from "@/app/actions/vehicles";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import {
  BODY_TYPES,
  CONDITIONS,
  DRIVE_TYPES,
  FEATURE_CATALOG,
  FUEL_TYPES,
  TRANSMISSIONS,
} from "@/lib/constants";
import type { FeatureCategory, Vehicle } from "@/lib/types";
import type { UploadedImage } from "@/lib/sandbox/types";
import { cn } from "@/lib/utils";

const initialState: VehicleActionState = { status: "idle", message: "" };

function isInlineImage(url: string) {
  return url.startsWith("data:") || url.startsWith("blob:");
}

type ImageDraft = {
  url: string;
  storagePath: string;
  altText: string;
  isPrimary: boolean;
};

type FeatureDraft = { name: string; category: FeatureCategory };

function Section({
  title,
  description,
  children,
  className,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("admin-panel p-5 md:p-6", className)}>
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
  className,
  children,
}: {
  label: string;
  htmlFor?: string;
  error?: string;
  hint?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={className}>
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

function SelectField({
  name,
  label,
  options,
  defaultValue,
  error,
  className,
}: {
  name: string;
  label: string;
  options: readonly string[];
  defaultValue?: string;
  error?: string;
  className?: string;
}) {
  return (
    <Field label={label} htmlFor={name} error={error} className={className}>
      <select
        id={name}
        name={name}
        defaultValue={defaultValue}
        className="h-11 w-full rounded-lg border border-line bg-paper px-3 text-sm text-ink focus:border-ink focus:outline-none"
      >
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </Field>
  );
}

export function VehicleForm({
  vehicle,
  currency,
  action,
  upload,
}: {
  vehicle?: Vehicle;
  currency: string;
  action?: typeof saveVehicleAction;
  upload?: (files: File[]) => Promise<UploadedImage[]>;
}) {
  const [state, formAction, pending] = useActionState(
    action ?? saveVehicleAction,
    initialState,
  );
  const formRef = useRef<HTMLFormElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const [images, setImages] = useState<ImageDraft[]>(
    vehicle?.images.map((image, index) => ({
      url: image.url,
      storagePath: image.storagePath,
      altText: image.altText,
      isPrimary: index === 0,
    })) ?? [],
  );
  const [features, setFeatures] = useState<FeatureDraft[]>(
    vehicle?.features.map((feature) => ({
      name: feature.name,
      category: feature.category,
    })) ?? [],
  );
  const [uploading, setUploading] = useState(false);
  const [uploadMessage, setUploadMessage] = useState<string | null>(null);
  const [customFeature, setCustomFeature] = useState("");
  const [customCategory, setCustomCategory] =
    useState<FeatureCategory>("Comfort");

  const error = (field: string) => state.errors?.[field]?.[0];

  const moveImage = (index: number, direction: number) => {
    setImages((current) => {
      const next = [...current];
      const target = index + direction;
      if (target < 0 || target >= next.length) return current;
      [next[index], next[target]] = [next[target], next[index]];
      return next.map((image, position) => ({
        ...image,
        isPrimary: position === 0,
      }));
    });
  };

  const setCover = (index: number) => {
    setImages((current) => {
      const next = [...current];
      const [chosen] = next.splice(index, 1);
      return [chosen, ...next].map((image, position) => ({
        ...image,
        isPrimary: position === 0,
      }));
    });
  };

  const handleUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploadMessage(null);
    setUploading(true);

    try {
      const selected = Array.from(files);
      const remaining = 12 - images.length;

      if (remaining <= 0) {
        setUploadMessage("Galleries are limited to 12 photographs.");
        return;
      }

      if (upload) {
        const prepared = await upload(selected.slice(0, remaining));
        if (selected.length > remaining) {
          setUploadMessage(
            "Galleries are limited to 12 photographs — extra files were skipped.",
          );
        }
        setImages((current) => [
          ...current,
          ...prepared.map((item, index) => ({
            url: item.url,
            storagePath: item.storagePath,
            altText:
              item.altText || `Photograph ${current.length + index + 1}`,
            isPrimary: current.length === 0 && index === 0,
          })),
        ]);
        return;
      }

      for (const file of selected) {
        if (images.length >= 12) {
          setUploadMessage("Galleries are limited to 12 photographs.");
          break;
        }
        const body = new FormData();
        body.append("file", file);
        body.append("altText", file.name.replace(/[-_]/g, " "));
        const response = await fetch("/api/uploads", {
          method: "POST",
          body,
        });
        const payload = (await response.json()) as {
          url?: string;
          storagePath?: string;
          altText?: string;
          error?: string;
        };
        if (!response.ok || !payload.url || !payload.storagePath) {
          throw new Error(payload.error ?? "Upload failed.");
        }
        setImages((current) => [
          ...current,
          {
            url: payload.url!,
            storagePath: payload.storagePath!,
            altText: payload.altText ?? file.name,
            isPrimary: current.length === 0,
          },
        ]);
      }
    } catch (uploadError) {
      setUploadMessage(
        uploadError instanceof Error
          ? uploadError.message
          : "That image could not be uploaded.",
      );
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const toggleFeature = (name: string, category: FeatureCategory) => {
    setFeatures((current) => {
      const exists = current.some((feature) => feature.name === name);
      return exists
        ? current.filter((feature) => feature.name !== name)
        : [...current, { name, category }];
    });
  };

  const addCustomFeature = () => {
    const name = customFeature.trim();
    if (!name) return;
    if (features.some((feature) => feature.name.toLowerCase() === name.toLowerCase()))
      return;
    setFeatures((current) => [...current, { name, category: customCategory }]);
    setCustomFeature("");
  };

  return (
    <form ref={formRef} action={formAction}>
      {vehicle && <input type="hidden" name="id" value={vehicle.id} />}
      <input type="hidden" name="features" value={JSON.stringify(features)} />
      <input type="hidden" name="images" value={JSON.stringify(images)} />

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_20rem] xl:items-start">
        <div className="space-y-4">
          {state.status === "error" && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
            >
              <AlertCircle className="mt-0.5 size-4 shrink-0" />
              {state.message}
            </div>
          )}

          <Section
            title="The vehicle"
            description="How the car is identified in the inventory and on the website."
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Make" htmlFor="make" error={error("make")}>
                <Input
                  id="make"
                  name="make"
                  defaultValue={vehicle?.make}
                  placeholder="Toyota"
                  required
                />
              </Field>
              <Field label="Model" htmlFor="model" error={error("model")}>
                <Input
                  id="model"
                  name="model"
                  defaultValue={vehicle?.model}
                  placeholder="Land Cruiser 300 VX.R"
                  required
                />
              </Field>
              <Field label="Model year" htmlFor="year" error={error("year")}>
                <Input
                  id="year"
                  name="year"
                  type="number"
                  min={1980}
                  max={new Date().getFullYear() + 1}
                  defaultValue={vehicle?.year ?? new Date().getFullYear()}
                  required
                />
              </Field>
              <SelectField
                name="condition"
                label="Condition"
                options={CONDITIONS}
                defaultValue={vehicle?.condition ?? "Used"}
                error={error("condition")}
              />
              <SelectField
                name="bodyType"
                label="Body style"
                options={BODY_TYPES}
                defaultValue={vehicle?.bodyType ?? "SUV"}
                error={error("bodyType")}
              />
              <Field
                label="Stock reference"
                htmlFor="stockReference"
                error={error("stockReference")}
              >
                <Input
                  id="stockReference"
                  name="stockReference"
                  defaultValue={vehicle?.stockReference}
                  placeholder="MRD-1050"
                  required
                />
              </Field>
            </div>
          </Section>

          <Section
            title="Price & usage"
            description="Prices are stored in TZS and displayed without decimals."
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Price" htmlFor="price" error={error("price")}>
                <Input
                  id="price"
                  name="price"
                  type="number"
                  min={1}
                  step={1}
                  defaultValue={vehicle?.price}
                  placeholder="89500000"
                  required
                />
              </Field>
              <Field label="Currency" htmlFor="currency" error={error("currency")}>
                <Input
                  id="currency"
                  name="currency"
                  defaultValue={vehicle?.currency ?? currency}
                  required
                />
              </Field>
              <Field
                label="Mileage (km)"
                htmlFor="mileage"
                error={error("mileage")}
              >
                <Input
                  id="mileage"
                  name="mileage"
                  type="number"
                  min={0}
                  defaultValue={vehicle?.mileage ?? 0}
                  required
                />
              </Field>
              <Field
                label="Registration year"
                htmlFor="registrationYear"
                error={error("registrationYear")}
                hint="Leave blank if unregistered."
              >
                <Input
                  id="registrationYear"
                  name="registrationYear"
                  type="number"
                  min={1950}
                  max={2100}
                  defaultValue={vehicle?.registrationYear ?? ""}
                />
              </Field>
            </div>
          </Section>

          <Section
            title="Mechanical & specification"
            description="Shown in the specification panel on the vehicle page."
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <SelectField
                name="transmission"
                label="Transmission"
                options={TRANSMISSIONS}
                defaultValue={vehicle?.transmission ?? "Automatic"}
                error={error("transmission")}
              />
              <SelectField
                name="fuelType"
                label="Fuel type"
                options={FUEL_TYPES}
                defaultValue={vehicle?.fuelType ?? "Petrol"}
                error={error("fuelType")}
              />
              <Field
                label="Engine"
                htmlFor="engineCapacity"
                error={error("engineCapacity")}
              >
                <Input
                  id="engineCapacity"
                  name="engineCapacity"
                  defaultValue={vehicle?.engineCapacity}
                  placeholder="3.5L V6 twin-turbo"
                  required
                />
              </Field>
              <SelectField
                name="driveType"
                label="Drive type"
                options={DRIVE_TYPES}
                defaultValue={vehicle?.driveType ?? "AWD"}
                error={error("driveType")}
              />
              <Field
                label="Seating capacity"
                htmlFor="seatingCapacity"
                error={error("seatingCapacity")}
              >
                <Input
                  id="seatingCapacity"
                  name="seatingCapacity"
                  type="number"
                  min={1}
                  max={60}
                  defaultValue={vehicle?.seatingCapacity ?? 5}
                  required
                />
              </Field>
              <Field
                label="Exterior colour"
                htmlFor="exteriorColour"
                error={error("exteriorColour")}
              >
                <Input
                  id="exteriorColour"
                  name="exteriorColour"
                  defaultValue={vehicle?.exteriorColour}
                  placeholder="Obsidian Black"
                  required
                />
              </Field>
              <Field
                label="Interior"
                htmlFor="interiorColour"
                error={error("interiorColour")}
              >
                <Input
                  id="interiorColour"
                  name="interiorColour"
                  defaultValue={vehicle?.interiorColour}
                  placeholder="Saddle Tan leather"
                  required
                />
              </Field>
            </div>
          </Section>

          <Section
            title="The story"
            description="The summary appears on cards and search results. The description appears on the vehicle page."
          >
            <div className="space-y-4">
              <Field
                label="Short summary"
                htmlFor="shortDescription"
                error={error("shortDescription")}
                hint="One or two sentences, up to 220 characters."
              >
                <Textarea
                  id="shortDescription"
                  name="shortDescription"
                  rows={2}
                  defaultValue={vehicle?.shortDescription}
                  placeholder="A fully specified flagship SUV with seven seats and a complete service record."
                  required
                />
              </Field>
              <Field
                label="Full description"
                htmlFor="description"
                error={error("description")}
                hint="Separate paragraphs with a blank line."
              >
                <Textarea
                  id="description"
                  name="description"
                  rows={7}
                  defaultValue={vehicle?.description}
                  required
                />
              </Field>
              <Field
                label="Inspection & history"
                htmlFor="vehicleHistory"
                error={error("vehicleHistory")}
              >
                <Textarea
                  id="vehicleHistory"
                  name="vehicleHistory"
                  rows={3}
                  defaultValue={vehicle?.vehicleHistory}
                  placeholder="One owner, dealer serviced, no accident history."
                />
              </Field>
              <Field
                label="Included with the car"
                htmlFor="additionalNotes"
                error={error("additionalNotes")}
              >
                <Textarea
                  id="additionalNotes"
                  name="additionalNotes"
                  rows={2}
                  defaultValue={vehicle?.additionalNotes}
                  placeholder="Fresh service, 12 months roadside assistance, six-month warranty."
                />
              </Field>
            </div>
          </Section>

          <Section
            title="Photography"
            description="The first image is the cover. Use the arrows to reorder, and give every image descriptive alt text."
          >
            <div className="rounded-xl border border-dashed border-line bg-sand/25 p-5 text-center">
              <UploadCloud className="mx-auto size-6 text-ink-muted" />
              <p className="mt-2 text-sm font-medium text-ink">
                Add vehicle photographs
              </p>
              <p className="mt-1 text-[0.68rem] text-ink-muted">
                JPG, PNG, WebP or AVIF · up to 8 MB each · 12 images maximum
              </p>
              <input
                ref={fileRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif"
                multiple
                className="sr-only"
                onChange={(event) => void handleUpload(event.target.files)}
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="mt-4"
                disabled={uploading || images.length >= 12}
                onClick={() => fileRef.current?.click()}
              >
                {uploading ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    Uploading
                  </>
                ) : (
                  <>
                    <ImagePlus className="size-4" />
                    Choose images
                  </>
                )}
              </Button>
              {uploadMessage && (
                <p className="mt-2 text-[0.68rem] text-red-700">
                  {uploadMessage}
                </p>
              )}
              {error("images") && (
                <p className="mt-2 text-[0.68rem] text-red-700">
                  {error("images")}
                </p>
              )}
            </div>

            {images.length > 0 ? (
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {images.map((image, index) => (
                  <div
                    key={`${image.storagePath}-${index}`}
                    className="overflow-hidden rounded-xl border border-line bg-paper"
                  >
                    <div className="relative aspect-[4/3] bg-sand">
                      {isInlineImage(image.url) ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={image.url}
                          alt={image.altText}
                          className="absolute inset-0 h-full w-full object-cover"
                        />
                      ) : (
                        <Image
                          src={image.url}
                          alt={image.altText}
                          fill
                          sizes="(max-width: 640px) 100vw, 320px"
                          className="object-cover"
                        />
                      )}
                      {index === 0 && (
                        <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-ink/85 px-2 py-1 text-[0.55rem] font-semibold uppercase tracking-[0.1em] text-paper">
                          <Star className="size-2.5 fill-current" />
                          Cover
                        </span>
                      )}
                    </div>
                    <div className="space-y-2 p-2.5">
                      <Input
                        value={image.altText}
                        onChange={(event) =>
                          setImages((current) =>
                            current.map((item, itemIndex) =>
                              itemIndex === index
                                ? { ...item, altText: event.target.value }
                                : item,
                            ),
                          )
                        }
                        placeholder="Describe the photograph"
                        aria-label={`Alt text for image ${index + 1}`}
                        className="h-9 text-xs"
                      />
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => moveImage(index, -1)}
                            disabled={index === 0}
                            aria-label={`Move image ${index + 1} earlier`}
                            className="flex size-7 items-center justify-center rounded-md border border-line text-ink-muted hover:text-ink disabled:opacity-30"
                          >
                            <ArrowUp className="size-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => moveImage(index, 1)}
                            disabled={index === images.length - 1}
                            aria-label={`Move image ${index + 1} later`}
                            className="flex size-7 items-center justify-center rounded-md border border-line text-ink-muted hover:text-ink disabled:opacity-30"
                          >
                            <ArrowDown className="size-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setCover(index)}
                            disabled={index === 0}
                            className="ml-1 rounded-md border border-line px-2 py-1 text-[0.58rem] font-semibold uppercase tracking-[0.08em] text-ink disabled:opacity-30"
                          >
                            Set cover
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            setImages((current) =>
                              current
                                .filter((_, itemIndex) => itemIndex !== index)
                                .map((item, position) => ({
                                  ...item,
                                  isPrimary: position === 0,
                                })),
                            )
                          }
                          aria-label={`Remove image ${index + 1}`}
                          className="flex size-7 items-center justify-center rounded-md text-ink-muted hover:bg-red-50 hover:text-red-700"
                        >
                          <Trash2 className="size-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-4 flex items-center gap-2 rounded-lg bg-amber-50 px-3 py-2 text-[0.7rem] text-amber-800">
                <AlertCircle className="size-3.5" />
                At least one photograph is required before saving.
              </p>
            )}
          </Section>

          <Section
            title="Features & equipment"
            description={`${features.length} selected. Tick the equipment this vehicle actually has.`}
          >
            <div className="grid gap-5 sm:grid-cols-2">
              {(Object.keys(FEATURE_CATALOG) as FeatureCategory[]).map(
                (category) => (
                  <div key={category}>
                    <p className="mb-2 text-[0.62rem] font-semibold uppercase tracking-[0.14em] text-ember">
                      {category}
                    </p>
                    <div className="grid gap-1">
                      {FEATURE_CATALOG[category].map((name) => {
                        const checked = features.some(
                          (feature) => feature.name === name,
                        );
                        return (
                          <label
                            key={name}
                            className="flex cursor-pointer items-start gap-2 rounded-md px-1 py-1 text-[0.78rem] leading-snug text-ink-soft hover:bg-sand/40"
                          >
                            <span
                              className={cn(
                                "mt-0.5 flex size-4 shrink-0 items-center justify-center rounded border",
                                checked
                                  ? "border-ink bg-ink text-paper"
                                  : "border-ink/25 bg-paper",
                              )}
                            >
                              {checked && <Check className="size-3" />}
                            </span>
                            <input
                              type="checkbox"
                              className="sr-only"
                              checked={checked}
                              onChange={() => toggleFeature(name, category)}
                            />
                            {name}
                          </label>
                        );
                      })}
                    </div>
                  </div>
                ),
              )}
            </div>

            <div className="mt-5 border-t border-line pt-4">
              <p className="mb-2 text-[0.62rem] font-semibold uppercase tracking-[0.14em] text-ink-muted">
                Custom feature
              </p>
              <div className="flex flex-col gap-2 sm:flex-row">
                <Input
                  value={customFeature}
                  onChange={(event) => setCustomFeature(event.target.value)}
                  placeholder="e.g. Factory rear entertainment"
                  className="h-10 flex-1 text-sm"
                />
                <select
                  value={customCategory}
                  onChange={(event) =>
                    setCustomCategory(event.target.value as FeatureCategory)
                  }
                  aria-label="Custom feature category"
                  className="h-10 rounded-lg border border-line bg-paper px-3 text-sm"
                >
                  {(Object.keys(FEATURE_CATALOG) as FeatureCategory[]).map(
                    (category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ),
                  )}
                </select>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={addCustomFeature}
                >
                  <Plus className="size-4" />
                  Add
                </Button>
              </div>
            </div>

            {features.some(
              (feature) =>
                !Object.values(FEATURE_CATALOG)
                  .flat()
                  .includes(feature.name),
            ) && (
              <div className="mt-4 flex flex-wrap gap-1.5">
                {features
                  .filter(
                    (feature) =>
                      !Object.values(FEATURE_CATALOG)
                        .flat()
                        .includes(feature.name),
                  )
                  .map((feature) => (
                    <span
                      key={feature.name}
                      className="inline-flex items-center gap-1 rounded-full bg-sand px-2.5 py-1 text-[0.65rem] text-ink"
                    >
                      {feature.name}
                      <button
                        type="button"
                        aria-label={`Remove ${feature.name}`}
                        onClick={() =>
                          setFeatures((current) =>
                            current.filter((item) => item.name !== feature.name),
                          )
                        }
                      >
                        <X className="size-3" />
                      </button>
                    </span>
                  ))}
              </div>
            )}
          </Section>
        </div>

        <aside className="space-y-4 xl:sticky xl:top-6">
          <Section title="Publishing" className="p-5">
            <div className="space-y-4">
              <Field label="Status" htmlFor="status" error={error("status")}>
                <select
                  id="status"
                  name="status"
                  defaultValue={vehicle?.status ?? "draft"}
                  className="h-11 w-full rounded-lg border border-line bg-paper px-3 text-sm focus:border-ink focus:outline-none"
                >
                  <option value="draft">Draft — hidden from site</option>
                  <option value="published">Published — live</option>
                </select>
              </Field>
              <Field
                label="Availability"
                htmlFor="availability"
                error={error("availability")}
              >
                <select
                  id="availability"
                  name="availability"
                  defaultValue={vehicle?.availability ?? "available"}
                  className="h-11 w-full rounded-lg border border-line bg-paper px-3 text-sm focus:border-ink focus:outline-none"
                >
                  <option value="available">Available</option>
                  <option value="reserved">Reserved</option>
                  <option value="sold">Sold</option>
                </select>
              </Field>
              <label className="flex items-center justify-between gap-3 rounded-lg bg-sand/40 px-3 py-2.5">
                <span>
                  <span className="block text-xs font-medium text-ink">
                    Feature on homepage
                  </span>
                  <span className="block text-[0.62rem] text-ink-muted">
                    Shows in the editorial selection
                  </span>
                </span>
                <input
                  type="checkbox"
                  name="isFeatured"
                  defaultChecked={vehicle?.isFeatured}
                  className="peer sr-only"
                />
                <Switch
                  defaultChecked={vehicle?.isFeatured}
                  aria-label="Feature on homepage"
                  onCheckedChange={(checked) => {
                    const input = formRef.current?.querySelector<HTMLInputElement>(
                      'input[name="isFeatured"]',
                    );
                    if (input) input.checked = checked;
                  }}
                />
              </label>
            </div>
          </Section>

          <div className="admin-panel p-5">
            <Button
              type="submit"
              size="lg"
              className="w-full"
              disabled={pending || uploading}
            >
              {pending ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  Saving
                </>
              ) : (
                <>
                  <Save className="size-4" />
                  {vehicle ? "Save changes" : "Create vehicle"}
                </>
              )}
            </Button>
            <p className="mt-2.5 text-center text-[0.65rem] leading-relaxed text-ink-muted">
              Drafts stay hidden from the public site until published. Changes
              appear immediately after saving.
            </p>
          </div>

          <div className="rounded-xl border border-line bg-paper p-4">
            <p className="text-[0.6rem] font-semibold uppercase tracking-[0.14em] text-ink-muted">
              Listing summary
            </p>
            <ul className="mt-2 space-y-1 text-[0.7rem] text-ink-soft">
              <li className="flex justify-between">
                <span>Photographs</span>
                <span className="font-medium text-ink">{images.length} / 12</span>
              </li>
              <li className="flex justify-between">
                <span>Features</span>
                <span className="font-medium text-ink">{features.length}</span>
              </li>
              <li className="flex justify-between">
                <span>Reference</span>
                <span className="font-medium text-ink">
                  {vehicle?.stockReference ?? "New"}
                </span>
              </li>
            </ul>
          </div>
        </aside>
      </div>
    </form>
  );
}
