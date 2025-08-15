import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Quicksand } from "next/font/google";
import { Toaster } from "react-hot-toast";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const quicksand = Quicksand({
  variable: "--font-quicksand",
  subsets: ["latin"],
  weight: ["400", "500", "700"], // adjust weights as needed
});

export const metadata: Metadata = {
  title: {
    default: "Bistrô Retrô",
    template: "%s | Bistrô Retrô",
  },
  description:
    "Bistrô Retrô – Uma experiência moderna de bistrô. Explore nosso cardápio, faça reservas e desfrute de comida deliciosa em um ambiente aconchegante.",
  keywords: [
    "Bistrô",
    "Restaurante",
    "Comida",
    "Cardápio",
    "Reservas",
    "Jantar",
    "Aconchegante",
    "Moderno",
    "Bistrô Retrô",
  ],
  authors: [
    { name: "Equipe Bistrô Retrô", url: "https://bistro-retro.vercel.app" },
  ],
  openGraph: {
    title: "Bistrô Retrô",
    description:
      "Descubra o Bistrô Retrô – seu destino para boa comida e uma atmosfera acolhedora.",
    url: "https://bistro-retro.vercel.app",
    siteName: "Bistrô Retrô",
    images: [
      {
        url: "https://bistro-retro.vercel.app/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "Interior do restaurante Bistrô Retrô",
      },
    ],
    locale: "pt_BR",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Bistrô Retrô",
    description:
      "Uma experiência moderna de bistrô. Explore nosso cardápio e faça reservas.",
    images: ["https://bistro-retro.vercel.app/og-image.jpg"],
    creator: "@bistroretro",
  },
  icons: {
    icon: "/favicon.ico",
    shortcut: "/favicon.ico",
    apple: "/apple-touch-icon.png",
  },
  manifest: "/site.webmanifest",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} ${quicksand.variable} antialiased`}
      >
        {children}
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: "#363636",
              color: "#fff",
            },
            success: {
              duration: 3000,
              iconTheme: {
                primary: "#4ade80",
                secondary: "#fff",
              },
            },
            error: {
              duration: 4000,
              iconTheme: {
                primary: "#ef4444",
                secondary: "#fff",
              },
            },
          }}
        />
      </body>
    </html>
  );
}
