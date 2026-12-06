import type { Metadata } from "next";
import { Anton, Fredoka, Mountains_of_Christmas } from "next/font/google";
import Snow from "@/components/Snow";
import "./globals.css";

const display = Mountains_of_Christmas({ variable: "--font-display", subsets: ["latin"], weight: ["400", "700"] });
const body = Fredoka({ variable: "--font-body", subsets: ["latin"] });
const meme = Anton({ variable: "--font-meme", subsets: ["latin"], weight: "400" });

export const metadata: Metadata = {
  title: "Secret Santa Roulette 🎅",
  description: "Spin the wheel to find out who you're Secret Santa for. No login, no pen and paper.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} ${meme.variable}`}>
      <body>
        <div className="candy" />
        <div className="lights" />
        <Snow />
        <div className="mx-auto w-full max-w-5xl px-4 pb-16 pt-4">{children}</div>
      </body>
    </html>
  );
}
