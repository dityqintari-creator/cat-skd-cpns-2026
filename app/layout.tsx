
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CAT SKD CPNS 2026",
  description: "Platform latihan dan tryout SKD CPNS 2026"
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
