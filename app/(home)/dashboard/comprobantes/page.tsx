
import db from "@/server";
import Dashboard from "../_ui/Dashboard";
import { auth } from "@/server/auth";
import { notFound } from "next/navigation";
import TablaComprobantes, { ComprobanteItem } from "./_ui/TablaComprobantes";

export const dynamic = 'force-dynamic';

export default async function ComprobantesPage() {
    const session = await auth();

    if (
        !session ||
        (session?.user.role !== 'superadmin' &&
            session?.user.role !== 'admin' &&
            session?.user.role !== 'encargado')
    ) {
        notFound();
    }

    // Query all comprobantes ordered from most recent to oldest
    const comprobantes = await db.query.comprobantePago.findMany({
        with: {
            tipoComprobantePago: true,
        },
        orderBy: (c, { desc }) => [desc(c.createdAt), desc(c.id)],
    });

    // Query users to resolve createdByUserId to cashier/staff name
    const usuarios = await db.query.users.findMany({
        columns: {
            id: true,
            name: true,
            lastname: true,
            username: true,
        },
    });

    const userMap = new Map<string, string>();
    for (const u of usuarios) {
        const fullName = [u.name, u.lastname].filter(Boolean).join(' ').trim();
        userMap.set(u.id, fullName || u.username);
    }

    const comprobantesParsed: ComprobanteItem[] = comprobantes.map((c) => ({
        id: c.id,
        numero: c.numero,
        monto: c.monto,
        estado: c.estado,
        direccion: c.direccion,
        telefono: c.telefono,
        numeroDocumento: c.numeroDocumento,
        nombre: c.nombre,
        createdAt: c.createdAt,
        updateAt: c.updateAt,
        createdByUserId: c.createdByUserId,
        tipoDocumentoId: c.tipoDocumentoId,
        tipoComprobantePagoId: c.tipoComprobantePagoId,
        tipoComprobantePago: {
            id: c.tipoComprobantePago.id,
            nombre: c.tipoComprobantePago.nombre,
            serie: c.tipoComprobantePago.serie,
            numero: c.tipoComprobantePago.numero,
            correlative: c.tipoComprobantePago.correlative,
            estado: c.tipoComprobantePago.estado,
            nombreSunat: c.tipoComprobantePago.nombreSunat,
        },
        emisorNombre: c.createdByUserId
            ? userMap.get(c.createdByUserId) || 'Personal Hotel'
            : 'Sistema',
    }));

    return (
        <Dashboard theme="light">
            <div className="w-full min-w-0 max-w-full space-y-6 px-1 sm:px-2 pb-6 overflow-x-hidden">
                <TablaComprobantes comprobantes={comprobantesParsed} />
            </div>
        </Dashboard>
    );
}