import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Merge class names with Tailwind CSS conflict resolution.
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

/**
 * Format a number as Vietnamese Dong currency (e.g., "4,250,000d").
 */
export function formatCurrency(amount: number | null | undefined): string {
  return `${(amount ?? 0).toLocaleString("en-US")}d`;
}

/**
 * Format a number with commas (e.g., "12,847").
 */
export function formatNumber(num: number | null | undefined): string {
  return (num ?? 0).toLocaleString("en-US");
}

/**
 * Format a number in short form (e.g., "12.8K", "2.1M").
 */
export function formatShortNumber(num: number | null | undefined): string {
  const n = num ?? 0;
  if (n >= 1_000_000) {
    return `${(n / 1_000_000).toFixed(1).replace(/\.0$/, "")}M`;
  }
  if (n >= 1_000) {
    return `${(n / 1_000).toFixed(1).replace(/\.0$/, "")}K`;
  }
  return n.toString();
}
