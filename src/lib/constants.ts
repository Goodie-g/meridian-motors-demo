import type {
  BodyType,
  Condition,
  DriveType,
  FeatureCategory,
  FuelType,
  Transmission,
} from "@/lib/types";

export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ?? "http://localhost:3000";

export const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Inventory", href: "/inventory" },
  { label: "About us", href: "/about" },
  { label: "Services", href: "/services" },
  { label: "Contact", href: "/contact" },
];

export const BODY_TYPES: BodyType[] = [
  "SUV",
  "Sedan",
  "Hatchback",
  "Pickup",
  "Van",
  "Coupe",
];

export const CONDITIONS: Condition[] = [
  "Certified Pre-Owned",
  "Used",
  "New",
];

export const TRANSMISSIONS: Transmission[] = ["Automatic", "Manual", "CVT"];

export const FUEL_TYPES: FuelType[] = [
  "Petrol",
  "Diesel",
  "Hybrid",
  "Electric",
];

export const DRIVE_TYPES: DriveType[] = ["AWD", "4WD", "FWD", "RWD"];

export const SORT_OPTIONS = [
  { value: "newest", label: "Newest arrivals" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "year-desc", label: "Newest model year" },
] as const;

export const FEATURE_CATALOG: Record<FeatureCategory, string[]> = {
  Interior: [
    "Leather upholstery",
    "Heated front seats",
    "Ventilated front seats",
    "Power-adjustable front seats",
    "Memory driver seat",
    "Third-row seating",
    "Ambient interior lighting",
    "Panoramic sunroof",
    "Woodgrain trim",
    "Carbon-fibre trim",
    "Leather-wrapped steering wheel",
    "Split-folding rear seats",
  ],
  Exterior: [
    "Alloy wheels",
    "GR Sport alloy wheels",
    "LED headlights",
    "LED daytime running lights",
    "Power tailgate",
    "Roof rails",
    "Side steps",
    "Towing package",
    "Privacy glass",
    "Rain-sensing wipers",
    "Panoramic glass roof",
    "Front and rear parking sensors",
    "360-degree camera",
  ],
  Safety: [
    "Adaptive cruise control",
    "Autonomous emergency braking",
    "Lane departure warning",
    "Lane keeping assist",
    "Blind-spot monitoring",
    "Rear cross-traffic alert",
    "Traction control",
    "Electronic stability control",
    "Hill-start assist",
    "Downhill assist control",
    "ISOFIX child seat anchors",
    "Tyre pressure monitoring",
    "Seven airbags",
    "Anti-lock braking system",
  ],
  Technology: [
    "Apple CarPlay",
    "Android Auto",
    "Wireless Apple CarPlay",
    "Bluetooth connectivity",
    "Wireless phone charging",
    "Push-button start",
    "JBL premium sound",
    "Head-up display",
    "Digital instrument cluster",
    "Premium sound system",
    "Navigation system",
    "Keyless entry and start",
    "Remote engine start",
    "Connected services",
    "Wi-Fi hotspot",
  ],
  Comfort: [
    "Dual-zone climate control",
    "Tri-zone climate control",
    "Rear air-conditioning vents",
    "Cruise control",
    "Electric parking brake",
    "Auto-dimming rear-view mirror",
    "Power windows",
    "Power-folding mirrors",
    "Heated steering wheel",
    "Rear sunshades",
    "Air suspension",
    "Drive mode selector",
    "Paddle shifters",
    "Cargo-area power outlet",
  ],
  "Off-road": [
    "Front & rear differential locks",
    "Rear differential lock",
    "Multi-Terrain Select",
    "Crawl Control",
    "Terrain response system",
    "X-Mode off-road system",
  ],
};

export const FEATURE_CATEGORIES = Object.keys(
  FEATURE_CATALOG,
) as FeatureCategory[];

export const CATEGORY_TILES = [
  {
    label: "SUVs",
    href: "/inventory?category=suv",
    image: "/vehicles/2023-toyota-land-cruiser-300-vxr-1.webp",
    caption: "Command every road",
  },
  {
    label: "Sedans",
    href: "/inventory?category=sedan",
    image: "/vehicles/2023-mercedes-benz-c-200-amg-line-1.webp",
    caption: "Composed. Refined.",
  },
  {
    label: "Hatchbacks",
    href: "/inventory?category=hatchback",
    image: "/vehicles/2022-volkswagen-golf-gti-1.webp",
    caption: "Small car, big character",
  },
  {
    label: "Pickup Trucks",
    href: "/inventory?category=pickup",
    image: "/vehicles/2022-isuzu-d-max-30-v-cross-1.webp",
    caption: "Built to work. Made to live.",
  },
  {
    label: "Luxury Vehicles",
    href: "/inventory?category=luxury",
    image: "/vehicles/2021-range-rover-sport-hse-1.webp",
    caption: "The exceptional, everyday",
  },
  {
    label: "Commercial",
    href: "/inventory?category=commercial",
    image: "/vehicles/2021-toyota-proace-verso-gl-1.webp",
    caption: "Business, moved forward",
  },
];

export const TRUST_POINTS = [
  {
    number: "01",
    title: "Every car, independently checked",
    description:
      "A 120-point mechanical and cosmetic inspection precedes every listing. You see the report before you commit.",
    icon: "shield" as const,
  },
  {
    number: "02",
    title: "A price you can read at a glance",
    description:
      "No negotiator games, no hidden preparation fees. The price you see is the price we agree, with the history attached.",
    icon: "tag" as const,
  },
  {
    number: "03",
    title: "Sourcing, handled personally",
    description:
      "Looking for something specific? Our acquisition team sources from trusted networks across East Africa, Japan and Europe.",
    icon: "search" as const,
  },
  {
    number: "04",
    title: "Support that outlasts the sale",
    description:
      "Servicing introductions, ownership guidance and a direct line to our team for as long as you drive the car.",
    icon: "wrench" as const,
  },
];

export const TESTIMONIALS = [
  {
    quote:
      "The team understood exactly how I use a vehicle — school runs, upcountry trips, the occasional client meeting. They found the right car in a week and never once pushed me toward something I didn't need.",
    name: "Amina Mwinyi",
    role: "Business owner · Masaki",
    vehicle: "Toyota Land Cruiser 300",
  },
  {
    quote:
      "I had been looking at imported SUVs for months. Meridian was the first place that gave me the full inspection history without me having to ask. That transparency made the decision easy.",
    name: "Daniel Mushi",
    role: "Consultant · Mikocheni",
    vehicle: "Mercedes-Benz GLE 450",
  },
  {
    quote:
      "From the first WhatsApp message to the handover, everything felt considered. The car was prepared beautifully and the follow-up after delivery was genuine.",
    name: "Neema Kessy",
    role: "Architect · Oyster Bay",
    vehicle: "Range Rover Sport HSE",
  },
];

export const DEMO_ADMIN = {
  email: process.env.DEMO_ADMIN_EMAIL ?? "admin@meridianmotors.co.tz",
  password: process.env.DEMO_ADMIN_PASSWORD ?? "Meridian2026!",
  name: "Amani Mrema",
  role: "Dealer Principal",
};
