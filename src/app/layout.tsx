import type { Metadata } from "next";
import { Bodoni_Moda, Inter_Tight } from "next/font/google";
import "./globals.css";
import AffiliateStrip from "@/components/layout/AffiliateStrip";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";

const display = Bodoni_Moda({ subsets: ["latin"], style: ["normal", "italic"], variable: "--font-bodoni" });
const sans = Inter_Tight({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: "Fashionably",
  description: "Fashion, beauty and culture. Discovered differently.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable}`}>
      <body>
        <AffiliateStrip />
        <Header />
        {children}
         <Footer />
      </body>
    </html>
  );
}