import type { Metadata } from "next";
import "./login.css";

export const metadata: Metadata = {
    title: "Acceso al sistema | Hotel Sol Del Oriente",
    description:
        "Portal de gestión hotelera y reservas de Hotel Sol Del Oriente para Cusco, Iquitos y Pucallpa.",
};

export default function LoginLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <>
            {/* <link rel="preconnect" href="https://api.fontshare.com" /> */}
            {/* <link
                rel="preconnect"
                href="https://cdn.fontshare.com"
                crossOrigin="anonymous"
            /> */}
            {/* <link
                rel="stylesheet"
                href="https://api.fontshare.com/v2/css?f[]=clash-grotesk@400,500,600&display=swap"
                precedence="default"
            /> */}
            {children}
        </>
    );
}

