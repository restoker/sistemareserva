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
}

export interface GetCajaMensualResult {
    ok: boolean;
    msg: string;
    data: DatosDiaCaja[] | null;
}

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
            });
        }

        // Process a generic record
        const processRecord = (
            dia: number,
            monto: number,
            tipoPagoNombre: string | undefined,
            comprobante: any
        ) => {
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

        // Process alquileres
        alquileresDelMes.forEach((alq) => {
            const dia = getDia(alq.createdAt);
            if (dia === 0) return;
            processRecord(dia, Number(alq.recivio) || 0, alq.tipoPago?.nombre, alq.comprobantePago);
        });

        // Process ventas
        ventasDelMes.forEach((v) => {
            const dia = getDia(v.createdAt);
            if (dia === 0) return;
            const total = v.productoVenta?.reduce((sum: number, pv: any) => sum + (Number(pv.precio) * Number(pv.cantidad)), 0) || 0;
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

        return {
            ok: true,
            msg: 'Datos mensuales obtenidos exitosamente',
            data: result,
        };
    } catch (error) {
        console.error('Error in getCajaMensualAction:', error);
        return {
            ok: false,
            msg: 'Error al obtener los datos del reporte mensual de caja',
            data: null,
        };
    }
};
