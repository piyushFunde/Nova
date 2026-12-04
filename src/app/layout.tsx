import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Nova - AI Chat",
  description: "A simple space to ask questions, explore ideas, and chat with AI.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
