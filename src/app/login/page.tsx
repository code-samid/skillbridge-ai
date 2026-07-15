"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { loginSchema, type LoginInput } from "@/lib/validations/auth";
import { useLogin } from "@/hooks/useAuth";
import { getErrorMessage } from "@/lib/get-error-message";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

const inputClass =
  "w-full rounded-lg border border-input bg-card px-3.5 py-2.5 text-sm text-text-primary outline-none focus:border-brand";
const labelClass = "mb-1.5 block text-sm font-medium text-text-primary";
const errorClass = "mt-1 text-xs text-danger";

export default function LoginPage() {
  return (
    <Suspense fallback={<main className="mx-auto max-w-md px-6 py-12 text-text-muted">Loading…</main>}>
      <LoginForm />
    </Suspense>
  );
}

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const login = useLogin();
  const [demoLoading, setDemoLoading] = useState<"business" | "professional" | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({ resolver: zodResolver(loginSchema) });

  async function goToRedirect() {
    const redirectTo = searchParams.get("redirectTo") || "/dashboard";
    router.push(redirectTo);
    router.refresh();
  }

  async function onSubmit(input: LoginInput) {
    try {
      await login.mutateAsync(input);
      toast.success("Welcome back!");
      await goToRedirect();
    } catch (error) {
      toast.error(getErrorMessage(error, "Invalid email or password"));
    }
  }

  async function handleDemoLogin(kind: "business" | "professional") {
    setDemoLoading(kind);
    try {
      const email =
        kind === "business"
          ? "demo.business@skillbridge.ai"
          : "demo.pro@skillbridge.ai";
      await login.mutateAsync({ email, password: "DemoPass123!" });
      toast.success(`Logged in as demo ${kind}`);
      await goToRedirect();
    } catch {
      toast.error("Demo accounts aren't seeded yet — run `npm run seed`.");
    } finally {
      setDemoLoading(null);
    }
  }

  return (
    <main className="mx-auto flex min-h-[70vh] max-w-md flex-col justify-center px-6 py-12">
      <h1 className="font-display text-3xl font-semibold text-text-primary">Welcome back</h1>
      <p className="mt-2 text-text-secondary">Log in to your SkillBridge AI account.</p>

      <Card className="mt-8 p-6">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className={labelClass}>Email</label>
            <input type="email" className={inputClass} {...register("email")} />
            {errors.email && <p className={errorClass}>{errors.email.message}</p>}
          </div>
          <div>
            <label className={labelClass}>Password</label>
            <input type="password" className={inputClass} {...register("password")} />
            {errors.password && <p className={errorClass}>{errors.password.message}</p>}
          </div>
          <Button type="submit" variant="primary" disabled={isSubmitting} className="w-full">
            {isSubmitting ? "Logging in…" : "Log in"}
          </Button>
        </form>

        <div className="my-5 flex items-center gap-3">
          <div className="h-px flex-1 bg-border" />
          <span className="text-xs text-text-muted">or try a demo account</span>
          <div className="h-px flex-1 bg-border" />
        </div>

        <div className="grid grid-cols-2 gap-2">
          <Button
            variant="outline"
            onClick={() => handleDemoLogin("business")}
            disabled={demoLoading !== null}
          >
            {demoLoading === "business" ? "…" : "Demo Business"}
          </Button>
          <Button
            variant="outline"
            onClick={() => handleDemoLogin("professional")}
            disabled={demoLoading !== null}
          >
            {demoLoading === "professional" ? "…" : "Demo Professional"}
          </Button>
        </div>
      </Card>

      <p className="mt-6 text-center text-sm text-text-secondary">
        Don&apos;t have an account?{" "}
        <Link href="/register" className="font-medium text-brand hover:underline">
          Sign up
        </Link>
      </p>
    </main>
  );
}
