import type { Metadata, Viewport } from "next";
import { Google_Sans } from "next/font/google";
import "./globals.css";
import "./recorder.css";
import "./processing.css";
import "./minute.css";

export const metadata: Metadata = {
  title: "Minutas — Cada reunión, un paso adelante",
  description:
    "Grabá tus reuniones y transformá las conversaciones en minutas claras, editables y listas para compartir.",
};

export const viewport: Viewport = {
  themeColor: "#d85736",
};

const googleSans = Google_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--font-google-sans",
});

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es" className={googleSans.variable}>
      <body>
        <a className="skip-link" href="#content">
          Saltar al contenido
        </a>
        <div id="content">{children}</div>
      </body>
    </html>
  );
}
