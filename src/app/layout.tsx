import type { Metadata } from "next";
import { Geist_Mono, Inter, Playfair_Display } from "next/font/google";
import localFont from "next/font/local";
import { ThemeProvider } from "@/components/theme-provider";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

// Police de l'interface. Licence web en cours d'acquisition : fichiers OTF de bureau en attendant.
const averta = localFont({
  variable: "--font-averta",
  src: [
    { path: "../fonts/Averta-Cyrillic-Regular.otf", weight: "400", style: "normal" },
    { path: "../fonts/Averta-Cyrillic-SemiBold.otf", weight: "600", style: "normal" },
    { path: "../fonts/Averta-Cyrillic-Bold.otf", weight: "700", style: "normal" },
  ],
});

// Typo de marque (brand/*) : italique seulement, Regular et Bold.
const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  style: "italic",
  weight: ["400", "700", "900"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Abby Design System",
  description: "Design system et protos Abby",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="fr"
      suppressHydrationWarning
      className={`${averta.variable} ${inter.variable} ${playfair.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
