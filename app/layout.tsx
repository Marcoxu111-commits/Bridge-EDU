import type { Metadata } from "next";
import { Providers } from "./providers";
import "./globals.css";

export const metadata: Metadata = {
  title: "Bridge EDU — free peer tutoring, reaching students globally",
  description:
    "Bridge EDU connects students with trained volunteer peer tutors at no cost: registration, diagnostics, scheduling, a supervised virtual classroom, and measurable progress.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="font-sans">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
