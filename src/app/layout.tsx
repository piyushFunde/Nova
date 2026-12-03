import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Glass Iris - AI Assistant",
  description: "Your personal finance assistant dashboard.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
