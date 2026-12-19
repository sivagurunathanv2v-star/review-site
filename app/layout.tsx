import type { Metadata } from "next";
import "./globals.css";
import { AuthProvider } from "@/components/AuthContext";
import { ToastProvider } from "@/components/ToastContext";
import { Header } from "@/components/v2v/Header";
import { Footer } from "@/components/v2v/Footer";

export const metadata: Metadata = {
  title: "V2V Tech – Engagement Showcase | Vision To Value Technologies",
  description:
    "Explore V2V Tech student industrial visits, agricultural engagement, bulk buyer partnerships, MSME interactions, and customer reviews.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col font-sans antialiased bg-v2v-bg text-v2v-text">
        <AuthProvider>
          <ToastProvider>
            <Header />
            <main className="flex-1">{children}</main>
            <Footer />
          </ToastProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
