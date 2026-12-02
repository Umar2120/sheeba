"use client";

import { cn } from "@/lib/utils";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  placeholder?: string;
}

export function Input({ className, placeholder, type = "text", ...props }: InputProps) {
  const baseClasses = "w-full rounded-xl border border-border bg-white px-3 py-2 text-sm text-text-dark shadow-sm shadow-primary/[0.03] placeholder:text-text-light/70 focus:outline-none focus:ring-2 focus:ring-gold/50 focus:border-primary/40 transition-colors";

  return (
    <input
      className={cn(baseClasses, className)}
      type={type}
      placeholder={placeholder}
      {...props}
    />
  );
}