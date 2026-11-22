import type { Metadata, Viewport } from "next";
import { League_Gothic, Montserrat } from "next/font/google";
import Script from "next/script";

import { GoogleAdsConsent } from "@/components/google-ads-consent";
import { buildGoogleConsentBootstrapScript } from "@/lib/google-ads/consent";

import "./globals.css";

const montserrat = Montserrat({
  variable: "--font-body",
  subsets: ["latin"],
  display: "swap",
});

const leagueGothic = League_Gothic({
  variable: "--font-display",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.arenasulsports.com",
  ),
  title: {
    default: "Arena Sul Sports | Esporte, família e saúde",
    template: "%s | Arena Sul Sports",
  },
  description:
    "Arena esportiva para saúde e convivência em família, com estrutura para eventos corporativos e escolares em São José dos Campos.",
  keywords: [
    "Arena Sul Sports",
    "quadras de areia São José dos Campos",
    "beach tennis",
    "futevôlei",
    "vôlei de areia",
    "futebol society",
    "esporte e saúde São José dos Campos",
    "atividades em família São José dos Campos",
    "espaço para eventos São José dos Campos",
    "eventos corporativos",
    "eventos escolares",
  ],
  alternates: { canonical: "/" },
  // Keep this token installed for ongoing Google Search Console verification.
  verification: {
    google: "DzrLMxm6Mtk4FToJOhVUnZQDFKXB72hJ3OAB07lORAE",
  },
  openGraph: {
    type: "website",
    locale: "pt_BR",
    url: "/",
    siteName: "Arena Sul Sports",
    title: "Arena Sul Sports | Esporte, família e saúde",
    description:
      "Esporte, saúde e convivência em família, com estrutura para eventos corporativos e escolares.",
    images: [
      {
        url: "/images/arena-sul-og-background.jpg",
        width: 1728,
        height: 912,
        alt: "Arena de esportes de areia iluminada nas cores da Arena Sul Sports",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Arena Sul Sports | Esporte, família e saúde",
    description:
      "Esporte, saúde e convivência em família, com estrutura para eventos corporativos e escolares.",
    images: ["/images/arena-sul-og-background.jpg"],
  },
  category: "sports",
  formatDetection: { telephone: false, address: false, email: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#021f4e" },
    { media: "(prefers-color-scheme: dark)", color: "#011634" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="pt-BR"
      className={`${montserrat.variable} ${leagueGothic.variable}`}
      data-scroll-behavior="smooth"
    >
      <body>
        <Script
          id="google-consent-default"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{
            __html: buildGoogleConsentBootstrapScript(),
          }}
        />
        <GoogleAdsConsent />
        {children}
      </body>
    </html>
  );
}
