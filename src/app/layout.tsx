import type { Metadata } from "next";
import { Geist, Bebas_Neue } from "next/font/google";
import "./globals.css";
import Header from "@/components/Header";
import MovieProvider from "@/components/MovieProvider";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const bebas = Bebas_Neue({
  variable: "--font-display",
  weight: "400",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "CinePick",
  description: "Descubra e escolha o que assistir hoje",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body className={`${geistSans.variable} ${bebas.variable} antialiased`}>
        <MovieProvider>
          <Header />
          <main>{children}</main>
        </MovieProvider>
      </body>
    </html>
  );
}
