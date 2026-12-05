import db from '@/server';
import { auth } from '@/server/auth';
import { notFound } from 'next/navigation';
import Dashboard from '../../_ui/Dashboard';
import TablaNotasCredito, { NotaCreditoItem } from './_ui/TablaNotasCredito';
import type {
    ComprobanteAfectableItem,
    DefaultSeriesNotaCredito,
} from './_ui/ModalNuevaNotaCredito';
import {
    SUNAT_DOC_BOLETA,
    SUNAT_DOC_FACTURA,
    type SunatTipoDocAfectado,
} from '@/types/nota-credito-schema';

export const dynamic = 'force-dynamic';

const resolveTipDocElectronico = (
    serie?: string | null,
    nombre?: string | null
): SunatTipoDocAfectado | null => {
    const serieNorm = (serie ?? '').trim().toUpperCase();
    const nombreNorm = (nombre ?? '').trim().toLowerCase();
    if (serieNorm.startsWith('F') || nombreNorm.includes('factura')) return SUNAT_DOC_FACTURA;
    if (serieNorm.startsWith('B') || nombreNorm.includes('boleta')) return SUNAT_DOC_BOLETA;
    return null;
};

const resolveIgvPct = (rawIgv?: number | null): number => {
    if (rawIgv === null || rawIgv === undefined || rawIgv <= 0) return 18;
    const normalized = rawIgv < 1 ? Math.round(rawIgv * 100) : Math.round(rawIgv);
    if (normalized === 10 || normalized === 0) return normalized;
    return 18;
};

export default async function NotasCreditoPage() {
    const session = await auth();

    if (
        !session ||
        (session.user.role !== 'superadmin' &&
            session.user.role !== 'admin' &&
            session.user.role !== 'encargado')
    ) {
        notFound();
    }

    const [notas, comprobantes, tiposComprobante, empresaActiva] = await Promise.all([
        db.query.notaElectronica.findMany({
            // Código SUNAT Catálogo 01 para Nota de Crédito (taste-skill-ignore)
            where: (table, { eq }) => eq(table.tipoDoc, '07'), // taste-skill-ignore
            with: {
                tipoComprobantePago: true,
                comprobanteAfectado: {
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

    const notasParsed: NotaCreditoItem[] = notas.map((n) => {
        const emisorFullName = n.createdByUser
            ? [n.createdByUser.name, n.createdByUser.lastname].filter(Boolean).join(' ').trim()
            : '';

        return {
            id: n.id,
            serie: n.serie,
            numero: n.numero,
            tipDocAfectado: n.tipDocAfectado,
            numDocAfectado: n.numDocAfectado,
            codMotivo: n.codMotivo,
            desMotivo: n.desMotivo,
            moneda: n.moneda,
            subtotal: n.subtotal,
            igv: n.igv,
            monto: n.monto,
            detalles: Array.isArray(n.detalles) ? n.detalles : [],
            clienteNombre: n.clienteNombre,
            clienteNumeroDocumento: n.clienteNumeroDocumento,
            estado: n.estado,
            hash: n.hash,
            hasXml: Boolean(n.xml && n.xml.trim().length > 0),
            sunatCode: n.sunatCode,
            estadoSunat: n.estadoSunat,
            observacionesSunat: Array.isArray(n.observacionesSunat) ? n.observacionesSunat : [],
            comprobanteAfectadoId: n.comprobanteAfectadoId,
            comprobanteAfectadoTipo: n.comprobanteAfectado?.tipoComprobantePago?.nombre ?? null,
            emisorNombre: emisorFullName || n.createdByUser?.username || 'Sistema',
            createdAt: n.createdAt.toISOString(),
        };
    });

    const comprobantesDisponibles: ComprobanteAfectableItem[] = [];
    for (const comp of comprobantes) {
        if (comp.estado === false) continue;
        const tipDoc = resolveTipDocElectronico(
            comp.tipoComprobantePago?.serie,
            comp.tipoComprobantePago?.nombre
        );
        if (!tipDoc) continue;

        // Excluir series de notas si existieran registradas como comprobante
        const serieUpper = (comp.tipoComprobantePago?.serie ?? '').trim().toUpperCase();
        if (
            serieUpper.startsWith('FC') ||
            serieUpper.startsWith('BC') ||
            serieUpper.startsWith('FD') ||
            serieUpper.startsWith('BD')
        ) {
            continue;
        }

        comprobantesDisponibles.push({
            id: comp.id,
            serie: serieUpper,
            numero: comp.numero,
            tipDoc,
            tipoNombre: comp.tipoComprobantePago?.nombre ?? 'Comprobante',
            monto: Number(comp.monto || 0),
            moneda: (comp.moneda ?? 'PEN').trim().toUpperCase() || 'PEN',
            clienteNombre: comp.nombre?.trim() || 'Cliente general',
            clienteNumeroDocumento: comp.numeroDocumento?.trim() || 'Sin documento',
            estadoSunat: comp.estadoSunat,
            tipoOperacion: comp.tipoOperacion,
            createdAt: comp.createdAt.toISOString(),
        });
    }

    const serieFacturaDb = tiposComprobante.find((t) =>
        t.serie.trim().toUpperCase().startsWith('FC')
    )?.serie;
    const serieBoletaDb = tiposComprobante.find((t) =>
        t.serie.trim().toUpperCase().startsWith('BC')
    )?.serie;

    const defaultSeries: DefaultSeriesNotaCredito = {
        factura: (serieFacturaDb ?? 'FC01').trim().toUpperCase(),
        boleta: (serieBoletaDb ?? 'BC01').trim().toUpperCase(),
    };

    const igvPorcentaje = resolveIgvPct(empresaActiva?.igv);

    return (
        <Dashboard theme="light">
            <div className="w-full min-w-0 max-w-full space-y-6 px-1 sm:px-2 pb-6 overflow-x-hidden">
                <TablaNotasCredito
                    notas={notasParsed}
                    comprobantesDisponibles={comprobantesDisponibles}
                    defaultSeries={defaultSeries}
                    igvPorcentaje={igvPorcentaje}
                />
            </div>
        </Dashboard>
    );
}
