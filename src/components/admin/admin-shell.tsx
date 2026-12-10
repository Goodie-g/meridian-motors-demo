"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowUpRight,
  CarFront,
  ChartColumn,
  ExternalLink,
  Images,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
} from "lucide-react";

import { logoutAction } from "@/app/actions/auth";
import { Logo } from "@/components/logo";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { cn, getInitials } from "@/lib/utils";

const links = [
  { href: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/reports", label: "Reports", icon: ChartColumn },
  { href: "/admin/vehicles", label: "Vehicles", icon: CarFront },
  { href: "/admin/enquiries", label: "Enquiries", icon: Inbox },
  { href: "/admin/media", label: "Media", icon: Images },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

function NavContent({
  pathname,
  admin,
  newEnquiries,
  onNavigate,
  onLogout,
}: {
  pathname: string;
  admin: { name: string; email: string; role: string };
  newEnquiries: number;
  onNavigate?: () => void;
  onLogout?: () => void;
}) {
  return (
    <div className="flex h-full flex-col bg-ink text-paper">
      <div className="px-6 pb-6 pt-6">
        <Logo inverted />
      </div>

      <div className="mx-6 mb-5 flex items-center gap-2 rounded-lg border border-paper/10 bg-paper/5 px-3 py-2">
        <span className="size-1.5 rounded-full bg-emerald-400" />
        <span className="text-[0.62rem] font-medium uppercase tracking-[0.12em] text-paper/55">
          Showroom online
        </span>
      </div>

      <nav aria-label="Admin" className="flex-1 space-y-0.5 px-3">
        {links.map((link) => {
          const Icon = link.icon;
          const active =
            pathname === link.href ||
            (link.href !== "/admin/dashboard" &&
              pathname.startsWith(link.href));
          return (
            <Link
              key={link.href}
              href={link.href}
              onClick={onNavigate}
              className={cn(
                "group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors",
                active
                  ? "bg-paper/10 text-paper"
                  : "text-paper/55 hover:bg-paper/5 hover:text-paper",
              )}
            >
              <Icon
                className={cn(
                  "size-4",
                  active ? "text-ember" : "text-paper/40 group-hover:text-paper/70",
                )}
              />
              <span className="flex-1">{link.label}</span>
              {link.label === "Enquiries" && newEnquiries > 0 && (
                <span className="flex min-w-5 items-center justify-center rounded-full bg-ember px-1.5 py-0.5 text-[0.6rem] font-semibold text-paper">
                  {newEnquiries}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      <div className="px-3 pb-3">
        <Link
          href="/"
          target="_blank"
          className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-xs text-paper/45 transition-colors hover:bg-paper/5 hover:text-paper"
        >
          <ExternalLink className="size-3.5" />
          View public website
          <ArrowUpRight className="ml-auto size-3" />
        </Link>
      </div>

      <div className="border-t border-paper/10 p-4">
        <div className="flex items-center gap-3 rounded-lg px-2 py-1.5">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-ember text-[0.7rem] font-semibold text-paper">
            {getInitials(admin.name)}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-medium text-paper">
              {admin.name}
            </p>
            <p className="truncate text-[0.62rem] text-paper/40">
              {admin.role === "admin" ? "Administrator" : admin.role}
            </p>
          </div>
          {onLogout ? (
            <button
              type="button"
              onClick={onLogout}
              aria-label="Sign out"
              className="flex size-8 items-center justify-center rounded-md text-paper/45 transition-colors hover:bg-paper/10 hover:text-paper"
            >
              <LogOut className="size-4" />
            </button>
          ) : (
            <form action={logoutAction}>
              <button
                type="submit"
                aria-label="Sign out"
                className="flex size-8 items-center justify-center rounded-md text-paper/45 transition-colors hover:bg-paper/10 hover:text-paper"
              >
                <LogOut className="size-4" />
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

export function AdminShell({
  admin,
  newEnquiries,
  children,
  onLogout,
}: {
  admin: { name: string; email: string; role: string };
  newEnquiries: number;
  children: React.ReactNode;
  onLogout?: () => void;
}) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen bg-ivory">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-60 lg:block xl:w-64">
        <NavContent
          pathname={pathname}
          admin={admin}
          newEnquiries={newEnquiries}
          onLogout={onLogout}
        />
      </aside>

      <div className="lg:pl-60 xl:pl-64">
        <div className="sticky top-0 z-30 flex h-14 items-center justify-between gap-4 border-b border-line bg-ivory/90 px-4 backdrop-blur-md md:px-8 lg:hidden">
          <div className="flex items-center gap-3">
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger asChild>
                <button
                  type="button"
                  aria-label={
                    mobileOpen
                      ? "Close admin navigation"
                      : "Open admin navigation"
                  }
                  className="flex size-9 items-center justify-center rounded-lg border border-line text-ink"
                >
                  <Menu className="size-4" />
                </button>
              </SheetTrigger>
              <SheetContent side="left" className="w-64 border-0 bg-ink p-0">
                <SheetTitle className="sr-only">Admin navigation</SheetTitle>
                <SheetDescription className="sr-only">
                  Manage the Meridian Motors showroom
                </SheetDescription>
                <NavContent
                  pathname={pathname}
                  admin={admin}
                  newEnquiries={newEnquiries}
                  onNavigate={() => setMobileOpen(false)}
                  onLogout={onLogout}
                />
              </SheetContent>
            </Sheet>
            <span className="text-xs font-semibold uppercase tracking-[0.14em] text-ink">
              Dealer area
            </span>
          </div>
          <Link
            href="/"
            target="_blank"
            className="text-[0.62rem] font-medium uppercase tracking-[0.1em] text-ink-muted hover:text-ink"
          >
            View site
          </Link>
        </div>

        <main className="mx-auto w-full max-w-[92rem] px-4 py-7 md:px-8 md:py-9">
          {children}
        </main>
      </div>
    </div>
  );
}
