"use client";

import { cn } from "@/lib/utils";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "default" | "primary" | "ghost" | "outline";
  size?: "default" | "sm" | "lg" | "icon";
}

export function Button({ className, variant = "default", size = "default", ...props }: ButtonProps) {
  const baseClasses = "inline-flex items-center justify-center rounded-xl text-sm font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-gold/60 focus:ring-offset-2";

  const variantClasses = {
    default: "bg-primary text-white hover:bg-primary-dark",
    primary: "bg-primary text-white hover:bg-primary-dark",
    ghost: "hover:bg-gray-100 dark:hover:bg-gray-900",
    outline: "border-2 border-primary text-primary hover:bg-primary/10",
  };

  const sizeClasses = {
    default: "py-2 px-4",
    sm: "py-1.5 px-3 text-sm",
    lg: "py-3 px-6",
    icon: "p-2",
  };

  return (
    <button
      className={cn(
        baseClasses,
        variantClasses[variant],
        sizeClasses[size],
        className
      )}
      {...props}
    />
  );
}