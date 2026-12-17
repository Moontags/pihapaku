import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./style.css";

export const metadata: Metadata = {
  title: "PihaPaku | Kotitalkkari, pihatyöt ja lumityöt",
  description: "Lumityöt, ruohonleikkuu, haravointi ja tavaroiden poisvienti pääkaupunkiseudulla sekä Riihimäellä, Hyvinkäällä, Järvenpäässä, Tuusulassa ja Hämeenlinnassa. Hinta-arvio kotitalousvähennyksellä, pyydä tarjous: 050 354 7763.",
};

export default function Layout({ children }: { children: ReactNode }) {
  return <html lang="fi"><body>{children}</body></html>;
}
