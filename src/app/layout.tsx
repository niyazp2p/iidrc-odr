import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Merriweather } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { WelcomeCurtain } from "@/components/layout/WelcomeCurtain";
import { AuthProvider } from "@/context/AuthContext";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jakarta",
  display: "swap",
});

const merriweather = Merriweather({
  subsets: ["latin"],
  weight: ["400", "700", "900"],
  style: ["normal"], // Explicitly blocks italic/slanted glyphs
  variable: "--font-merriweather",
  display: "swap",
});

export const metadata: Metadata = {
  title: "IIDRC | Institutional & Industrial Dispute Resolution Centre",
  description:
    "Fast, confidential, and legally enforceable Online Arbitration, Mediation, and Conciliation administered under the Arbitration & Conciliation Act, 1996.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${jakarta.variable} ${merriweather.variable}`}>
      <body className="min-h-screen bg-iidrc-ivory text-iidrc-navy font-sans antialiased">
        <AuthProvider>
        <WelcomeCurtain/>
        <Navbar/>
        {children}
        <Footer/>
        </AuthProvider>
      </body>
    </html>
  );
}