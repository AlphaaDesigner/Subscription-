import type { Metadata } from "next";
import "./globals.css";
import { StoreShell } from "@/components/store-shell";
export const metadata: Metadata = {
  title: "ALPHAA DESIGNER | Premium Digital Subscriptions",
  description: "Discover premium AI tools, creative subscriptions and productivity services with ALPHAA DESIGNER.",
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://alphaadesigner.com"),
  icons: { icon: "/alphaa-mark.svg" }
};
export default function RootLayout({children}:{children:React.ReactNode}) {
  return <html lang="en"><body><StoreShell>{children}</StoreShell></body></html>;
}