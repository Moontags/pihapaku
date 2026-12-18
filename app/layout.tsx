import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { SITE_URL } from "./site-config";
import "./style.css";

const title = "PihaPaku | Lumityöt, pihatyöt ja kotitalkkari";
const description =
  "Käsilumityöt, hiekoitus, ruohonleikkuu, haravointi, polttopuutyöt ja tavaroiden poisvienti Uudellamaalla, Kanta-Hämeessä ja Päijät-Hämeessä. Hinta-arvio kotitalousvähennyksellä, pyydä tarjous: 050 354 7763.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title,
  description,
  alternates: { canonical: "/" },
  applicationName: "PihaPaku",
  openGraph: {
    type: "website",
    locale: "fi_FI",
    siteName: "PihaPaku",
    title,
    description,
    url: "/",
    images: [{ url: "/og.jpg", width: 1200, height: 630, alt: "PihaPaku – lumityöt ja pihatyöt" }],
  },
  twitter: { card: "summary_large_image", title, description, images: ["/og.jpg"] },
  robots: { index: true, follow: true },
  formatDetection: { telephone: true },
};

export const viewport: Viewport = { themeColor: "#09336e" };

export default function Layout({ children }: { children: ReactNode }) {
  return <html lang="fi"><body>{children}</body></html>;
}
