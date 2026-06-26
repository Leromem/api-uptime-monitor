import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "API Uptime Monitor",
  description: "Small-business website and API monitoring with downtime alerts and weekly uptime reports."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="min-h-screen font-sans antialiased">{children}</body>
    </html>
  );
}
