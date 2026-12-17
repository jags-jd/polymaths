import type { Metadata } from "next";
import { Bricolage_Grotesque, Cinzel, EB_Garamond, Geist, Geist_Mono, Gochi_Hand, Inter, Nunito, Onest, Pixelify_Sans, Press_Start_2P, Rajdhani, Space_Grotesk, Tektur } from "next/font/google";

import { SiteHeader } from "@/components/layout/SiteHeader";
import { Toaster } from "@/components/ui/sonner";

import "./globals.css";

// Placeholder fonts. Per-game theme fonts arrive with lib/themes (see docs/themes.md).
const geistSans = Geist({
  variable: "--font-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// Theme fonts (docs/themes.md). Not preloaded: a page only downloads them when
// its theme's CSS variables use them.
const nunito = Nunito({ variable: "--font-nunito", subsets: ["latin"], weight: ["400", "600", "700", "800", "900"], preload: false });
const pressStart = Press_Start_2P({ variable: "--font-press-start", subsets: ["latin"], weight: "400", preload: false });
// SMW body text (Jan, 2026-12-02). Locked by tests/unit/lib/themes/smw-fonts.test.ts.
const pixelify = Pixelify_Sans({ variable: "--font-pixelify", subsets: ["latin"], weight: ["500", "600", "700"], preload: false });
const inter = Inter({ variable: "--font-inter", subsets: ["latin"], preload: false });
const spaceGrotesk = Space_Grotesk({ variable: "--font-space-grotesk", subsets: ["latin"], weight: ["500", "700"], preload: false });
// Variable fonts: every weight the shared layouts use (up to 900) from one file.
const cinzel = Cinzel({ variable: "--font-cinzel", subsets: ["latin"], preload: false });
const ebGaramond = EB_Garamond({ variable: "--font-eb-garamond", subsets: ["latin"], preload: false });
// Square Enix display font (FF7 Remake Intergrade). Not variable: the weights the shared layouts use.
const rajdhani = Rajdhani({ variable: "--font-rajdhani", subsets: ["latin"], weight: ["600", "700"], preload: false });
// The paper profile looks (Jan, 2026-12-17; docs/themes.md, "Profile looks"): Onest for text, Bricolage
// Grotesque for Big type's titles, Tektur for Player card and Sticker sheet, Gochi Hand for the handwritten note.
const onest = Onest({ variable: "--font-onest", subsets: ["latin"], preload: false });
const bricolage = Bricolage_Grotesque({ variable: "--font-bricolage", subsets: ["latin"], preload: false });
const tektur = Tektur({ variable: "--font-tektur", subsets: ["latin"], axes: ["wdth"], preload: false });
const gochiHand = Gochi_Hand({ variable: "--font-gochi-hand", subsets: ["latin"], weight: "400", preload: false });

export const metadata: Metadata = {
  title: "Polymaths",
  description: "Tick off everything there is to do in your favourite games.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} ${nunito.variable} ${pressStart.variable} ${pixelify.variable} ${inter.variable} ${spaceGrotesk.variable} ${cinzel.variable} ${ebGaramond.variable} ${rajdhani.variable} ${onest.variable} ${bricolage.variable} ${tektur.variable} ${gochiHand.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <SiteHeader />
        {children}
        <Toaster position="bottom-center" />
      </body>
    </html>
  );
}
