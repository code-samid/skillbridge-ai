import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "rounded-xl2 border border-border bg-card shadow-soft transition-shadow duration-200 hover:shadow-soft-lg",
        className
      )}
      {...props}
    />
  );
}
