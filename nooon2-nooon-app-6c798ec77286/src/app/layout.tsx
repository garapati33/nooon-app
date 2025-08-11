import type { Metadata } from "next";
import { Montserrat } from "next/font/google";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";
import { cn } from "@/lib/common/utils";
import { ThemeProvider } from "@/components/ThemeProvider";
import ReactQueryProvider from "@/lib/providers/ReactQueryProvider";
import { GoogleTagManager } from "@next/third-parties/google";
import { SpeedInsights } from "@vercel/speed-insights/next";

const montserrat = Montserrat({ subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL("https://nooon.app"),
  title: {
    template: "%s | Nooon App",
    default: "Nooon App",
  },
  description: "Grow direct BOOKINGS with the help of Influencers",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <GoogleTagManager gtmId="GTM-MN6445Q3" />
      <body className={cn("antialiased", montserrat.className)}>
        <ReactQueryProvider>
          <ThemeProvider defaultTheme="light" attribute="class">
            {children}
            <Toaster richColors closeButton />
          </ThemeProvider>
        </ReactQueryProvider>
        <SpeedInsights />
      </body>
    </html>
  );
}
