import Image from "next/image";
import LoginForm from "./_ui/LoginForm";
import { auth } from "@/server/auth";
import { redirect } from "next/navigation";
import Link from "next/link";

export default async function Login() {
    const session = await auth();
    const user = session?.user;
    if (user) {
        redirect('/dashboard/');
    }

    return (
        <main className="relative min-h-dvh w-full overflow-hidden bg-zinc-950 text-zinc-100 flex flex-col justify-between selection:bg-lime-400 selection:text-zinc-950">
            {/* Background Video with Graceful linear Scrims */}
            <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
                <video
                    autoPlay
                    loop
                    muted
                    playsInline
                    className="h-full w-full object-cover object-center opacity-30 scale-105"
                >
                    <source src="https://cdn.cosmos.so/548fec9b-bb87-4b0c-8499-ef9a4359d263.mp4" type="video/mp4" />
                </video>

                {/* Layered Obsidian & Emerald Noir linears */}
                {/* <div className="absolute inset-0 bg-linear-to-t from-zinc-50/5 via-zinc-50/10 to-zinc-50/20 backdrop-blur-xs" /> */}
                {/* <div className="absolute inset-0 bg-linear-to-r from-zinc-950/5 via-zinc-950/7 to-zinc-950/5" /> */}
                {/* <div className="absolute -top-40 -left-40 h-96 w-96 rounded-full bg-lime-500/10 blur-3xl" /> */}
                {/* <div className="absolute bottom-0 right-0 h-96 w-96 rounded-full bg-emerald-600/10 blur-3xl" /> */}
            </div>

            {/* Top Navigation / Brand Bar */}
            <header className="relative z-10 w-full max-w-7xl mx-auto px-6 sm:px-10 lg:px-12 pt-6 sm:pt-8 flex items-center justify-between">
                <div className="flex items-center gap-3.5">
                    <div className="relative flex items-center justify-center p-2 rounded-2xl bg-zinc-900/80 border border-white/10 shadow-md backdrop-blur-md">
                        <Image
                            width={38}
                            height={38}
                            src="/img/logo.svg"
                            alt="Hotel Sol Del Oriente"
                            className="h-9 w-auto object-contain"
                            priority
                        />
                    </div>
                    <div className="flex flex-col">
                        <span className="text-sm font-semibold tracking-wider uppercase text-white">
                            Hotel Sol Del Oriente
                        </span>
                        <span className="text-xs text-lime-400 font-medium">
                            Cusco · Iquitos · Pucallpa
                        </span>
                    </div>
                </div>

                <div className="hidden sm:flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-zinc-900/60 border border-white/10 text-xs text-zinc-300 backdrop-blur-md">
                    <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                    <span>Sistema Operativo de Reservas</span>
                </div>
            </header>

            {/* Main Content: Split Grid */}
            <div className="relative z-10 flex-1 w-full max-w-7xl mx-auto px-6 sm:px-10 lg:px-12 py-8 sm:py-12 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
                {/* Left Side: Editorial Story & Brand Presence (Desktop) */}
                <div className="lg:col-span-7 hidden lg:flex flex-col justify-center space-y-8 pr-4">
                    <div className="space-y-4 max-w-xl">
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-lime-500/10 border border-lime-500/20 text-xs font-medium text-lime-300">
                            <span>SISTEMA DE GESTIÓN & RESERVAS</span>
                        </div>
                        <h1 className="text-4xl xl:text-5xl font-light text-white tracking-tight leading-tight">
                            Hospitalidad y confort en el <span className="font-semibold text-lime-400">Corazón del Perú</span>.
                        </h1>
                        <p className="text-base text-zinc-400 leading-relaxed max-w-lg">
                            Administración centralizada de habitaciones, check-in, facturación y servicios para una experiencia de huésped de clase mundial.
                        </p>
                    </div>

                    {/* Features Bento / Highlights */}
                    <div className="grid grid-cols-3 gap-3.5 max-w-lg pt-2">
                        <div className="p-4 rounded-2xl bg-zinc-900/50 border border-white/5 backdrop-blur-md flex flex-col space-y-1.5">
                            <span className="text-lime-400 text-xs font-semibold uppercase tracking-wider">Control</span>
                            <p className="text-xs text-zinc-300">Disponibilidad en tiempo real</p>
                        </div>
                        <div className="p-4 rounded-2xl bg-zinc-900/50 border border-white/5 backdrop-blur-md flex flex-col space-y-1.5">
                            <span className="text-emerald-400 text-xs font-semibold uppercase tracking-wider">Recepción</span>
                            <p className="text-xs text-zinc-300">Check-in y pagos express</p>
                        </div>
                        <div className="p-4 rounded-2xl bg-zinc-900/50 border border-white/5 backdrop-blur-md flex flex-col space-y-1.5">
                            <span className="text-lime-400 text-xs font-semibold uppercase tracking-wider">Reportes</span>
                            <p className="text-xs text-zinc-300">Métricas y liquidaciones</p>
                        </div>
                    </div>
                </div>

                {/* Right Side: Auth Sanctuary */}
                <div className="lg:col-span-5 w-full flex justify-center lg:justify-end">
                    <LoginForm />
                </div>
            </div>

            {/* Bottom Footer */}
            <footer className="relative z-10 w-full max-w-7xl mx-auto px-6 sm:px-10 lg:px-12 py-5 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-zinc-500">
                <p>© {new Date().getFullYear()} Hotel Sol Del Oriente. Todos los derechos reservados.</p>
                <div className="flex items-center gap-4">
                    <Link
                        href="https://github.com/restoker"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover:text-zinc-300 transition-colors"
                    >
                        Desarrollado por Restoker
                    </Link>
                </div>
            </footer>
        </main>
    );
}
