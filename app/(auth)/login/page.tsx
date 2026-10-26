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
        <main className="min-h-dvh w-full bg-[#0c0e12] text-zinc-100 flex flex-col lg:flex-row">
            {/* Visual Column: Editorial Photography of Hotel Sol Del Oriente (Desktop) */}
            <aside
                aria-label="Presentación de Hotel Sol Del Oriente"
                className="relative hidden lg:flex lg:w-1/2 flex-col justify-between overflow-hidden bg-[#12151b] p-10 xl:p-14"
            >
                <div className="absolute inset-0 z-0">
                    <Image
                        src="/img/hotel-sol-oriente.jpg"
                        alt="Claustro colonial y jardines de Hotel Sol Del Oriente"
                        fill
                        priority
                        className="object-cover object-center"
                        sizes="(min-width: 1024px) 50vw, 100vw"
                    />
                    {/* Neutral dark scrim for text contrast */}
                    <div className="absolute inset-0 bg-[#0c0e12]/50" />
                </div>

                {/* Top Brand Marker on Photo */}
                <div className="relative z-10 flex items-center gap-3.5">
                    <div className="w-11 h-11 rounded-xl bg-[#0c0e12] flex items-center justify-center p-2">
                        <Image
                            width={32}
                            height={32}
                            src="/img/logo.svg"
                            alt="Logotipo Hotel Sol Del Oriente"
                            className="h-8 w-auto object-contain"
                            priority
                        />
                    </div>
                    <div>
                        <p className="text-base font-medium text-white">Hotel Sol Del Oriente</p>
                        <p className="text-sm text-zinc-300">Cusco · Iquitos · Pucallpa</p>
                    </div>
                </div>

                {/* Bottom Architectural Story */}
                <div className="relative z-10 max-w-lg space-y-3">
                    <h2 className="text-2xl xl:text-3xl font-normal text-white tracking-tight leading-snug">
                        Hospitalidad en los Andes y la Amazonía peruana.
                    </h2>
                    <p className="text-base text-zinc-300 leading-relaxed">
                        Control centralizado de habitaciones, recepción, caja y servicios para la experiencia del huésped.
                    </p>
                    <div className="pt-2 flex items-center gap-6 text-sm text-zinc-300">
                        <span>Sede Cusco</span>
                        <span>Sede Iquitos</span>
                        <span>Sede Pucallpa</span>
                    </div>
                </div>
            </aside>

            {/* Authentication Column */}
            <section
                aria-labelledby="login-title"
                className="w-full lg:w-1/2 flex flex-col justify-between p-6 sm:p-10 lg:p-12 xl:p-16 bg-[#0c0e12]"
            >
                {/* Mobile / Tablet Brand Header */}
                <div className="lg:hidden flex items-center gap-3.5 w-full max-w-md mx-auto mb-6">
                    <div className="w-10 h-10 rounded-xl bg-[#161922] flex items-center justify-center p-2">
                        <Image
                            width={28}
                            height={28}
                            src="/img/logo.svg"
                            alt="Logotipo Hotel Sol Del Oriente"
                            className="h-7 w-auto object-contain"
                            priority
                        />
                    </div>
                    <div>
                        <p className="text-base font-medium text-white">Hotel Sol Del Oriente</p>
                        <p className="text-sm text-zinc-400">Cusco · Iquitos · Pucallpa</p>
                    </div>
                </div>

                {/* Form Sanctuary */}
                <div className="my-auto w-full max-w-md mx-auto py-4">
                    <div className="mb-8 space-y-2">
                        <h1 id="login-title" className="text-2xl sm:text-3xl font-normal text-white tracking-tight">
                            Acceso al Sistema
                        </h1>
                        <p className="text-base text-zinc-300 leading-relaxed">
                            Plataforma de gestión hotelera y reservas para las sedes de Cusco, Iquitos y Pucallpa.
                        </p>
                    </div>

                    <LoginForm />
                </div>

                {/* Footer */}
                <footer className="w-full max-w-md mx-auto pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-sm text-zinc-400">
                    <p>© {new Date().getFullYear()} Hotel Sol Del Oriente</p>
                    <Link
                        href="https://github.com/restoker"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-zinc-400 hover:text-zinc-200 transition-colors"
                    >
                        Sistema de Reservas
                    </Link>
                </footer>
            </section>
        </main>
    );
}
