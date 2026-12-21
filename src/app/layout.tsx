import type { Metadata, Viewport } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import { AppRouterCacheProvider } from "@mui/material-nextjs/v16-appRouter";
import { ThemeProvider } from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";
import theme from "./theme";
import { SITE_NAME, SITE_URL } from "@/lib/site";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-space-grotesk",
});

const DESCRIPTION =
  "Distributor sterno gel dan kaleng untuk Hotel, Restoran, dan Katering di seluruh Indonesia.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Solution Corp Indonesia | Sterno Gel & Kaleng",
  description: DESCRIPTION,
  // preview link waktu dibagikan di WhatsApp / sosmed
  openGraph: {
    type: "website",
    locale: "id_ID",
    siteName: SITE_NAME,
    title: "Solution Corp Indonesia | Sterno Gel & Kaleng",
    description: DESCRIPTION,
  },
  // web udah tema gelap, jadi ekstensi Dark Reader ga usah ngubah warna
  other: { "darkreader-lock": "" },
};

// warna bar browser di HP, samain sama background web
export const viewport: Viewport = {
  themeColor: "#07090B",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id" className={`${inter.variable} ${spaceGrotesk.variable}`}>
      <body>
        <AppRouterCacheProvider>
          <ThemeProvider theme={theme}>
            <CssBaseline />
            {children}
          </ThemeProvider>
        </AppRouterCacheProvider>
      </body>
    </html>
  );
}