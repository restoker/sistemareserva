'use server';

import db from "@/server";
import { and, gte, lte, eq } from "drizzle-orm";
import {
    ingreso,
    habitacionAlquiler,
    venta,
    recojo,
    comprobantePago,
    tipoComprobantePago,
} from "@/server/schema";

export interface DatosDiaCaja {
    dia: number; // 1-31
    fecha: string; // YYYY-MM-DD
    tarjeta: number;
    yapePlin: number;
    efectivoConComprobante: number; // efectivo con boleta o factura
    sumaBolFact: number; // suma boleta + factura (todos los métodos de pago)
    bcp: number; // efectivo pagado via BCP con boleta o factura
    efectivoSinComprobante: number; // efectivo sin boleta ni factura
    totalDia: number;
    faltaPagar: number; // alquileres y ventas pendientes (NO se suma a totalDia)
}

export interface PendienteMensualItem {
    id: string;
    tipo: 'alquiler' | 'venta';
    dia: number;
    fecha: string;
    detalle: string;
    monto: number;
}

export interface ResumenFaltaPagarMensual {
    alquileresTotal: number;
    cantAlquileres: number;
    ventasTotal: number;
    cantVentas: number;
    totalPendiente: number;
    cantTotal: number;
    items: PendienteMensualItem[];
}

export interface GetCajaMensualResult {
    ok: boolean;
    msg: string;
    data: DatosDiaCaja[] | null;
    faltaPagar?: ResumenFaltaPagarMensual | null;
}

const isFaltaPagarNombre = (nombre?: string | null) =>
    nombre?.trim().toLowerCase() === 'falta pagar';

export const getCajaMensualAction = async ({
    month,
    year,
}: {
    month: number; // 1-12
    year: number;
}): Promise<GetCajaMensualResult> => {
    try {
        // Determine the number of days in the month
        const daysInMonth = new Date(year, month, 0).getDate();

        // Full month range
        const mesInicio = new Date(year, month - 1, 1, 0, 0, 0, 0);
        const mesFin = new Date(year, month - 1, daysInMonth, 23, 59, 59, 999);

        // 1. Fetch all ingresos of the month with tipoPago & comprobantePago → tipoComprobantePago
        const ingresosDelMes = await db.query.ingreso.findMany({
            where: (ing, { and, gte, lte }) => and(
                gte(ing.createdAt, mesInicio),
                lte(ing.createdAt, mesFin)
            ),
            with: {
                tipoPago: { columns: { id: true, nombre: true } },
                comprobantePago: {
                    columns: { id: true, monto: true },
                    with: {
                        tipoComprobantePago: {
                            columns: { id: true, nombre: true },
                        },
                    },
                },
            },
        });

        // 2. Fetch all alquileres (checkout) of the month
        const alquileresDelMes = await db.query.habitacionAlquiler.findMany({
            where: (alq, { and, gte, lte }) => and(
                gte(alq.createdAt, mesInicio),
                lte(alq.createdAt, mesFin)
            ),
            with: {
                tipoPago: { columns: { id: true, nombre: true } },
                comprobantePago: {
                    columns: { id: true, monto: true },
                    with: {
                        tipoComprobantePago: {
                            columns: { id: true, nombre: true },
                        },
                    },
                },
            },
        });

        // 3. Fetch all ventas of the month
        const ventasDelMes = await db.query.venta.findMany({
            where: (v, { and, gte, lte, eq }) => and(
                gte(v.createdAt, mesInicio),
                lte(v.createdAt, mesFin),
                eq(v.isTemporal, false)
            ),
            with: {
                tipoDePago: { columns: { id: true, nombre: true } },
                comprobantePago: {
                    columns: { id: true, monto: true },
                    with: {
                        tipoComprobantePago: {
                            columns: { id: true, nombre: true },
                        },
                    },
                },
                productoVenta: {
                    columns: { precio: true, cantidad: true },
                },
            },
        });

        // 4. Fetch all recojos of the month
        const recojosDelMes = await db.query.recojo.findMany({
            where: (rec, { and, gte, lte }) => and(
                gte(rec.createdAt, mesInicio),
                lte(rec.createdAt, mesFin)
            ),
            with: {
                tipoPagoRecojo: { columns: { id: true, nombre: true } },
            },
        });

        // Helper to get day of month from a Date
        const getDia = (date: Date | string | null): number => {
            if (!date) return 0;
            const d = new Date(date);
            return d.getDate();
        };

        // Helper to check payment method
        const isTarjeta = (nombre: string | undefined) => {
            if (!nombre) return false;
            const lower = nombre.toLowerCase();
            return lower.includes('tarjeta') || lower.includes('card') || lower.includes('pos');
        };

        const isYapePlin = (nombre: string | undefined) => {
            if (!nombre) return false;
            const lower = nombre.toLowerCase();
            return lower.includes('yape') || lower.includes('plin');
        };

        const isEfectivo = (nombre: string | undefined) => {
            if (!nombre) return false;
            const lower = nombre.toLowerCase();
            return lower.includes('efectivo') || lower.includes('cash');
        };

        const isDeposito = (nombre: string | undefined) => {
            if (!nombre) return false;
            const lower = nombre.toLowerCase();
            return lower.includes('deposito') || lower.includes('depósito') || lower.includes('bcp') || lower.includes('transferencia');
        };

        // Helper to check if comprobante is boleta or factura
        const isBolFact = (comprobante: any): boolean => {
            if (!comprobante?.tipoComprobantePago) return false;
            const nombre = comprobante.tipoComprobantePago.nombre?.toLowerCase() || '';
            return nombre.includes('boleta') || nombre.includes('factura');
        };

        // Initialize days array
        const diasData: Map<number, DatosDiaCaja> = new Map();
        for (let d = 1; d <= daysInMonth; d++) {
            const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
            diasData.set(d, {
                dia: d,
                fecha: dateStr,
                tarjeta: 0,
                yapePlin: 0,
                efectivoConComprobante: 0,
                sumaBolFact: 0,
                bcp: 0,
                efectivoSinComprobante: 0,
                totalDia: 0,
                faltaPagar: 0,
            });
        }

        // Track alquileres and ventas with "Falta pagar" separately
        let alquileresFaltaPagarTotal = 0;
        let cantAlquileresFaltaPagar = 0;
        let ventasFaltaPagarTotal = 0;
        let cantVentasFaltaPagar = 0;
        const pendientesItems: PendienteMensualItem[] = [];

        // Process a generic paid record (excludes "Falta pagar")
        const processRecord = (
            dia: number,
            monto: number,
            tipoPagoNombre: string | undefined,
            comprobante: any
        ) => {
            if (isFaltaPagarNombre(tipoPagoNombre)) return;
            const dayData = diasData.get(dia);
            if (!dayData) return;

            const hasBolFact = isBolFact(comprobante);

            if (isTarjeta(tipoPagoNombre)) {
                dayData.tarjeta += monto;
            } else if (isYapePlin(tipoPagoNombre)) {
                dayData.yapePlin += monto;
            } else if (isDeposito(tipoPagoNombre)) {
                // BCP / depósito con boleta o factura
                if (hasBolFact) {
                    dayData.bcp += monto;
                }
            } else if (isEfectivo(tipoPagoNombre)) {
                if (hasBolFact) {
                    dayData.efectivoConComprobante += monto;
                } else {
                    dayData.efectivoSinComprobante += monto;
                }
            } else {
                // Fallback: consider as efectivo sin comprobante
                if (hasBolFact) {
                    dayData.efectivoConComprobante += monto;
                } else {
                    dayData.efectivoSinComprobante += monto;
                }
            }

            // Sumar a boleta/factura total si aplica
            if (hasBolFact) {
                dayData.sumaBolFact += monto;
            }

            dayData.totalDia += monto;
        };

        // Process ingresos
        ingresosDelMes.forEach((ing) => {
            if (ing.estado === 'anulado') return;
            const dia = getDia(ing.createdAt);
            if (dia === 0) return;
            processRecord(dia, Number(ing.monto) || 0, ing.tipoPago?.nombre, ing.comprobantePago);
        });

        // Process alquileres (separating "Falta pagar")
        alquileresDelMes.forEach((alq) => {
            const dia = getDia(alq.createdAt);
            if (dia === 0) return;
            if (isFaltaPagarNombre(alq.tipoPago?.nombre)) {
                const montoPendiente =
                    Number(alq.recivio || 0) > 0
                        ? Number(alq.recivio)
                        : Math.max(0, Number(alq.total || 0) - Number(alq.descuento || 0)) ||
                          Number(alq.total || 0);
                const dayData = diasData.get(dia);
                if (dayData) dayData.faltaPagar += montoPendiente;
                alquileresFaltaPagarTotal += montoPendiente;
                cantAlquileresFaltaPagar += 1;
                pendientesItems.push({
                    id: `alq-${alq.id}`,
                    tipo: 'alquiler',
                    dia,
                    fecha:
                        dayData?.fecha ||
                        `${year}-${String(month).padStart(2, '0')}-${String(dia).padStart(2, '0')}`,
                    detalle: 'Liquidación de habitación (Falta pagar)',
                    monto: montoPendiente,
                });
                return;
            }
            processRecord(dia, Number(alq.recivio) || 0, alq.tipoPago?.nombre, alq.comprobantePago);
        });

        // Process ventas (separating "Falta pagar")
        ventasDelMes.forEach((v) => {
            const dia = getDia(v.createdAt);
            if (dia === 0) return;
            const montoComprobante = Number(v.comprobantePago?.monto ?? 0);
            const totalProductos =
                v.productoVenta?.reduce(
                    (sum: number, pv: any) => sum + Number(pv.precio) * Number(pv.cantidad),
                    0
                ) || 0;
            const total = montoComprobante > 0 ? montoComprobante : totalProductos;

            if (isFaltaPagarNombre(v.tipoDePago?.nombre)) {
                const dayData = diasData.get(dia);
                if (dayData) dayData.faltaPagar += total;
                ventasFaltaPagarTotal += total;
                cantVentasFaltaPagar += 1;
                pendientesItems.push({
                    id: `venta-${v.id}`,
                    tipo: 'venta',
                    dia,
                    fecha:
                        dayData?.fecha ||
                        `${year}-${String(month).padStart(2, '0')}-${String(dia).padStart(2, '0')}`,
                    detalle: v.cliente || 'Cliente general',
                    monto: total,
                });
                return;
            }
            processRecord(dia, total, v.tipoDePago?.nombre, v.comprobantePago);
        });

        // Process recojos
        recojosDelMes.forEach((rec) => {
            const dia = getDia(rec.createdAt);
            if (dia === 0) return;
            // Recojos typically don't have comprobante
            processRecord(dia, Number(rec.precio) || 0, rec.tipoPagoRecojo?.nombre, null);
        });

        const result = Array.from(diasData.values()).sort((a, b) => a.dia - b.dia);
        pendientesItems.sort((a, b) => b.dia - a.dia);

        return {
            ok: true,
            msg: 'Datos mensuales obtenidos exitosamente',
            data: result,
            faltaPagar: {
                alquileresTotal: alquileresFaltaPagarTotal,
                cantAlquileres: cantAlquileresFaltaPagar,
                ventasTotal: ventasFaltaPagarTotal,
                cantVentas: cantVentasFaltaPagar,
                totalPendiente: alquileresFaltaPagarTotal + ventasFaltaPagarTotal,
                cantTotal: cantAlquileresFaltaPagar + cantVentasFaltaPagar,
                items: pendientesItems,
            },
        };
    } catch (error) {
        console.error('Error in getCajaMensualAction:', error);
        return {
            ok: false,
            msg: 'Error al obtener los datos del reporte mensual de caja',
            data: null,
            faltaPagar: null,
        };
    }
};
