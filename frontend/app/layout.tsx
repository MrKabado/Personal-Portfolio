import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "../styles/globals.css";
import Header from "@/components/common/Header";
import { ThemeProvider } from "@/components/provider/theme-provider";
import { Toaster } from "sonner";
import { DataProvider } from "@/context/DataContext";
import { Analytics } from "@vercel/analytics/next";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Jerson Jay Bonghanoy - Portfolio",
  description: "Created by Jerson Jay an aspiring web dev",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased text-foreground light:bg-[#F9FAFB] dark:bg-[#1A1A1A]`}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <Toaster richColors position="top-right" />

          <DataProvider>
            {children}
          </DataProvider>
        </ThemeProvider>

        <Analytics />
      </body>
    </html>
  );
}
