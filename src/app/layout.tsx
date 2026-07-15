import type { Metadata } from "next";
import { Inter, Lexend, JetBrains_Mono } from "next/font/google";
import "@/styles/globals.css";
import { AppProviders } from "@/components/providers/AppProviders";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { OfflineBanner } from "@/components/layout/OfflineBanner";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });
const lexend = Lexend({ subsets: ["latin"], variable: "--font-display" });
const jetbrainsMono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono" });

export const metadata: Metadata = {
  title: {
    default: "SkillBridge AI — Connecting SMEs with Verified Digital Talent",
    template: "%s | SkillBridge AI",
  },
  description:
    "SkillBridge AI helps small and medium businesses find and hire verified freelance developers, designers, marketers, and other digital professionals.",
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"),
  openGraph: {
    title: "SkillBridge AI — Connecting SMEs with Verified Digital Talent",
    description:
      "Post projects, discover verified professionals, and hire with confidence.",
    siteName: "SkillBridge AI",
    type: "website",
  },
};

// Runs before hydration to set the `dark` class from localStorage or system
// preference, so there is no flash of the wrong theme on first paint.
const noFlashThemeScript = `
(function () {
  try {
    var stored = localStorage.getItem('sb-theme');
    var systemDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    var isDark = stored ? stored === 'dark' : systemDark;
    if (isDark) document.documentElement.classList.add('dark');
  } catch (e) {}
})();
`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${inter.variable} ${lexend.variable} ${jetbrainsMono.variable}`}
    >
      <head>
        {/* eslint-disable-next-line react/no-danger */}
        <script dangerouslySetInnerHTML={{ __html: noFlashThemeScript }} />
      </head>
      <body className="font-sans antialiased">
        <AppProviders>
          <OfflineBanner />
          <Navbar />
          {children}
          <Footer />
        </AppProviders>
      </body>
    </html>
  );
}
