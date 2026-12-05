import db from '@/server';
import { auth } from '@/server/auth';
import { notFound } from 'next/navigation';
import Dashboard from '../_ui/Dashboard';
import TablaDocumentosFact, { DocumentoFactItem } from './_ui/TablaDocumentosFact';

export const dynamic = 'force-dynamic';

export default async function FacturacionPage() {
    const session = await auth();

    if (
        !session ||
        (session.user.role !== 'superadmin' &&
            session.user.role !== 'admin' &&
            session.user.role !== 'encargado')
    ) {
        notFound();
    }

    const [comprobantes, usuarios] = await Promise.all([
        db.query.comprobantePago.findMany({
            with: {
                tipoComprobantePago: true,
            },
            orderBy: (c, { desc }) => [desc(c.createdAt), desc(c.id)],
        }),
        db.query.users.findMany({
            columns: {
                id: true,
                name: true,
                lastname: true,
                username: true,
            },
        }),
    ]);

    const userMap = new Map<string, string>();
    for (const u of usuarios) {
        const fullName = [u.name, u.lastname].filter(Boolean).join(' ').trim();
        userMap.set(u.id, fullName || u.username);
    }

    const documentos: DocumentoFactItem[] = comprobantes.map((c) => ({
        id: c.id,
        numero: c.numero,
        monto: c.monto,
        estado: c.estado,
        nombre: c.nombre,
        numeroDocumento: c.numeroDocumento,
        hash: c.hash,
        hasXml: Boolean(c.xml && c.xml.trim().length > 0),
        sunatCode: c.sunatCode,
        estadoSunat: c.estadoSunat,
        tipoOperacion: c.tipoOperacion,
        moneda: c.moneda,
        createdAt: c.createdAt.toISOString(),
        updateAt: c.updateAt ? c.updateAt.toISOString() : null,
        emisorNombre: c.createdByUserId
            ? userMap.get(c.createdByUserId) || 'Personal Hotel'
            : 'Sistema',
        tipoComprobantePago: {
            id: c.tipoComprobantePago.id,
            nombre: c.tipoComprobantePago.nombre,
            serie: c.tipoComprobantePago.serie,
            nombreSunat: c.tipoComprobantePago.nombreSunat,
        },
    }));

    return (
        <Dashboard theme="light">
            <div className="w-full min-w-0 max-w-full space-y-6 px-1 sm:px-2 pb-6 overflow-x-hidden">
                <TablaDocumentosFact documentos={documentos} />
            </div>
        </Dashboard>
    );
}
