import Link from "next/link";
import { ArrowLeft, CarFront } from "lucide-react";

import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <section className="container-x flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
      <span className="flex size-14 items-center justify-center rounded-full bg-sand">
        <CarFront className="size-6 text-ink-muted" />
      </span>
      <p className="eyebrow mt-6">404 · Off the map</p>
      <h1 className="display mt-3 text-[clamp(2.4rem,6vw,4.5rem)]">
        This one has
        <br />
        <span className="serif-accent text-ember">left the showroom.</span>
      </h1>
      <p className="mt-5 max-w-md text-sm leading-relaxed text-ink-soft">
        The page you were looking for is not here. The current collection is
        always a click away.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Button asChild>
          <Link href="/inventory">
            <ArrowLeft className="size-4" />
            Back to inventory
          </Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/">Return home</Link>
        </Button>
      </div>
    </section>
  );
}
