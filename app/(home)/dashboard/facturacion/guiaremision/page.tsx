import db from '@/server';
import { auth } from '@/server/auth';
import { notFound } from 'next/navigation';
import Dashboard from '../../_ui/Dashboard';
import TablaGuiasRemision, { type GuiaRemisionItem } from './_ui/TablaGuiasRemision';
import type {
    ComprobanteVinculableGuia,
    DefaultPartidaEmpresa,
} from './_ui/ModalNuevaGuiaRemision';
import type { TipoDocIdentidadSunat } from '@/types/guia-remision-schema';

export const dynamic = 'force-dynamic';

const inferTipoDocIdentidad = (numDoc?: string | null): TipoDocIdentidadSunat => {
    const clean = (numDoc ?? '').trim();
    if (/^\d{11}$/.test(clean)) return '6';
    if (/^\d{8}$/.test(clean)) return '1';
    return '0';
};

export default async function GuiaDeRemisionPage() {
    const session = await auth();

    if (
        !session ||
        (session.user.role !== 'superadmin' &&
            session.user.role !== 'admin' &&
            session.user.role !== 'encargado')
    ) {
        notFound();
    }

    const [guias, comprobantes, tiposComprobante, empresaActiva] = await Promise.all([
        db.query.guiaRemision.findMany({
            with: {
                comprobantePago: {
                    with: {
                        tipoComprobantePago: true,
                    },
                },
                createdByUser: {
                    columns: {
                        id: true,
                        name: true,
                        lastname: true,
                        username: true,
                    },
                },
            },
            orderBy: (table, { desc }) => [desc(table.createdAt), desc(table.id)],
        }),
        db.query.comprobantePago.findMany({
            with: {
                tipoComprobantePago: true,
            },
            orderBy: (c, { desc }) => [desc(c.createdAt), desc(c.id)],
        }),
        db.query.tipoComprobantePago.findMany(),
        db.query.empresa
            .findFirst({ where: (e, { eq }) => eq(e.isActive, true) })
            .then((emp) => emp ?? db.query.empresa.findFirst()),
    ]);

    const guiasParsed: GuiaRemisionItem[] = guias.map((g) => {
        const emisorFullName = g.createdByUser
            ? [g.createdByUser.name, g.createdByUser.lastname].filter(Boolean).join(' ').trim()
            : '';

        const compSerie = g.comprobantePago?.tipoComprobantePago?.serie?.trim().toUpperCase();
        const compNum = g.comprobantePago?.numero?.trim();

        return {
            id: g.id,
            serie: g.serie,
            numero: g.numero,
            fechaEmision: g.fechaEmision.toISOString(),
            observacion: g.observacion,
            destinatarioTipoDoc: g.destinatarioTipoDoc,
            destinatarioNumDoc: g.destinatarioNumDoc,
            destinatarioNombre: g.destinatarioNombre,
            codTraslado: g.codTraslado,
            desTraslado: g.desTraslado,
            modTraslado: g.modTraslado,
            fecTraslado: g.fecTraslado.toISOString(),
            pesoTotal: g.pesoTotal,
            undPesoTotal: g.undPesoTotal,
            numBultos: g.numBultos,
            indicadores: Array.isArray(g.indicadores) ? g.indicadores : [],
            partida: g.partida,
            llegada: g.llegada,
            transportista: g.transportista ?? null,
            vehiculo: g.vehiculo ?? null,
            choferes: Array.isArray(g.choferes) ? g.choferes : [],
            addDocs: Array.isArray(g.addDocs) ? g.addDocs : [],
            detalles: Array.isArray(g.detalles) ? g.detalles : [],
            estado: g.estado,
            ticket: g.ticket,
            hash: g.hash,
            hasXml: Boolean(g.xml && g.xml.trim().length > 0),
            sunatCode: g.sunatCode,
            estadoSunat: g.estadoSunat,
            observacionesSunat: Array.isArray(g.observacionesSunat) ? g.observacionesSunat : [],
            comprobantePagoId: g.comprobantePagoId,
            comprobanteVinculadoLabel: compSerie && compNum ? `${compSerie}-${compNum}` : null,
            emisorNombre: emisorFullName || g.createdByUser?.username || 'Sistema',
            createdAt: g.createdAt.toISOString(),
        };
    });

    const comprobantesVinculables: ComprobanteVinculableGuia[] = [];
    for (const comp of comprobantes) {
        if (comp.estado === false) continue;
        const serieUpper = (comp.tipoComprobantePago?.serie ?? '').trim().toUpperCase();
        if (!serieUpper.startsWith('F') && !serieUpper.startsWith('B')) continue;
        if (
            serieUpper.startsWith('FC') ||
            serieUpper.startsWith('BC') ||
            serieUpper.startsWith('FD') ||
            serieUpper.startsWith('BD')
        ) {
            continue;
        }

        const numDoc = comp.numeroDocumento?.trim() || '';
        comprobantesVinculables.push({
            id: comp.id,
            serie: serieUpper,
            numero: comp.numero,
            tipoNombre: comp.tipoComprobantePago?.nombre ?? 'Comprobante',
            clienteNombre: comp.nombre?.trim() || 'Cliente general',
            clienteNumeroDocumento: numDoc,
            clienteTipoDocSunat: inferTipoDocIdentidad(numDoc),
        });
    }

    const serieGuiaDb = tiposComprobante.find(
        (t) =>
            t.nombre.toLowerCase().includes('gu') &&
            t.serie.trim().toUpperCase().startsWith('T')
    )?.serie;

    const defaultSerie = (serieGuiaDb ?? 'TG01').trim().toUpperCase();
    const defaultPartida: DefaultPartidaEmpresa = {
        ubigueo: (empresaActiva?.ubigeo ?? '').replace(/[^0-9]/g, '').slice(0, 6),
        direccion: (empresaActiva?.direccion ?? '').trim(),
    };

    return (
        <Dashboard theme="light">
            <div className="w-full min-w-0 max-w-full space-y-6 px-1 sm:px-2 pb-6 overflow-x-hidden">
                <TablaGuiasRemision
                    guias={guiasParsed}
                    comprobantesVinculables={comprobantesVinculables}
                    defaultSerie={defaultSerie}
                    defaultPartida={defaultPartida}
                />
            </div>
        </Dashboard>
    );
}
