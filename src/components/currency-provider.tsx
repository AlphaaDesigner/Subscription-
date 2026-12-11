"use client";
import { createContext, useContext, useEffect, useMemo, useState } from "react";

export type StoreCurrency = "NGN" | "USD" | "GBP" | "EUR" | "ZAR" | "GHS" | "AED" | "QAR" | "BWP" | "CAD" | "AUD" | "KES" | "ZMW";
const fallbackRates: Record<StoreCurrency, number> = {
  NGN: 1550, USD: 1, GBP: 0.78, EUR: 0.92, ZAR: 18.5, GHS: 15.5,\n  AED: 3.67, QAR: 3.64, BWP: 13.7, CAD: 1.4, AUD: 1.52, KES: 129, ZMW: 27
};
const symbols: Record<StoreCurrency, string> = {
  NGN: "₦", USD: "$", GBP: "£", EUR: "€", ZAR: "R", GHS: "GH₵",\n  AED: "د.إ", QAR: "ر.ق", BWP: "P", CAD: "CA$", AUD: "A$", KES: "KSh", ZMW: "ZK"
};
type CurrencyContextValue = {
  currency: StoreCurrency;
  setCurrency: (currency: StoreCurrency) => void;
  rates: Record<StoreCurrency, number>;
  formatPrice: (usdAmount: number) => string;
  ratesUpdated: string | null;
};
const CurrencyContext = createContext<CurrencyContextValue | null>(null);

export function CurrencyProvider({ children }: { children: React.ReactNode }) {
  const [currency, setCurrencyState] = useState<StoreCurrency>("NGN");
  const [rates, setRates] = useState(fallbackRates);
  const [ratesUpdated, setRatesUpdated] = useState<string | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("alphaa-currency") as StoreCurrency | null;
      if (saved && Object.hasOwn(fallbackRates, saved)) setCurrencyState(saved);
    } catch {}
    let active = true;
    fetch("https://open.er-api.com/v6/latest/USD")
      .then(response => response.ok ? response.json() : Promise.reject())
      .then(data => {
        if (!active || data.result !== "success" || !data.rates) return;
        const next = { ...fallbackRates };
        (Object.keys(next) as StoreCurrency[]).forEach(code => {
          const value = Number(data.rates[code]);
          if (Number.isFinite(value) && value > 0) next[code] = value;
        });
        setRates(next);
        setRatesUpdated(data.time_last_update_utc || "Recently");
      }).catch(() => {});
    return () => { active = false; };
  }, []);

  const value = useMemo<CurrencyContextValue>(() => ({
    currency,
    setCurrency: next => {
      setCurrencyState(next);
      try { localStorage.setItem("alphaa-currency", next); } catch {}
    },
    rates,
    ratesUpdated,
    formatPrice: amount => new Intl.NumberFormat("en", {
      style: "currency", currency, currencyDisplay: "symbol",
      maximumFractionDigits: currency === "NGN" ? 0 : 2
    }).format(amount * rates[currency])
  }), [currency, rates, ratesUpdated]);

  return <CurrencyContext.Provider value={value}>{children}</CurrencyContext.Provider>;
}
export function useCurrency() {
  const context = useContext(CurrencyContext);
  if (!context) throw new Error("useCurrency must be used inside CurrencyProvider");
  return context;
}
export const currencyOptions: { value: StoreCurrency; label: string }[] = [
  { value: "NGN", label: "NGN · Naira" },
  { value: "USD", label: "USD · US Dollar" },
  { value: "GBP", label: "GBP · Pound" },
  { value: "EUR", label: "EUR · Euro" },
  { value: "ZAR", label: "ZAR · Rand" },
  { value: "GHS", label: "GHS · Cedi" },\n  { value: "BWP", label: "BWP · Pula" },\n  { value: "QAR", label: "QAR · Riyal" },\n  { value: "AED", label: "AED · Dirham" },\n  { value: "KES", label: "KES · Shilling" },\n  { value: "ZMW", label: "ZMW · Kwacha" },\n  { value: "CAD", label: "CAD · Canadian Dollar" },\n  { value: "AUD", label: "AUD · Australian Dollar" }
];
export const currencySymbol = (code: StoreCurrency) => symbols[code];
