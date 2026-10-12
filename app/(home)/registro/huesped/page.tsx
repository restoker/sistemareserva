import db from "@/server";
import { validateTokenHuesped } from "@/server/actions/hospedaje/tokens-action";
import { notFound, redirect } from "next/navigation";
import FormHuesped from "./_ui/FormHuesped";

export default async function Registro({
    searchParams,
}: {
    searchParams: Promise<{ token: string; person?: string }>;
}) {
    const { token, person } = await searchParams;
    if (isNaN(Number(person))) {
        return notFound();
    }
    const personNum = Number(person);
    if (!token) {
        notFound();
    }

    const verificationToken = await validateTokenHuesped(token);

    if (!verificationToken.ok || !verificationToken.data) {
        notFound();
    }

    const tokenData = verificationToken.data;
    const maxPersonas = tokenData.maxPersonas || 1;

    if (personNum < 1 || personNum > maxPersonas) {
        return notFound();
    }

    const tiposDocumento = await db.query.tipoDocumento.findMany();
    const paises = await db.query.pais.findMany();

    const room = tokenData.roomId
        ? await db.query.habitacion.findFirst({
            where: (habitacion, { eq }) => eq(habitacion.id, tokenData.roomId!),
            with: {
                tipoHabitacion: true,
            },
        })
        : null;

    return (
        <main className="overflow-x-hidden w-full max-w-full min-h-screen bg-slate-950 text-slate-100 flex flex-col items-center justify-start p-4 sm:p-6 md:p-10 relative selection:bg-lime-500 selection:text-slate-950">
            {/* Ambient Background Lights */}
            <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
                <div className="absolute top-[-15%] left-[20%] w-[600px] h-[600px] rounded-full bg-radial from-lime-500/10 via-teal-500/5 to-transparent blur-3xl" />
                <div className="absolute bottom-[-15%] right-[15%] w-[550px] h-[550px] rounded-full bg-radial from-indigo-500/10 via-purple-500/5 to-transparent blur-3xl" />
                <div className="absolute inset-0 bg-[linear-gradient(to_right,#1f293710_1px,transparent_1px),linear-gradient(to_bottom,#1f293710_1px,transparent_1px)] bg-size-[4rem_4rem] mask-image-[radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]" />
            </div>

            <div className="relative z-10 w-full max-w-6xl mx-auto">
                <FormHuesped
                    token={token}
                    person={personNum}
                    tiposDocumento={tiposDocumento}
                    paises={paises}
                    roomNumber={room?.numero}
                    roomType={room?.tipoHabitacion?.nombre}
                    maxPersonas={tokenData.maxPersonas || 1}
                />
            </div>
        </main>
    );
}