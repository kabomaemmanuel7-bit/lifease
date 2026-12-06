import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { RegisterSW } from "@/components/RegisterSW";
import { BottomNav } from "@/components/BottomNav";
import PaymentPrompt from "@/components/PaymentPrompt";
import ThemeSwitcher from "@/components/ThemeSwitcher";
import SplashScreen from "@/components/SplashScreen";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "LifEase — Le bon service, près de vous",
  description:
    "Trouvez rapidement un professionnel compétent, disponible et proche de vous.",
  manifest: "/manifest.json",
  icons: {
    icon: [
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: "/apple-touch-icon.png",
  },
};

export const viewport: Viewport = {
  themeColor: "#1e2939",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fr" className={inter.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: `try{var t=localStorage.getItem("lifease_theme");if(t)document.documentElement.setAttribute("data-theme",t)}catch(e){}` }} />
      </head>
      <body>
        <SplashScreen />
        {children}
        <ThemeSwitcher />
        <BottomNav />
        <PaymentPrompt />
        <RegisterSW />
      </body>
    </html>
  );
}
