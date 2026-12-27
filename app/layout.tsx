import type { Metadata } from "next";
import { Cairo } from "next/font/google";
import Navbar from "@/app/components/Navbar";
import Footer from "@/app/components/Footer";
import { ViewTransitions } from "next-view-transitions";
import "./globals.css";
import { Suspense } from "react";

const cairo = Cairo({
  subsets: ["arabic", "latin"],
  weight: ["400", "600", "700", "800", "900"],
});

export const metadata: Metadata = {
  title: "تطوّع مصر | منصتك الموثوقة للتطوع في مصر",
  description: "اكتشف فرص التطوع الموثّقة في جميع محافظات مصر مجاناً.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ViewTransitions>
      <html lang="ar" dir="rtl" suppressHydrationWarning>
        <body
          className={`${cairo.className} min-h-screen bg-zinc-50 text-zinc-900 antialiased transition-colors dark:bg-zinc-950 dark:text-zinc-100`}
        >
          <Suspense fallback={null}>
            <Navbar />
          </Suspense>
          {children}
          <Footer />
        </body>
      </html>
    </ViewTransitions>
  );
}