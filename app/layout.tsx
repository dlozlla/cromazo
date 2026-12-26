import type { Metadata, Viewport } from "next";
import "./generated.css";
import "./styles.css";

export const metadata: Metadata = {
  title: "Cromazo · Mis colecciones",
  description: "Tu colección de cromos, tus sobres y tus cambios.",
};
export const viewport: Viewport = {
  themeColor: "#071546",
  interactiveWidget: "resizes-content",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
