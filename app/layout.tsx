import type { Metadata, Viewport } from "next";
import Script from "next/script";
import "@fontsource-variable/bricolage-grotesque/opsz.css";
import "@fontsource/public-sans/400.css";
import "@fontsource/public-sans/500.css";
import "@fontsource/public-sans/600.css";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.SITE_URL || "https://primeirageracao.com.br"),
  title: "Primeira Geração",
  description: "A fundação que você constrói, um sábado de cada vez.",
  manifest: "/manifest.webmanifest",
  icons: { icon: "/icon-192.png", apple: "/apple-touch-icon.png" },
  appleWebApp: { capable: true, title: "Primeira Geração", statusBarStyle: "default" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#1F4D3A" },
    { media: "(prefers-color-scheme: dark)", color: "#0F1F18" },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <head>
        <link rel="stylesheet" href="/portal.css?v=27" />
        <Script src="/motion.js" strategy="beforeInteractive" />
      </head>
      <body>
        <Script id="portal-theme" strategy="beforeInteractive">{`try{var s=JSON.parse(localStorage.getItem("portal-tiago")||"null");if(s&&(s.tema==="light"||s.tema==="dark"))document.documentElement.setAttribute("data-theme",s.tema)}catch(e){}`}</Script>
        {children}
      </body>
    </html>
  );
}
