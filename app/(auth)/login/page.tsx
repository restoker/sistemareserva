import type { CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/server/auth";
import LoginForm from "./_ui/LoginForm";

export default async function Login() {
    const session = await auth();
    const user = session?.user;
    if (user) {
        redirect("/dashboard/");
    }

    return (
        <main className="login-light min-h-dvh w-full bg-white text-[#111613] px-5 py-5 sm:px-8 sm:py-7 lg:px-10 lg:py-8 grid grid-cols-1 grid-rows-[auto_auto_1fr_auto] gap-y-6 sm:gap-y-7 lg:grid-cols-12 lg:grid-rows-[auto_1fr_auto] lg:gap-x-10 xl:gap-x-14 lg:gap-y-0">
            {/* Brand Header */}
            <header
                className="login-rise lg:col-start-8 lg:col-span-5 lg:row-start-1 flex items-center justify-between gap-4 lg:pt-1"
                style={{ "--rise-delay": "40ms" } as CSSProperties}
            >
                <div className="flex items-center gap-3 min-w-0">
                    <Image
                        width={36}
                        height={36}
                        src="/img/logo.svg"
                        alt="Emblema de Hotel Sol Del Oriente"
                        className="h-9 w-9 object-contain shrink-0"
                        priority
                    />
                    <span className="text-[1.0625rem] font-medium tracking-[-0.01em] text-[#111613] truncate">
                        Hotel Sol Del Oriente
                    </span>
                </div>
                <span className="hidden sm:inline text-sm text-[#4E5851] shrink-0">
                    Gestión hotelera
                </span>
            </header>

            {/* Architectural Daylight Photograph */}
            <figure className="lg:col-start-1 lg:col-span-7 lg:row-start-1 lg:row-span-3 flex flex-col gap-2.5 lg:h-[calc(100dvh-4rem)] min-h-0">
                <div className="login-shutter relative w-full h-44 sm:h-80 lg:h-auto lg:flex-1 min-h-0 overflow-hidden bg-[#ECEFED]">
                    <Image
                        src="/img/hotel-sol-oriente.jpg"
                        alt="Claustro colonial y jardines de Hotel Sol Del Oriente"
                        fill
                        priority
                        className="login-shutter-img object-cover object-center"
                        sizes="(min-width: 1024px) 58vw, 100vw"
                    />
                </div>
                <figcaption
                    className="login-rise flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 text-sm text-[#4E5851]"
                    style={{ "--rise-delay": "240ms" } as CSSProperties}
                >
                    <span>Claustro y jardines</span>
                    <span>Cusco, Iquitos y Pucallpa</span>
                </figcaption>
            </figure>

            {/* Primary Authentication Column */}
            <section
                aria-labelledby="login-title"
                className="lg:col-start-8 lg:col-span-5 lg:row-start-2 self-center w-full pt-4 pb-2 sm:py-4 lg:py-8"
            >
                <div className="mb-7 space-y-3">
                    <h1
                        id="login-title"
                        className="text-[2.125rem] sm:text-[2.625rem] xl:text-[3.125rem] font-normal tracking-[-0.03em] leading-[1.02] text-[#111613]"
                    >
                        <span className="login-line-mask">
                            <span
                                className="login-line-inner"
                                style={{ "--line-i": 0 } as CSSProperties}
                            >
                                Acceso al sistema
                            </span>
                        </span>
                    </h1>
                    <p
                        className="login-rise text-base sm:text-[1.0625rem] lg:text-[1.125rem] text-[#2B332E] leading-normal max-w-[40ch] text-pretty"
                        style={{ "--rise-delay": "120ms" } as CSSProperties}
                    >
                        Ingresa tus credenciales para gestionar reservas, recepción y caja en nuestras tres sedes.
                    </p>
                </div>

                <LoginForm />
            </section>

            {/* Quiet Single-Line Footer */}
            <footer
                className="login-rise lg:col-start-8 lg:col-span-5 lg:row-start-3 self-end w-full pt-2 lg:pb-1 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-sm text-[#4E5851]"
                style={{ "--rise-delay": "360ms" } as CSSProperties}
            >
                <p>© {new Date().getFullYear()} Hotel Sol Del Oriente</p>
                <Link
                    href="https://github.com/restoker"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="login-link text-[#111613] font-medium shrink-0"
                >
                    Sistema de Reservas
                </Link>
            </footer>
        </main>
    );
}
