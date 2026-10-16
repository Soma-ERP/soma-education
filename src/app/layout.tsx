import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SOMA Éducation - Espace Censeur & Gestion Pédagogique",
  description:
    "Portail académique et supervision du corps enseignant selon l'approche par compétences (APC) du MINESEC.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fr" className="h-full antialiased">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Nunito+Sans:ital,opsz,wght@0,6..12,300..900;1,6..12,300..900&display=swap"
          rel="stylesheet"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-full flex flex-col bg-[#fcf9f8] text-[#1b1c1c]">
        {children}
      </body>
    </html>
  );
}
