import type { Metadata } from "next";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";

export const metadata: Metadata = {
  title: "IBS Studio — Inductive Bible Study Platform",
  description:
    "Observe Scripture accurately, interpret authorial intent faithfully, and apply God's Truth transformatively through the Inductive Bible Study method.",
  icons: {
    icon: "/images/logo.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-[#050B14] text-slate-100 antialiased selection:bg-[#C5A059]/30 selection:text-white">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
