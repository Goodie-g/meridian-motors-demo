import Link from "next/link";

import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";

export default function RootNotFound() {
  return (
    <div className="flex min-h-screen flex-col bg-ivory">
      <div className="container-x flex h-20 items-center">
        <Logo />
      </div>
      <div className="container-x flex flex-1 flex-col items-center justify-center py-16 text-center">
        <p className="eyebrow">404</p>
        <h1 className="display mt-3 text-[clamp(2.4rem,6vw,4.5rem)]">
          Page not found.
        </h1>
        <p className="mt-4 max-w-md text-sm leading-relaxed text-ink-soft">
          We could not find that page. Try the collection, or head back to the
          showroom.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Button asChild>
            <Link href="/inventory">Browse inventory</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/">Return home</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
