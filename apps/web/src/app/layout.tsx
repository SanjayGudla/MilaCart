import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "MilaCart — Shop together, from anywhere",
  description: "Create shareable carts from Amazon, Flipkart, Myntra and more.",
  manifest: "/manifest.webmanifest",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
