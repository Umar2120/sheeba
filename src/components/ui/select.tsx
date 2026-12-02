"use client";

import { cn } from "@/lib/utils";

export interface SelectProps {
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
  placeholder?: string;
  className?: string;
}

export function Select({ className, value, onChange, options, placeholder = "Select an option" }: SelectProps) {
  return (
    <div className={cn(
      "relative w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-colors dark:bg-gray-800 dark:border-gray-600 dark:placeholder-gray-500",
      className
    )}>
      <select
        className="block w-full py-1.5 pr-4.5 ps-3 text-sm text-gray-900 bg-white border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent dark:text-gray-100 dark:bg-gray-800 dark:border-gray-600"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      >
        <option value="" disabled>{placeholder}</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}