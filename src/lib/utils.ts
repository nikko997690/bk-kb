import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

// Merge clsx + tailwind-merge for robust className generation
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Decimal type helper
type Decimal = { toNumber(): number; toString(): string };

export function formatCurrency(amount: number | string | Decimal, currency = 'USD'): string {
  const num = typeof amount === 'string' ? parseFloat(amount) : typeof amount === 'object' && 'toNumber' in amount ? amount.toNumber() : (amount as number);
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 8,
  }).format(num);
}

export function formatDate(date: Date | string): string {
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(date));
}

export function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function generateAccountNumber(): string {
  return 'KB' + Math.random().toString(36).substring(2, 10).toUpperCase();
}

export function maskCardNumber(number: string): string {
  return '**** **** **** ' + number.slice(-4);
}
