import db from "@/server";
import { validateTokenHuesped } from "@/server/actions/hospedaje/tokens-action";
import { notFound } from "next/navigation";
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
        <main className="overflow-x-hidden w-full max-w-full min-h-screen bg-zinc-900 text-zinc-100 flex flex-col items-center justify-start px-4 py-6 sm:px-6 sm:py-8 md:py-10 selection:bg-zinc-100 selection:text-zinc-900">
            <div className="w-full max-w-4xl mx-auto">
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