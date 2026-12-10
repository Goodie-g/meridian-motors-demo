"use client";

import {
  useActionState,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Loader2, Lock, Mail, Wand2 } from "lucide-react";

import { loginAction, type LoginState } from "@/app/actions/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  authenticateDemoAccount,
  readSandboxSession,
} from "@/lib/sandbox/auth";

const initialState: LoginState = { status: "idle", message: "" };

export function LoginForm({
  demoEmail,
  demoPassword,
  mode = "server",
}: {
  demoEmail?: string;
  demoPassword?: string;
  mode?: "server" | "sandbox";
}) {
  const router = useRouter();

  /**
   * The hosted preview has no server-side admin session. This action checks the
   * public demo credentials in the browser and then unlocks the device-local
   * sandbox. It never contacts Supabase and cannot change shared data.
   */
  const sandboxSignIn = useCallback(
    async (
      _previous: LoginState,
      formData: FormData,
    ): Promise<LoginState> => {
      const email = String(formData.get("email") ?? "");
      const password = String(formData.get("password") ?? "");
      const result = authenticateDemoAccount(email, password);

      if (!result.ok) {
        return { status: "error", message: result.message, email };
      }

      router.push("/admin/dashboard");
      return { status: "idle", message: "" };
    },
    [router],
  );

  const [state, formAction, pending] = useActionState(
    mode === "sandbox" ? sandboxSignIn : loginAction,
    initialState,
  );
  const [showPassword, setShowPassword] = useState(false);
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);

  // The sandbox session lives in localStorage, so the server render cannot see
  // it. Send already-signed-in visitors straight to the dashboard.
  useEffect(() => {
    if (mode === "sandbox" && readSandboxSession()) {
      router.replace("/admin/dashboard");
    }
  }, [mode, router]);

  return (
    <form action={formAction} className="space-y-5" noValidate>
      <div>
        <Label htmlFor="email" className="mb-1.5 block">
          Email address
        </Label>
        <div className="relative">
          <Mail className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-muted" />
          <Input
            ref={emailRef}
            id="email"
            name="email"
            type="email"
            autoComplete="username"
            placeholder="you@meridianmotors.co.tz"
            defaultValue={state.email ?? demoEmail ?? ""}
            className="pl-10"
            required
          />
        </div>
      </div>

      <div>
        <div className="mb-1.5 flex items-center justify-between">
          <Label htmlFor="password">Password</Label>
        </div>
        <div className="relative">
          <Lock className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-muted" />
          <Input
            ref={passwordRef}
            id="password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            placeholder="Your password"
            className="pl-10 pr-11"
            required
          />
          <button
            type="button"
            onClick={() => setShowPassword((value) => !value)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            className="absolute right-2 top-1/2 flex size-8 -translate-y-1/2 items-center justify-center rounded-md text-ink-muted hover:bg-ink/5 hover:text-ink"
          >
            {showPassword ? (
              <EyeOff className="size-4" />
            ) : (
              <Eye className="size-4" />
            )}
          </button>
        </div>
      </div>

      {state.message && (
        <p
          role="alert"
          className="rounded-lg bg-red-50 px-3.5 py-2.5 text-xs leading-relaxed text-red-800"
        >
          {state.message}
        </p>
      )}

      <Button type="submit" size="lg" className="w-full" disabled={pending}>
        {pending ? (
          <>
            <Loader2 className="size-4 animate-spin" />
            Signing in
          </>
        ) : (
          "Sign in to the dealer area"
        )}
      </Button>

      {demoEmail && demoPassword && (
        <button
          type="button"
          onClick={() => {
            if (emailRef.current) emailRef.current.value = demoEmail;
            if (passwordRef.current) passwordRef.current.value = demoPassword;
          }}
          className="flex w-full items-center justify-center gap-2 rounded-lg border border-dashed border-line py-2.5 text-[0.68rem] font-medium uppercase tracking-[0.1em] text-ink-muted transition-colors hover:border-ink hover:text-ink"
        >
          <Wand2 className="size-3.5" />
          Fill demo credentials
        </button>
      )}
    </form>
  );
}
