import type { Metadata } from "next";
import { MusicProvider } from "@/components/music";
import "./globals.css";

export const metadata: Metadata = {
  title: "ECHOES · 最后一段传输",
  description: "在同一间广播室的三个时刻之间，调查声音留下的痕迹。",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="zh-CN">
      <head><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" /></head>
      <body><MusicProvider>{children}</MusicProvider></body>
    </html>
  );
}
