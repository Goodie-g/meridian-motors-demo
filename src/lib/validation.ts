import { z } from "zod";

import {
  BODY_TYPES,
  CONDITIONS,
  DRIVE_TYPES,
  FUEL_TYPES,
  TRANSMISSIONS,
} from "@/lib/constants";

const phonePattern = /^\+?[0-9][0-9\s()-]{6,19}$/;

export const enquirySchema = z.object({
  customerName: z
    .string()
    .trim()
    .min(2, "Please tell us your name.")
    .max(80, "That name is a little too long."),
  phone: z
    .string()
    .trim()
    .regex(phonePattern, "Enter a phone number we can reach you on."),
  email: z
    .union([z.literal(""), z.string().trim().email("Enter a valid email address.")])
    .optional()
    .transform((value) => value || undefined),
  vehicleId: z
    .string()
    .trim()
    .max(80)
    .optional()
    .transform((value) => value || undefined),
  message: z
    .string()
    .trim()
    .min(5, "A short message helps us prepare.")
    .max(1200, "Please keep your message under 1,200 characters."),
  website: z.string().max(0).optional(),
});

export type EnquiryValues = z.infer<typeof enquirySchema>;

export const loginSchema = z.object({
  email: z.string().trim().email("Enter your email address."),
  password: z.string().min(1, "Enter your password."),
});

export const passwordChangeSchema = z
  .object({
    currentPassword: z.string().min(1, "Enter your current password."),
    newPassword: z
      .string()
      .min(10, "Use at least 10 characters.")
      .max(128, "Keep it under 128 characters.")
      .regex(/[A-Z]/, "Include at least one capital letter.")
      .regex(/[a-z]/, "Include at least one lowercase letter.")
      .regex(/[0-9]/, "Include at least one number."),
    confirmPassword: z.string().min(1, "Confirm your new password."),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "The new passwords do not match.",
    path: ["confirmPassword"],
  });

const featureSchema = z.object({
  name: z.string().trim().min(1).max(80),
  category: z.enum([
    "Interior",
    "Exterior",
    "Safety",
    "Technology",
    "Comfort",
    "Off-road",
  ]),
});

const imageSchema = z.object({
  url: z.string().trim().min(1).max(500),
  storagePath: z.string().trim().min(1).max(300),
  altText: z.string().trim().max(200).default(""),
  isPrimary: z.boolean().default(false),
});

export const vehicleSchema = z.object({
  make: z.string().trim().min(1, "Make is required.").max(60),
  model: z.string().trim().min(1, "Model is required.").max(80),
  year: z.coerce
    .number()
    .int()
    .min(1980, "Year looks too early.")
    .max(new Date().getFullYear() + 1, "Year looks too late."),
  price: z.coerce.number().int().min(1, "Enter a price."),
  currency: z.string().trim().min(1).max(8).default("TZS"),
  condition: z.enum(CONDITIONS),
  bodyType: z.enum(BODY_TYPES),
  stockReference: z.string().trim().min(1, "Stock reference is required.").max(40),
  mileage: z.coerce.number().int().min(0, "Mileage cannot be negative."),
  transmission: z.enum(TRANSMISSIONS),
  fuelType: z.enum(FUEL_TYPES),
  engineCapacity: z.string().trim().min(1, "Engine is required.").max(80),
  driveType: z.enum(DRIVE_TYPES),
  exteriorColour: z.string().trim().min(1, "Colour is required.").max(60),
  interiorColour: z.string().trim().min(1, "Interior is required.").max(60),
  seatingCapacity: z.coerce.number().int().min(1).max(60),
  registrationYear: z
    .union([z.coerce.number().int().min(1950).max(2100), z.literal("")])
    .optional()
    .transform((value) => (value === "" || value === undefined ? null : value)),
  shortDescription: z
    .string()
    .trim()
    .min(20, "Write at least a sentence.")
    .max(220, "Keep the summary under 220 characters."),
  description: z.string().trim().min(40, "Add a fuller description.").max(8000),
  vehicleHistory: z.string().trim().max(3000).default(""),
  additionalNotes: z.string().trim().max(2000).default(""),
  features: z.array(featureSchema).max(80).default([]),
  images: z
    .array(imageSchema)
    .min(1, "Add at least one photograph.")
    .max(12, "Keep galleries to 12 photographs."),
  status: z.enum(["draft", "published"]),
  availability: z.enum(["available", "reserved", "sold"]),
  isFeatured: z.boolean().default(false),
  slug: z.string().trim().max(120).optional(),
});

export const saleSchema = z
  .object({
    vehicleId: z.string().trim().min(1, "Choose a vehicle."),
    customerName: z
      .string()
      .trim()
      .min(2, "Enter the customer's name.")
      .max(80, "That name is a little too long."),
    customerPhone: z
      .string()
      .trim()
      .regex(phonePattern, "Enter a phone number for the customer."),
    customerEmail: z
      .union([
        z.literal(""),
        z.string().trim().email("Enter a valid email address."),
      ])
      .optional()
      .transform((value) => value || undefined),
    salePrice: z.coerce
      .number()
      .int("Use a whole amount.")
      .min(1, "Enter the agreed sale price."),
    amountPaid: z.coerce
      .number()
      .int("Use a whole amount.")
      .min(0, "Amount paid cannot be negative."),
    paymentMethod: z.enum([
      "cash",
      "bank-transfer",
      "mobile-money",
      "financing",
    ]),
    soldAt: z
      .string()
      .trim()
      .min(1, "Choose the sale date.")
      .refine(
        (value) => !Number.isNaN(Date.parse(value)),
        "Choose a valid sale date.",
      ),
    notes: z.string().trim().max(1000).default(""),
  })
  .refine((data) => data.amountPaid <= data.salePrice, {
    message: "Amount paid cannot exceed the sale price.",
    path: ["amountPaid"],
  });

export const settingsSchema = z.object({
  dealershipName: z.string().trim().min(1).max(80),
  tagline: z.string().trim().max(120),
  description: z.string().trim().max(1200),
  phone: z.string().trim().min(6).max(30),
  phoneAlt: z.string().trim().max(30).optional().default(""),
  whatsapp: z.string().trim().min(6).max(30),
  email: z.string().trim().email(),
  address: z.string().trim().min(4).max(160),
  city: z.string().trim().min(2).max(80),
  country: z.string().trim().min(2).max(80),
  currency: z.string().trim().min(2).max(8),
  seoTitle: z.string().trim().min(10).max(80),
  seoDescription: z.string().trim().min(20).max(180),
  mapEmbedUrl: z.string().trim().max(600).optional().default(""),
  foundedYear: z.coerce.number().int().min(1900).max(new Date().getFullYear()),
});

export const uploadSchema = z.object({
  fileName: z.string().trim().min(1).max(180),
  altText: z.string().trim().max(200).optional(),
});
