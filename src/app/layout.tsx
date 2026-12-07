import type { Metadata } from "next";
import {
  Alex_Brush,
  Amiri,
  Aref_Ruqaa,
  Bodoni_Moda,
  Cinzel_Decorative,
  Cormorant_Garamond,
} from "next/font/google";
import { WEDDING_CONFIG } from "@/config/wedding";
import "./globals.css";

const cinzelDecorative = Cinzel_Decorative({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-royal",
});

const bodoniModa = Bodoni_Moda({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-bodoni",
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
});

const alexBrush = Alex_Brush({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-script",
});

const amiri = Amiri({
  subsets: ["arabic", "latin"],
  weight: ["400", "700"],
  variable: "--font-arabic",
});

const arefRuqaa = Aref_Ruqaa({
  subsets: ["arabic", "latin"],
  weight: ["400", "700"],
  variable: "--font-arabic-script",
});

const { couple, venue } = WEDDING_CONFIG;

export const metadata: Metadata = {
  title: `${couple.closingSignature} | Royal Wedding Invitation`,
  description: `${couple.mottoArabic} — ${couple.closingSignature} joyfully invite you to celebrate their wedding on ${couple.heroDateLine} at ${venue.name}.`,
  openGraph: {
    title: `${couple.closingSignature} — You're Invited`,
    description: `${couple.mottoArabic} · ${couple.heroDateLine} · ${venue.name}`,
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${cinzelDecorative.variable} ${bodoniModa.variable} ${cormorant.variable} ${alexBrush.variable} ${amiri.variable} ${arefRuqaa.variable}`}
    >
      <body>{children}</body>
    </html>
  );
}
