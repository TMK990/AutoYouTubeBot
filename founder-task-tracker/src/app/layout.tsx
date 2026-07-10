import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Founder Task Tracker",
  description: "Daily task tracker and streak builder for founders",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
