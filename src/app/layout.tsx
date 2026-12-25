import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SKP — Connect · Share · Grow",
  description: "A community to connect, share and grow together.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
