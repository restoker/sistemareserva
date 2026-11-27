import db from "@/server";
import Dashboard from "../../_ui/Dashboard";
import NewEgresoForm from "./_ui/NewEgresoForm";

export const dynamic = 'force-dynamic';

export default async function NewEgresoPage() {
    const cajaAbierta = await db.query.caja.findFirst({
        where: (caja, { eq }) => eq(caja.estado, 'abierto'),
        with: {
            usuario: {
                columns: {
                    id: true,
                    name: true,
                    role: true,
                },
            },
        },
    });

    return (
        <Dashboard theme="light">
            <div className="light-form w-full min-w-0 max-w-7xl mx-auto space-y-6 px-3 py-4 sm:px-6 sm:py-6 overflow-x-hidden font-sans">
                <NewEgresoForm
                    cajaAbierta={
                        cajaAbierta
                            ? {
                                  id: cajaAbierta.id,
                                  fechaApertura: cajaAbierta.fechaApertura,
                                  montoApertura: cajaAbierta.montoApertura,
                                  usuarioNombre: cajaAbierta.usuario?.name || 'Recepcionista en turno',
                              }
                            : null
                    }
                />
            </div>
        </Dashboard>
    );
}
