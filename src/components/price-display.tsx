"use client";
import { useCurrency } from "@/components/currency-provider";
export function PriceDisplay({ amount, className = "" }: { amount: number; className?: string }) {
  const { formatPrice } = useCurrency();
  return <span className={className}>{formatPrice(amount)}</span>;
}
