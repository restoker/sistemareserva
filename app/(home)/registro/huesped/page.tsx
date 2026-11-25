import db from "@/server";
import { validateTokenHuesped } from "@/server/actions/hospedaje/tokens-action";
import { notFound } from "next/navigation";
import FormHuesped from "./_ui/FormHuesped";

export default async function Registro({
    searchParams,
}: {
    searchParams: Promise<{ token: string; person?: string; roomId?: string }>;
}) {
    const { token, person, roomId } = await searchParams;
    if (isNaN(Number(person))) {
        return notFound();
    }
    const personNum = Number(person);
    if (!token || !roomId) {
        return notFound();
    }

    const verificationToken = await validateTokenHuesped(token);

    if (!verificationToken.ok || !verificationToken.data) {
        return notFound();
    }

    const tokenData = verificationToken.data;
    const maxPersonas = tokenData.maxPersonas || 1;

    if (tokenData.roomId && tokenData.roomId !== roomId) {
        return notFound();
    }

    if (personNum < 1 || personNum > maxPersonas) {
        return notFound();
    }

    const tiposDocumento = (await db.query.tipoDocumento.findMany()).filter(
        (doc) => doc.nombre.trim().toUpperCase() !== 'RUC'
    );
    // console.log(tiposDocumento);
    const paises = await db.query.pais.findMany();

    const room = await db.query.habitacion.findFirst({
        where: (habitacion, { eq }) => eq(habitacion.id, roomId),
        with: {
            tipoHabitacion: true,
        },
    });

    if (!room) {
        return notFound();
    }

    return (
        <main className="light-form overflow-x-hidden w-full max-w-full min-h-screen bg-zinc-50 text-zinc-950 flex flex-col items-center justify-start px-4 py-6 sm:px-6 sm:py-8 md:py-10 selection:bg-zinc-900 selection:text-white">
            <div className="w-full max-w-4xl mx-auto">
                <FormHuesped
                    token={token}
                    person={personNum}
                    roomId={room.id}
                    tiposDocumento={tiposDocumento}
                    paises={paises}
                    roomNumber={room.numero}
                    roomType={room.tipoHabitacion?.nombre}
                    maxPersonas={tokenData.maxPersonas || 1}
                />
            </div>
        </main>
    );
}