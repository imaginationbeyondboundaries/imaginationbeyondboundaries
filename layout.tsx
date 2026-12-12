import type { Metadata } from "next";
import Link from "next/link";
import Header from "@/components/Header";
import { SITE } from "@/lib/site";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: `${SITE.artist} · ${SITE.name}`, template: `%s · ${SITE.artist}` },
  description: "Sculptures and art objects by Prasenjit Mazumder, a professor and artist from Lumding, Assam.",
  openGraph: { type: "website", siteName: SITE.name, images: ["/og.jpg"] },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link href="https://fonts.googleapis.com/css2?family=Lora:ital,wght@0,500;0,600;1,400&family=Poppins:wght@400;500&display=swap" rel="stylesheet" />
      </head>
      <body>
        <Header />
        <main>{children}</main>
        <footer className="footer">
          <div className="wrap footer-in">
            <p>© {new Date().getFullYear()} Prasenjit Mazumder · {SITE.place}</p>
            <p><Link href="/contact">Enquire about a piece</Link></p>
          </div>
        </footer>
      </body>
    </html>
  );
}
