import type { Metadata } from "next";
import { MusicProvider } from "@/components/music";
import "./globals.css";

export const metadata: Metadata = {
  title: "ECHOES · 铆湾六案",
  description: "六案一城。在铆湾的六个场景之间，调查被留下来的痕迹。",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="zh-CN">
      <head><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" /></head>
      <body><MusicProvider>{children}</MusicProvider></body>
    </html>
  );
}
