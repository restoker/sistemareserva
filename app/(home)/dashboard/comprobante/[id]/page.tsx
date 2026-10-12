import db from "@/server";
import { notFound, redirect } from "next/navigation";
import { ComprobanteDetalle } from "./_ui/ComprobanteDetalle";

export default async function ComprobanteIdPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;

    const comprobanteId = id ? Number(id) : undefined;

    if (!comprobanteId || isNaN(comprobanteId)) {
        notFound();
    }

    const comprobante = await db.query.comprobantePago.findFirst({
        where: (comprobantePago, { eq }) => eq(comprobantePago.id, comprobanteId),
        with: {
            tipoComprobantePago: true,
        },
    });

    if (!comprobante) {
        notFound();
    }

    const empresa = await db.query.empresa.findFirst();

    // Buscar reserva asociada si existe
    const reserva = await db.query.reserva.findFirst({
        where: (reserva, { eq }) => eq(reserva.comprobantePagoId, comprobanteId),
        with: {
            clienteReservante: true,
            habitacion: true,
            tipoPago: true,
            userReservante: true,
            recojo: true,
        },
    });

    // Buscar venta asociada si existe
    const venta = await db.query.venta.findFirst({
        where: (venta, { eq }) => eq(venta.comprobantePagoId, comprobanteId),
        with: {
            productoVenta: {
                with: {
                    producto: true,
                },
            },
            adicional: {
                with: {
                    producto: true,
                },
            },
            tipoDePago: true,
            user: true,
        },
    });

    return (
        <ComprobanteDetalle
            comprobante={comprobante}
            empresa={empresa ?? null}
            reserva={reserva ?? null}
            venta={venta ?? null}
        />
    );
}