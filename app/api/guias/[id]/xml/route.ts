import { NextResponse } from 'next/server';
import db from '@/server';
import { auth } from '@/server/auth';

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
    const guiaId = Number(id);
    if (!guiaId || Number.isNaN(guiaId)) {
        return NextResponse.json(
            { ok: false, msg: 'Identificador de guía inválido' },
            { status: 400 }
        );
    }

    const [guia, empresa] = await Promise.all([
        db.query.guiaRemision.findFirst({
            where: (g, { eq }) => eq(g.id, guiaId),
        }),
        db.query.empresa
            .findFirst({ where: (e, { eq }) => eq(e.isActive, true) })
            .then((emp) => emp ?? db.query.empresa.findFirst()),
    ]);

    if (!guia) {
        return NextResponse.json(
            { ok: false, msg: 'Guía de remisión no encontrada' },
            { status: 404 }
        );
    }

    const xmlContent = guia.xml?.trim();
    if (!xmlContent) {
        return NextResponse.json(
            { ok: false, msg: 'Esta guía no cuenta con un archivo XML disponible' },
            { status: 404 }
        );
    }

    const ruc = (empresa?.ruc ?? '').replace(/[^0-9]/g, '');
    const tipoDoc = guia.tipoDoc.trim().replace(/[^0-9]/g, '') || '09';
    const serie = guia.serie.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
    const numero = guia.numero.trim().replace(/[^A-Za-z0-9]/g, '');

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

