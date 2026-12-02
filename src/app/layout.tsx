import type { Metadata } from "next";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import { LanguageProvider } from "@/context/LanguageContext";
import { MotionProvider } from "@/components/app/MotionProvider";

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
    <html lang="en">
      <body className="min-h-screen bg-[#FAF7F2] text-[#161B26] antialiased selection:bg-[#C5A059]/25 selection:text-[#0F2042]">
        <MotionProvider>
          <AuthProvider>
            <LanguageProvider>{children}</LanguageProvider>
          </AuthProvider>
        </MotionProvider>
      </body>
    </html>
  );
}
