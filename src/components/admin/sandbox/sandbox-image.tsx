"use client";

import Image from "next/image";

/**
 * Uploaded sandbox photos are data URLs, which the Next.js image optimiser
 * cannot serve. Everything else keeps the normal optimised <Image> path.
 */
export function SandboxImage({
  src,
  alt,
  sizes = "320px",
}: {
  src: string;
  alt: string;
  sizes?: string;
}) {
  if (src.startsWith("data:") || src.startsWith("blob:")) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src}
        alt={alt}
        className="absolute inset-0 h-full w-full object-cover"
      />
    );
  }

  return (
    <Image src={src} alt={alt} fill sizes={sizes} className="object-cover" />
  );
}
