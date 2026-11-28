import type { Metadata } from "next";
import { DM_Serif_Display, Inter, JetBrains_Mono, Space_Grotesk } from "next/font/google";
import { Toaster } from "sonner";
import { ThemeProvider } from "@/components/theme-provider";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-heading",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const dmSerif = DM_Serif_Display({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-serif",
  display: "swap",
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Vandana Vivek Vardhan | AI & ML Engineer Portfolio",
    template: "%s | Vandana Vivek Vardhan",
  },
  description:
    "Data Scientist, Machine Learning Engineer & Generative AI Engineer portfolio with verified projects, research, and an evidence-grounded AI Recruiter Assistant.",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: siteUrl,
    title: "Vandana Vivek Vardhan | AI & ML Engineer Portfolio",
    description:
      "Explore verified AI/ML projects, RAG systems, research, and interact with the AI Recruiter Assistant.",
    siteName: "Intelligent AI Portfolio",
  },
  robots: {
    index: true,
    follow: true,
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
      suppressHydrationWarning
      className={`${spaceGrotesk.variable} ${inter.variable} ${dmSerif.variable} ${mono.variable}`}
    >
      <body suppressHydrationWarning className="min-h-screen font-sans antialiased">
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem
          disableTransitionOnChange
        >
          {children}
          <Toaster position="bottom-right" richColors closeButton />
        </ThemeProvider>
      </body>
    </html>
  );
}
