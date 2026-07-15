"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Building2, UserRound } from "lucide-react";
import { registerSchema, type RegisterInput } from "@/lib/validations/auth";
import { useRegister } from "@/hooks/useAuth";
import { getErrorMessage } from "@/lib/get-error-message";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { UserRole } from "@/types";
import { cn } from "@/lib/utils";

const inputClass =
  "w-full rounded-lg border border-input bg-card px-3.5 py-2.5 text-sm text-text-primary outline-none focus:border-brand";
const labelClass = "mb-1.5 block text-sm font-medium text-text-primary";
const errorClass = "mt-1 text-xs text-danger";

export default function RegisterPage() {
  const router = useRouter();
  const registerUser = useRegister();

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: { role: UserRole.BUSINESS },
  });

  const role = watch("role");

  async function onSubmit(input: RegisterInput) {
    try {
      await registerUser.mutateAsync(input);
      toast.success("Account created!");
      router.push("/dashboard");
      router.refresh();
    } catch (error) {
      toast.error(getErrorMessage(error, "Couldn't create your account"));
    }
  }

  return (
    <main className="mx-auto flex min-h-[70vh] max-w-md flex-col justify-center px-6 py-12">
      <h1 className="font-display text-3xl font-semibold text-text-primary">
        Create your account
      </h1>
      <p className="mt-2 text-text-secondary">Start hiring or start earning, in a minute.</p>

      <Card className="mt-8 p-6">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className={labelClass}>I am a...</label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setValue("role", UserRole.BUSINESS)}
                className={cn(
                  "flex flex-col items-center gap-2 rounded-lg border p-4 text-sm font-medium transition-colors",
                  role === UserRole.BUSINESS
                    ? "border-brand bg-brand/5 text-brand"
                    : "border-border text-text-secondary hover:bg-hover-bg"
                )}
              >
                <Building2 size={20} />
                Business
              </button>
              <button
                type="button"
                onClick={() => setValue("role", UserRole.PROFESSIONAL)}
                className={cn(
                  "flex flex-col items-center gap-2 rounded-lg border p-4 text-sm font-medium transition-colors",
                  role === UserRole.PROFESSIONAL
                    ? "border-brand bg-brand/5 text-brand"
                    : "border-border text-text-secondary hover:bg-hover-bg"
                )}
              >
                <UserRound size={20} />
                Professional
              </button>
            </div>
          </div>

          <div>
            <label className={labelClass}>Full name</label>
            <input className={inputClass} {...register("name")} />
            {errors.name && <p className={errorClass}>{errors.name.message}</p>}
          </div>
          <div>
            <label className={labelClass}>Email</label>
            <input type="email" className={inputClass} {...register("email")} />
            {errors.email && <p className={errorClass}>{errors.email.message}</p>}
          </div>
          <div>
            <label className={labelClass}>Password</label>
            <input type="password" className={inputClass} {...register("password")} />
            {errors.password && <p className={errorClass}>{errors.password.message}</p>}
            <p className="mt-1 text-xs text-text-muted">
              At least 8 characters, with an uppercase letter and a number.
            </p>
          </div>
          <Button type="submit" variant="cta" disabled={isSubmitting} className="w-full">
            {isSubmitting ? "Creating account…" : "Create account"}
          </Button>
        </form>
      </Card>

      <p className="mt-6 text-center text-sm text-text-secondary">
        Already have an account?{" "}
        <Link href="/login" className="font-medium text-brand hover:underline">
          Log in
        </Link>
      </p>
    </main>
  );
}
