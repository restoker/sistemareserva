import type { Metadata } from "next";
import "./globals.css";
import Provider from "./providers/provider";

export const metadata: Metadata = {
  title: "Sistema de Reservas",
  description: "Sistema de Reservas",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body
        className={`h-full w-full antialiased`}
      // suppressHydrationWarning
      >
        <Provider>
          {children}
        </Provider>
      </body>
    </html>
  );
}
