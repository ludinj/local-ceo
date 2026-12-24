import type { Metadata } from "next";
import { Inter, Geist_Mono } from "next/font/google";

import { ToastProvider } from "@/components/ui/toaster";
import { NotificationProvider } from "@/features/notifications/components/notification-provider";
import "./globals.css";

const interSans = Inter({
  variable: "--font-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Local CEO — Operating System for Small Businesses",
  description:
    "AI-powered operating system for small business inventory, sales, invoicing, and team operations.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${interSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col font-sans bg-background text-foreground">
        <ToastProvider>
          <NotificationProvider>{children}</NotificationProvider>
        </ToastProvider>
      </body>
    </html>
  );
}
