"use client";

// A token's face. CoinGecko image URLs are third-party and some of them
// are dead or junk (a black disc with a green corner is a real one we
// shipped in v1 — never again). Law: the house avatar is the default
// look — a coin minted by the house, its metal tinted by a hue derived
// deterministically from the symbol, initials stamped on it. The
// remote image may sit on top only while it actually loads; the
// moment it errors, the coin underneath is what you see.

import { useState } from "react";

function hueFromSymbol(symbol: string): number {
  let h = 0;
  for (let i = 0; i < symbol.length; i++) {
    h = (h * 31 + symbol.charCodeAt(i)) % 360;
  }
  return h;
}

export function TokenAvatar({
  imageUrl,
  symbol,
  size = 44,
}: {
  imageUrl: string | null;
  symbol: string;
  size?: number;
}) {
  const [imgOk, setImgOk] = useState(true);
  const hue = hueFromSymbol(symbol.toUpperCase());
  const initials = symbol.replace(/^\$/, "").slice(0, 3).toUpperCase();
  return (
    <div
      className="relative shrink-0 overflow-hidden rounded-full"
      style={{
        width: size,
        height: size,
        // A minted coin: tinted metal face, bright rim light at the top.
        background: `radial-gradient(circle at 32% 28%, hsl(${hue} 65% 52%) 0%, hsl(${hue} 62% 34%) 58%, hsl(${hue} 58% 20%) 100%)`,
        boxShadow:
          "inset 0 0 0 2px rgba(217,164,65,0.85), inset 0 -3px 6px rgba(0,0,0,0.45), inset 0 3px 5px rgba(255,255,255,0.25)",
      }}
      aria-hidden
    >
      <span
        className="absolute inset-0 flex items-center justify-center font-display text-ink"
        style={{
          fontSize: Math.max(10, size * 0.3),
          textShadow: "0 1px 3px rgba(0,0,0,0.6)",
        }}
      >
        {initials}
      </span>
      {imageUrl && imgOk && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={imageUrl}
          alt=""
          className="absolute inset-0 h-full w-full object-cover"
          width={size}
          height={size}
          onError={() => setImgOk(false)}
        />
      )}
    </div>
  );
}
