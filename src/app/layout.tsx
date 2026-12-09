import type { Metadata } from "next";
import localFont from "next/font/local";
import { Space_Mono } from "next/font/google";
import { LocaleProvider } from "@/lib/i18n/context";
import "./globals.css";

const syne = localFont({
  src: "./fonts/Syne-ExtraBold.ttf",
  variable: "--font-syne",
  weight: "800",
});

// The swarm's hand: Caveat Brush (OFL) for graffiti tags and the
// creature's marker voice. Never for figures — data stays in mono.
const caveat = localFont({
  src: "./fonts/CaveatBrush.ttf",
  variable: "--font-caveat",
  weight: "400",
});

const apfel = localFont({
  src: "./fonts/ApfelGrotezk.otf",
  variable: "--font-apfel",
});

const spaceMono = Space_Mono({
  variable: "--font-space-mono",
  subsets: ["latin"],
  weight: ["400", "700"],
});

// OG/Twitter cards: when the link is pasted into X, Telegram or
// Farcaster it must unfold into the game's own card — creature,
// graffiti title, the swarm seal, the dare. The image is a static
// composition (no run data, nothing invented); per-run cards are
// generated in the browser. metadataBase defaults to the swarm's
// domain and is overridden by NEXT_PUBLIC_SITE_URL at deploy time.
export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "https://pfpests.xyz"),
  title: "Moon or Rug — smell the rug before it pulls",
  description:
    "A 60-second game built on real Solana token data from CoinGecko. Every card is a real token frozen 24 hours ago: call MOON or RUG, then see what it actually did.",
  openGraph: {
    title: "MOON or RUG — a PFP SWARM game",
    description:
      "Real Solana tokens, frozen 24h ago. You get the puddle, the beard and the fuse. Call it: MOON or RUG.",
    type: "website",
    images: [
      {
        url: "/og.png",
        width: 1200,
        height: 630,
        alt: "The token creature on its rug — MOON or RUG, a PFP SWARM game",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "MOON or RUG — a PFP SWARM game",
    description:
      "Real Solana tokens, frozen 24h ago. Call it before the fuse runs out: MOON or RUG.",
    images: ["/og.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${syne.variable} ${apfel.variable} ${spaceMono.variable} ${caveat.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-mesa text-ink">
        <LocaleProvider>{children}</LocaleProvider>
      </body>
    </html>
  );
}
