'use client';

import Link from "next/link";
import TablaProducto from "./TablaProducto";
import TablaHabitacion from "./TablaHabitacion";
import ModalCheckoutPayment from "./ModalCheckoutPayment";
import {
    AdelantoRoom,
    Adicional,
    Habitacion,
    Hospedaje,
    Recojo,
    TipoComprobante,
    TipoDocumento,
    TipoPago,
} from "@/interfaces";
import { usePreOrderStore } from "@/store/preOrderStore";
import { useEffect, useState } from "react";
import formatPrice from "@/lib/format-price";
import { ArrowLeftIcon } from "@heroicons/react/24/outline";

export interface DataNormalizada {
    id: number;
    realId: string;
    nombre: string;
    fecha: string;
    estado: string | null;
    precioUnidad: number;
    total: number | null;
    cantidad: number;
    resumen: string;
    isHospedaje: boolean;
    imagen: string | null;
    isRecojo: boolean;
}

interface TableProOrderProps {
    habitacion: Habitacion;
    extrasHabitacion: Adicional[];
    estadia: Hospedaje;
    tiposDePago: TipoPago[];
    tiposDocumento: TipoDocumento[];
    adelantos: AdelantoRoom[];
    tipoComprobante: TipoComprobante[];
    recojo?: Recojo;
}

const TablePreorder = ({
    habitacion,
    extrasHabitacion,
    estadia,
    tiposDePago,
    tiposDocumento,
    tipoComprobante,
    recojo,
}: TableProOrderProps) => {
    const { setInitalDataRoom, setInitialDataExtra, handleFee } = usePreOrderStore();
    const [goblaTotal, setGoblaTotal] = useState(0);

    function getDaysBetweenDates(date1: Date, date2: Date) {
        const ONE_DAY_MS = 1000 * 60 * 60 * 24;
        const start = new Date(date1);
        start.setHours(0, 0, 0, 0);
        const end = new Date(date2);
        end.setHours(0, 0, 0, 0);
        const differenceMs = Math.abs(end.getTime() - start.getTime());
        return Math.round(differenceMs / ONE_DAY_MS);
    }

    useEffect(() => {
        const total = extrasHabitacion.reduce((acc, data) => acc + data.total!, 0);
        setGoblaTotal(() => total + estadia.pago);
    }, [extrasHabitacion, estadia.pago]);

    const calculateExtraFee = (fechaSalida: Date): number => {
        const horaSalida = fechaSalida.getHours();
        const actuallTime = new Date().getHours();
        if (horaSalida > actuallTime) {
            return 0;
        }

        if (horaSalida + 1 < actuallTime) {
            handleFee(Number((estadia.precioAcordado / 2).toFixed(2)));
            return Number((estadia.precioAcordado / 2).toFixed(2));
        }

        return 0;
    };

    useEffect(() => {
        const habitacionNormalizada: DataNormalizada[] = [
            {
                id: 0,
                realId: habitacion.id,
                nombre: habitacion.nombre!,
                fecha: new Date(estadia.fechaEntrada).toLocaleString(),
                estado: estadia.estadoPago,
                precioUnidad: estadia.precioAcordado,
                total:
                    estadia.pago +
                    calculateExtraFee(estadia.fechaSalida),
                cantidad: getDaysBetweenDates(
                    new Date(estadia.fechaEntrada),
                    new Date(estadia.fechaSalida)
                ),
                resumen: estadia.observation || 'Sin observación',
                isHospedaje: true,
                imagen: habitacion.tipoHabitacion.imagen,
                isRecojo: false,
            },
        ];

        const extrasNormalizados = extrasHabitacion.map((extra, i) => ({
            id: +i + 1,
            realId: extra.id,
            nombre: extra.producto.nombre,
            fecha: extra.createdAt ? new Date(extra.createdAt).toLocaleString() : '',
            estado: extra.isPaid ? 'pagado' : 'pendiente',
            precioUnidad: extra.producto.precioTurista,
            total: extra.total,
            cantidad: extra.cantidad,
            resumen: extra.observacion || 'Sin observación',
            isHospedaje: false,
            imagen: extra.producto.imagen,
            isRecojo: false,
        }));

        if (recojo) {
            extrasNormalizados.push({
                id: extrasNormalizados.length + 1,
                realId: recojo.id,
                nombre: recojo.esSoloTraslado
                    ? 'Traslado'
                    : !recojo.esSoloTraslado && !recojo.traslado
                        ? 'Recojo'
                        : 'Recojo y traslado',
                fecha: new Date(recojo.hora).toLocaleString(),
                estado: recojo.isPaid ? 'pagado' : 'pendiente',
                precioUnidad: recojo.precio,
                total: recojo.precio,
                cantidad: 1,
                resumen: recojo.observacion || 'Sin observación',
                isHospedaje: false,
                imagen: '',
                isRecojo: true,
            });
        }

        setInitialDataExtra(extrasNormalizados);
        setInitalDataRoom(habitacionNormalizada);
    }, []);

    const adelantoTotal = Number(estadia.adelanto || 0);
    const saldoPendiente = goblaTotal - adelantoTotal;

    return (
        <div className="flex flex-col gap-6 max-w-7xl mx-auto w-full pb-12">
            <ModalCheckoutPayment
                tiposDePago={tiposDePago}
                tiposDocumento={tiposDocumento}
                idRoom={habitacion.id}
                tipoComprobante={tipoComprobante}
            />

            {/* Header Section */}
            <header className="flex flex-col gap-4">
                <div>
                    <Link
                        href={`/dashboard/recepcion/ocupado/${habitacion.id}`}
                        className="inline-flex items-center gap-1.5 text-sm font-medium text-zinc-600 hover:text-zinc-950 transition-colors"
                    >
                        <ArrowLeftIcon className="size-4" />
                        <span>Volver a habitación N° {habitacion.numero}</span>
                    </Link>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-zinc-200">
                    <div className="flex flex-col gap-1">
                        <div className="flex flex-wrap items-center gap-2.5">
                            <h1 className="text-2xl font-semibold tracking-tight text-zinc-950">
                                Pre-cuenta habitación N° {habitacion.numero}
                            </h1>
                            {habitacion.tipoHabitacion?.nombre && (
                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-zinc-100 text-zinc-800 border border-zinc-200">
                                    {habitacion.tipoHabitacion.nombre}
                                </span>
                            )}
                        </div>
                        <p className="text-sm text-zinc-600">
                            Verifique los cargos acumulados, adelantos abonados y liquide el saldo neto pendiente para completar el checkout.
                        </p>
                    </div>

                    <span
                        className={`inline-flex items-center self-start sm:self-auto px-3 py-1 rounded-full text-xs font-medium border ${saldoPendiente <= 0
                            ? 'bg-emerald-50 text-emerald-950 border-emerald-200'
                            : 'bg-amber-50 text-amber-900 border-amber-200'
                            }`}
                    >
                        {saldoPendiente <= 0 ? 'Saldo cubierto' : 'Pendiente de liquidación'}
                    </span>
                </div>
            </header>

            {/* Divided Financial Summary Strip */}
            <section
                aria-label="Resumen financiero de pre-cuenta"
                className="rounded-lg border border-zinc-200 bg-white overflow-hidden grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-zinc-200"
            >
                <div className="p-5 flex flex-col justify-between gap-1">
                    <span className="text-xs font-medium text-zinc-600">
                        Deuda generada
                    </span>
                    <span className="text-2xl font-semibold text-zinc-950 tabular-nums tracking-tight mt-1">
                        {formatPrice(goblaTotal)}
                    </span>
                    <span className="text-xs text-zinc-600">
                        Hospedaje y adicionales
                    </span>
                </div>

                <div className="p-5 flex flex-col justify-between gap-1">
                    <span className="text-xs font-medium text-zinc-600">
                        Adelantos abonados
                    </span>
                    <span
                        className={`text-2xl font-semibold tabular-nums tracking-tight mt-1 ${adelantoTotal > 0 ? 'text-emerald-800' : 'text-zinc-950'
                            }`}
                    >
                        {adelantoTotal > 0 ? `-${formatPrice(adelantoTotal)}` : formatPrice(0)}
                    </span>
                    <span className="text-xs text-zinc-600">
                        Pagos parciales aplicados a cuenta
                    </span>
                </div>

                <div className="p-5 bg-zinc-50/70 flex flex-col justify-between gap-1">
                    <span className="text-xs font-medium text-zinc-700">
                        Saldo neto pendiente
                    </span>
                    <span
                        className={`text-2xl sm:text-3xl font-bold tabular-nums tracking-tight mt-0.5 ${saldoPendiente > 0 ? 'text-zinc-950' : 'text-emerald-800'
                            }`}
                    >
                        {formatPrice(saldoPendiente)}
                    </span>
                    <span className="text-xs text-zinc-600">
                        Monto final requerido para checkout
                    </span>
                </div>
            </section>

            {/* Tables Container */}
            <div className="flex flex-col gap-6">
                <TablaHabitacion estadia={estadia} />
                <TablaProducto />
            </div>
        </div>
    );
};

export default TablePreorder;
