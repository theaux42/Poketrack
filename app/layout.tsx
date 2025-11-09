import type { Metadata } from "next";
import { Bungee, Fredoka } from "next/font/google";
import "./globals.css";

const fredoka = Fredoka({
  variable: "--font-fredoka",
  subsets: ["latin"],
});

const bungee = Bungee({
  variable: "--font-bungee",
  weight: "400",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "PokéTrack | Pokédex Progress Tracker",
  description:
    "A sleek Pokédex tracker for Pokémon Legends: Arceus and mainline games powered by the free PokéAPI.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${fredoka.variable} ${bungee.variable} antialiased`}>
        {children}
      </body>
    </html>
  );
}
