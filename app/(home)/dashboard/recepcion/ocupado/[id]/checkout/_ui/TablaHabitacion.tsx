'use client';

import formatPrice from '@/lib/format-price';
import { usePreOrderStore } from '@/store/preOrderStore';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { addToast } from '@heroui/react';
import { Hospedaje } from '@/interfaces';
import {
    CreditCardIcon,
    ArrowDownIcon,
} from '@heroicons/react/24/outline';

interface TablaHabitacionProps {
    estadia: Hospedaje;
}

const getStatusBadgeClasses = (estado: string | null) => {
    const normalized = (estado || 'activo').toLowerCase();
    if (normalized === 'pendiente') {
        return 'bg-amber-50 text-amber-900 border-amber-200';
    }
    if (normalized === 'anulado' || normalized === 'cancelado') {
        return 'bg-rose-50 text-rose-950 border-rose-200';
    }
    return 'bg-emerald-50 text-emerald-950 border-emerald-200';
};

const TablaHabitacion = ({ estadia }: TablaHabitacionProps) => {
    const {
        dataRoom,
        setDataExtra,
        setOpen,
        setDataToProcess,
        setTotalPayment,
        setIsRoom,
        dataExtra,
        fee,
    } = usePreOrderStore();
    const checkbox = useRef<HTMLInputElement>(null);
    const [checked, setChecked] = useState(false);
    const [subtotal, setSubtotal] = useState<number>(0);
    const [subtotalSinIgv, setSubtotalSinIgv] = useState<number>(0);
    const [total, setTotal] = useState<number>(0);
    const [selectedPeople, setSelectedPeople] = useState<number[]>([]);

    useEffect(() => {
        const totalSum = dataRoom.reduce((acc, data) => acc + data.total!, 0);
        const adelanto = (estadia.adelanto as number) || 0;
        const montoBase = Number(((totalSum - adelanto) / 1.18).toFixed(2));
        const igv = totalSum - Number(montoBase);
        setSubtotal(Number(montoBase));
        setSubtotalSinIgv(igv);
        setTotal(totalSum - adelanto);
    }, [dataRoom, estadia.adelanto]);

    useLayoutEffect(() => {
        if (selectedPeople.length === 0) {
            setChecked(false);
            if (checkbox.current) {
                checkbox.current.indeterminate = false;
            }
            return;
        }
        if (selectedPeople.length === 1 && dataRoom.length === 1) {
            setChecked(true);
            if (checkbox.current) {
                checkbox.current.indeterminate = false;
            }
            return;
        }
        const isIndeterminate =
            selectedPeople.length > 0 && selectedPeople.length < dataRoom.length;
        setChecked(selectedPeople.length === dataRoom.length);
        if (checkbox.current) {
            checkbox.current.indeterminate = isIndeterminate;
        }
    }, [selectedPeople, dataRoom.length]);

    function toggleAll() {
        setSelectedPeople(checked ? [] : dataRoom.map((room) => room.id));
        setChecked(!checked);
    }

    const handlePayRoom = () => {
        if (dataExtra.length > 0) {
            addToast({
                title: 'Atención: Adicionales pendientes',
                description:
                    'Para hacer Checkout a la habitación, primero debe procesar o cancelar los adicionales.',
                color: 'warning',
            });
            return;
        }
        setOpen(true);
        setDataToProcess(dataRoom);
        setTotalPayment(total);
        setIsRoom(true);
    };

    const handleMoveToExtras = () => {
        if (selectedPeople.includes(0)) {
            addToast({
                title: 'Acción no permitida',
                description: 'No se puede mover el cargo principal de hospedaje.',
                color: 'warning',
            });
            return;
        }
        setDataExtra(selectedPeople);
        setSelectedPeople([]);
        setChecked(false);
    };

    return (
        <section className="rounded-lg border border-zinc-200 bg-white overflow-hidden">
            {/* Section Header */}
            <div className="px-5 py-4 bg-zinc-50/70 border-b border-zinc-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-base font-semibold text-zinc-950">
                            Cuenta de hospedaje
                        </h2>
                        <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium bg-white text-zinc-700 border border-zinc-200 tabular-nums">
                            {dataRoom.length} {dataRoom.length === 1 ? 'ítem' : 'ítems'}
                        </span>
                    </div>
                    <p className="text-xs text-zinc-600 mt-0.5">
                        Desglose de costos de alojamiento por noches y tarifa pactada.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={handlePayRoom}
                    className="inline-flex items-center justify-center gap-2 h-9 px-4 rounded-md bg-zinc-900 hover:bg-zinc-800 text-white text-sm font-medium transition-colors cursor-pointer shrink-0"
                >
                    <CreditCardIcon className="size-4" />
                    <span>Pagar hospedaje</span>
                </button>
            </div>

            {/* Selection Action Bar */}
            {selectedPeople.length > 0 && (
                <div className="px-5 py-2.5 bg-zinc-50 border-b border-zinc-200 flex flex-wrap items-center justify-between gap-3">
                    <span className="text-xs font-medium text-zinc-700 tabular-nums">
                        {selectedPeople.length}{' '}
                        {selectedPeople.length === 1 ? 'ítem seleccionado' : 'ítems seleccionados'}
                    </span>
                    <button
                        type="button"
                        onClick={handleMoveToExtras}
                        className="inline-flex items-center gap-1.5 h-8 px-3 rounded-md bg-white hover:bg-zinc-100 text-zinc-900 border border-zinc-300 text-xs font-medium transition-colors cursor-pointer"
                    >
                        <ArrowDownIcon className="size-3.5" />
                        <span>Mover a adicionales</span>
                    </button>
                </div>
            )}

            {/* Table */}
            <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="border-b border-zinc-200 text-xs font-medium text-zinc-600">
                            <th className="py-3 px-4 w-11 text-center">
                                <input
                                    type="checkbox"
                                    ref={checkbox}
                                    checked={checked}
                                    onChange={toggleAll}
                                    aria-label="Seleccionar todos los cargos de hospedaje"
                                    className="size-4 rounded border-zinc-300 accent-zinc-900 cursor-pointer"
                                />
                            </th>
                            <th className="py-3 px-4">Detalle</th>
                            <th className="py-3 px-4">Fecha</th>
                            <th className="py-3 px-4 text-center">Estado</th>
                            <th className="py-3 px-4 text-right">Precio/Unid.</th>
                            <th className="py-3 px-4 text-center">Cant.</th>
                            <th className="py-3 px-4">Resumen</th>
                            <th className="py-3 px-4 text-right">Total</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-100 text-sm text-zinc-700">
                        {dataRoom.map((room) => (
                            <tr
                                key={room.id}
                                className="hover:bg-zinc-50/80 transition-colors"
                            >
                                <td className="py-3.5 px-4 text-center">
                                    <input
                                        type="checkbox"
                                        value={room.id}
                                        checked={selectedPeople.includes(room.id)}
                                        onChange={(e) =>
                                            setSelectedPeople(
                                                e.target.checked
                                                    ? [...selectedPeople, room.id]
                                                    : selectedPeople.filter((p) => p !== room.id)
                                            )
                                        }
                                        aria-label={`Seleccionar ${room.nombre}`}
                                        className="size-4 rounded border-zinc-300 accent-zinc-900 cursor-pointer"
                                    />
                                </td>
                                <td className="py-3.5 px-4 font-medium text-zinc-950">
                                    {room.nombre}
                                </td>
                                <td className="py-3.5 px-4 text-xs text-zinc-600 tabular-nums whitespace-nowrap">
                                    {room.fecha}
                                </td>
                                <td className="py-3.5 px-4 text-center">
                                    <span
                                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border capitalize ${getStatusBadgeClasses(
                                            room.estado
                                        )}`}
                                    >
                                        {room.estado || 'activo'}
                                    </span>
                                </td>
                                <td className="py-3.5 px-4 text-right tabular-nums text-zinc-700 whitespace-nowrap">
                                    {formatPrice(room.id === 0 ? estadia.precioAcordado : room.precioUnidad)}
                                </td>
                                <td className="py-3.5 px-4 text-center tabular-nums font-medium text-zinc-900">
                                    {room.cantidad}
                                </td>
                                <td
                                    className="py-3.5 px-4 text-xs text-zinc-600 truncate max-w-[200px]"
                                    title={room.resumen}
                                >
                                    {room.resumen}
                                </td>
                                <td className="py-3.5 px-4 text-right tabular-nums font-semibold text-zinc-950 whitespace-nowrap">
                                    {formatPrice(Number(room.total))}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                    <tfoot className="border-t border-zinc-200 bg-zinc-50/50 text-xs">
                        {Number(estadia.adelanto) > 0 && (
                            <tr>
                                <td colSpan={7} className="pt-3.5 pb-1 px-4 text-right font-medium text-zinc-600">
                                    Adelantos abonados
                                </td>
                                <td className="pt-3.5 pb-1 px-4 text-right tabular-nums font-semibold text-emerald-800 whitespace-nowrap">
                                    -{formatPrice(Number(estadia.adelanto))}
                                </td>
                            </tr>
                        )}
                        {Number(fee) > 0 && (
                            <tr>
                                <td colSpan={7} className="py-1 px-4 text-right font-medium text-zinc-600">
                                    Fee (extensión de estancia)
                                </td>
                                <td className="py-1 px-4 text-right tabular-nums font-semibold text-amber-900 whitespace-nowrap">
                                    +{formatPrice(Number(fee))}
                                </td>
                            </tr>
                        )}
                        <tr>
                            <td
                                colSpan={7}
                                className={`${
                                    Number(estadia.adelanto) > 0 || Number(fee) > 0 ? 'py-1' : 'pt-3.5 pb-1'
                                } px-4 text-right font-medium text-zinc-600`}
                            >
                                Subtotal (base imponible)
                            </td>
                            <td
                                className={`${
                                    Number(estadia.adelanto) > 0 || Number(fee) > 0 ? 'py-1' : 'pt-3.5 pb-1'
                                } px-4 text-right tabular-nums text-zinc-700 whitespace-nowrap`}
                            >
                                {formatPrice(subtotal)}
                            </td>
                        </tr>
                        <tr>
                            <td colSpan={7} className="pt-1 pb-3 px-4 text-right font-medium text-zinc-600">
                                IGV (18%)
                            </td>
                            <td className="pt-1 pb-3 px-4 text-right tabular-nums text-zinc-700 whitespace-nowrap">
                                {formatPrice(subtotalSinIgv)}
                            </td>
                        </tr>
                        <tr className="border-t border-zinc-200 bg-zinc-50/80">
                            <td colSpan={7} className="py-3.5 px-4 font-semibold text-right text-sm text-zinc-950">
                                Total alojamiento neto
                            </td>
                            <td className="py-3.5 px-4 font-bold text-right text-base tabular-nums text-zinc-950 whitespace-nowrap">
                                {formatPrice(total)}
                            </td>
                        </tr>
                    </tfoot>
                </table>
            </div>
        </section>
    );
};

export default TablaHabitacion;
