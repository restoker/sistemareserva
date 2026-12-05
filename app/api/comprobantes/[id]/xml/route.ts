import { NextResponse } from 'next/server';
import db from '@/server';
import { auth } from '@/server/auth';

const resolveSunatTipoDoc = (serie?: string | null, nombre?: string | null): string => {
    const serieNorm = (serie ?? '').trim().toUpperCase();
    const nombreNorm = (nombre ?? '').trim().toLowerCase();
    if (serieNorm.startsWith('F') || nombreNorm.includes('factura')) return '01';
    if (serieNorm.startsWith('B') || nombreNorm.includes('boleta')) return '03';
    return '00';
};

export async function GET(
    _request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    const session = await auth();
    if (
        !session ||
        (session.user.role !== 'superadmin' &&
            session.user.role !== 'admin' &&
            session.user.role !== 'encargado')
    ) {
        return NextResponse.json(
            { ok: false, msg: 'No tiene autorización para descargar este XML' },
            { status: 401 }
        );
    }

    const { id } = await params;
    const comprobanteId = Number(id);
    if (!comprobanteId || Number.isNaN(comprobanteId)) {
        return NextResponse.json(
            { ok: false, msg: 'Identificador de comprobante inválido' },
            { status: 400 }
        );
    }

    const [comprobante, empresa] = await Promise.all([
        db.query.comprobantePago.findFirst({
            where: (c, { eq }) => eq(c.id, comprobanteId),
            with: {
                tipoComprobantePago: true,
            },
        }),
        db.query.empresa
            .findFirst({ where: (e, { eq }) => eq(e.isActive, true) })
            .then((emp) => emp ?? db.query.empresa.findFirst()),
    ]);

    if (!comprobante) {
        return NextResponse.json(
            { ok: false, msg: 'Comprobante no encontrado' },
            { status: 404 }
        );
    }

    const xmlContent = comprobante.xml?.trim();
    if (!xmlContent) {
        return NextResponse.json(
            { ok: false, msg: 'Este comprobante no cuenta con un archivo XML disponible' },
            { status: 404 }
        );
    }

    const ruc = (empresa?.ruc ?? '').replace(/[^0-9]/g, '');
    const tipoDoc = resolveSunatTipoDoc(
        comprobante.tipoComprobantePago?.serie,
        comprobante.tipoComprobantePago?.nombre
    );
    const serie = (comprobante.tipoComprobantePago?.serie ?? 'DOC')
        .trim()
        .toUpperCase()
        .replace(/[^A-Z0-9]/g, '');
    const numero = comprobante.numero.trim().replace(/[^A-Za-z0-9]/g, '');

    const filename = ruc
        ? `${ruc}-${tipoDoc}-${serie}-${numero}.xml`
        : `${serie}-${numero}.xml`;

    return new NextResponse(xmlContent, {
        status: 200,
        headers: {
            'Content-Type': 'application/xml; charset=utf-8',
            'Content-Disposition': `attachment; filename="${filename}"`,
            'Cache-Control': 'no-store',
        },
    });
}

