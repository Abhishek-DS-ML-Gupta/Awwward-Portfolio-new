import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Syne } from "next/font/google";
import "./globals.css";
import { MotionProvider } from "@/components/providers/MotionProvider";
import { CustomCursor } from "@/components/motion/CustomCursor";

const neueFallback = Plus_Jakarta_Sans({
  variable: "--font-grotesk",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const syneWord = Syne({
  variable: "--font-syne-word",
  subsets: ["latin"],
  weight: ["700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "ABHISHEK GUPTA — Creative Developer & Motion Architect",
  description:
    "Editorial portfolio built on Snow (#FAFAFA), Mist (#EDEDED), Near Black (#000000), and Vivid Red (#FF2F00) with tactile 60fps motion.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${neueFallback.variable} ${syneWord.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-obsidian text-bone selection:bg-volt selection:text-white">
        <MotionProvider>
          <CustomCursor />
          {children}
        </MotionProvider>
      </body>
    </html>
  );
}
