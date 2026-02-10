import type { Metadata } from "next";
import React from "react";

export const metadata: Metadata = {
  title: "Matcha Hotspot",
  description: "Captive portal and admin dashboard"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body style={{ fontFamily: "Inter, Arial, sans-serif", margin: 0 }}>{children}</body>
    </html>
  );
}
