import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const publicUrl = "https://mathkarimc.github.io/mathkari-number-lab";

export const metadata: Metadata = {
  metadataBase: new URL(publicUrl),
  title: "Mathkari Number Lab",
  description:
    "Five number skills. One sharp mind. Practise essential number facts with instant feedback.",
  openGraph: {
    title: "Mathkari Number Lab",
    description: "Five number skills. One sharp mind.",
    type: "website",
    url: publicUrl,
    images: [
      {
        url: `${publicUrl}/og.png`,
        width: 1731,
        height: 909,
        alt: "Mathkari Number Lab",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Mathkari Number Lab",
    description: "Five number skills. One sharp mind.",
    images: [`${publicUrl}/og.png`],
  },
  icons: {
    icon: `${publicUrl}/favicon.svg`,
    shortcut: `${publicUrl}/favicon.svg`,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
