import type { Metadata } from "next";
import { DM_Sans, Fraunces } from "next/font/google";
import "./globals.css";
import { NavBar } from "@/components/nav-bar";

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

export const metadata: Metadata = {
  title: "CareerHub | Find work that fits",
  description:
    "CareerHub connects job seekers and recruiters with a simple, modern hiring platform.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${dmSans.variable} ${fraunces.variable}`}>
      <body className="font-sans antialiased">
        <NavBar />
        <main className="min-h-[calc(100vh-72px)]">{children}</main>
        <footer className="border-t border-slate-200/80 bg-white/70">
          <div className="container-page flex flex-col gap-3 py-8 text-sm text-slate-600 sm:flex-row sm:items-center sm:justify-between">
            <p className="font-semibold text-slate-800">
              <span className="font-display text-lg">CareerHub</span>{" "}
              <span className="font-normal text-slate-500">· A calmer way to hire.</span>
            </p>
            <p>© {new Date().getFullYear()} CareerHub. Built for candidates and recruiters.</p>
          </div>
        </footer>
      </body>
    </html>
  );
}
