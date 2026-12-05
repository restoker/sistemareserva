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
    const notaId = Number(id);
    if (!notaId || Number.isNaN(notaId)) {
        return NextResponse.json(
            { ok: false, msg: 'Identificador de nota inválido' },
            { status: 400 }
        );
    }

    const [nota, empresa] = await Promise.all([
        db.query.notaElectronica.findFirst({
            where: (n, { eq }) => eq(n.id, notaId),
        }),
        db.query.empresa
            .findFirst({ where: (e, { eq }) => eq(e.isActive, true) })
            .then((emp) => emp ?? db.query.empresa.findFirst()),
    ]);

    if (!nota) {
        return NextResponse.json(
            { ok: false, msg: 'Nota electrónica no encontrada' },
            { status: 404 }
        );
    }

    const xmlContent = nota.xml?.trim();
    if (!xmlContent) {
        return NextResponse.json(
            { ok: false, msg: 'Esta nota no cuenta con un archivo XML disponible' },
            { status: 404 }
        );
    }

    const ruc = (empresa?.ruc ?? '').replace(/[^0-9]/g, '');
    const tipoDoc = nota.tipoDoc.trim().replace(/[^0-9]/g, '') || '07';
    const serie = nota.serie.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
    const numero = nota.numero.trim().replace(/[^A-Za-z0-9]/g, '');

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

