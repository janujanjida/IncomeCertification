import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Income Certification DApp",
  description: "Privacy-preserving income and employment certification using FHEVM",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

