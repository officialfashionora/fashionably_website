
import type { Metadata } from "next";
import { Suspense } from "react";
import { Bodoni_Moda, Inter_Tight } from "next/font/google";
import "./globals.css";
import AffiliateStrip from "@/components/layout/AffiliateStrip";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import SiteChrome from "@/components/layout/SiteChrome";

const display = Bodoni_Moda({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-bodoni",
});

const sans = Inter_Tight({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "Fashionora",
  description: "Fashion, beauty and culture. Discovered differently.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable}`}>
      <body>
        <Suspense fallback={null}>
          <SiteChrome
            header={
              <>
                <AffiliateStrip />
                <Header />
              </>
            }
            footer={<Footer />}
          >
            {children}
          </SiteChrome>
        </Suspense>
      </body>
    </html>
  );
}
