'use client';

import TablaProducto from "./TablaProducto";
import TablaHabitacion from "./TablaHabitacion";
import { AdelantoRoom, Adicional, Habitacion, Hospedaje, Recojo, TipoComprobante, TipoDocumento, TipoPago } from "@/interfaces";
import { usePreOrderStore } from "@/store/preOrderStore";
import { useEffect, useState } from "react";
import formatPrice from "@/lib/format-price";
import { Chip } from "@heroui/react";
import {
    ReceiptPercentIcon,
    BanknotesIcon,
    CalculatorIcon,
    ScaleIcon,
    SparklesIcon,
} from "@heroicons/react/24/outline";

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
    adelantos,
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
    }, [extrasHabitacion]);

    const calculateExtraFee = (fechaSalida: Date): number => {
        const horaSalida = fechaSalida.getHours();
        // console.log(hour);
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
            });
        }

        setInitialDataExtra(extrasNormalizados);
        setInitalDataRoom(habitacionNormalizada);
    }, []);

    const saldoPendiente = goblaTotal - (estadia.adelanto || 0);

    return (
        <div className="flex flex-col gap-8 max-w-7xl mx-auto w-full pb-16">
            {/* Header Section */}
            <div className="relative bg-zinc-900/90 border border-zinc-800 p-6 md:p-8 rounded-3xl shadow-2xl backdrop-blur-xl overflow-hidden">
                <div className="absolute -top-24 -right-24 w-72 h-72 bg-lime-500/10 rounded-full blur-3xl pointer-events-none" />
                <div className="absolute -bottom-24 -left-24 w-72 h-72 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

                <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div className="flex flex-col gap-2">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-lime-500/10 border border-lime-500/20 text-lime-400 flex items-center justify-center">
                                <ReceiptPercentIcon className="w-5 h-5" />
                            </div>
                            <div>
                                <span className="text-xs font-semibold text-lime-400 uppercase tracking-widest">
                                    Resumen de Cuenta & Checkout
                                </span>
                                <h1 className="text-2xl md:text-3xl font-extrabold bg-linear-to-r from-lime-300 via-emerald-200 to-teal-300 bg-clip-text text-transparent">
                                    Pre-Cuenta Habitación N° {habitacion.numero}
                                </h1>
                            </div>
                        </div>
                        <p className="text-xs md:text-sm text-zinc-400 font-normal">
                            Verifique los cargos acumulados, adelantos abonados y cancele el saldo neto pendiente para realizar el Checkout.
                        </p>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                        <Chip
                            color="success"
                            variant="shadow"
                            className="bg-lime-500 text-zinc-950 font-bold px-3 py-1 shadow-lg shadow-lime-500/20"
                        >
                            Habitación {habitacion.numero}
                        </Chip>
                    </div>
                </div>

                {/* Financial Summary Metric Pillars */}
                <div className="relative z-10 mt-6 pt-6 border-t border-zinc-800/80 grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {/* Deuda Generada */}
                    <div className="bg-zinc-950/80 border border-zinc-800 p-4 rounded-2xl flex flex-col gap-1 shadow-md">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold text-zinc-400 flex items-center gap-1.5">
                                <CalculatorIcon className="w-4 h-4 text-zinc-500" />
                                Deuda Generada
                            </span>
                            <span className="w-2 h-2 rounded-full bg-zinc-400" />
                        </div>
                        <span className="text-2xl font-black text-zinc-100 font-mono mt-1">
                            {formatPrice(goblaTotal)}
                        </span>
                        <span className="text-[11px] text-zinc-500">Hospedaje + Adicionales</span>
                    </div>

                    {/* Adelantos Registrados */}
                    <div className="bg-zinc-950/80 border border-zinc-800 p-4 rounded-2xl flex flex-col gap-1 shadow-md">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold text-rose-400 flex items-center gap-1.5">
                                <BanknotesIcon className="w-4 h-4 text-rose-400" />
                                Adelantos Abonados
                            </span>
                            <span className="w-2 h-2 rounded-full bg-rose-400" />
                        </div>
                        <span className="text-2xl font-black text-rose-400 font-mono mt-1">
                            -{formatPrice(estadia.adelanto || 0)}
                        </span>
                        <span className="text-[11px] text-zinc-500">Pagos parciales a cuenta</span>
                    </div>

                    {/* Saldo Neto a Pagar */}
                    <div className="bg-emerald-500/10 border border-emerald-500/30 p-4 rounded-2xl flex flex-col gap-1 shadow-lg relative overflow-hidden">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-emerald-400 flex items-center gap-1.5 uppercase tracking-wider">
                                <ScaleIcon className="w-4 h-4 text-emerald-400" />
                                Saldo Neto Pendiente
                            </span>
                            <SparklesIcon className="w-4 h-4 text-emerald-400 animate-pulse" />
                        </div>
                        <span className="text-2xl font-black text-emerald-300 font-mono mt-1">
                            {formatPrice(saldoPendiente)}
                        </span>
                        <span className="text-[11px] text-emerald-400/80 font-medium">Monto final requerido para Checkout</span>
                    </div>
                </div>
            </div>

            {/* Tables Container */}
            <div className="flex flex-col gap-6">
                <TablaHabitacion
                    saldoPendiente={saldoPendiente}
                    estadia={estadia}
                    tipoComprobante={tipoComprobante}
                    idRoom={habitacion.id}
                    tiposDePago={tiposDePago}
                    tiposDocumento={tiposDocumento}
                />
                <TablaProducto
                    tipoComprobante={tipoComprobante}
                    idRoom={habitacion.id}
                    tiposDePago={tiposDePago}
                    tiposDocumento={tiposDocumento}
                />
            </div>
        </div>
    );
};

export default TablePreorder;