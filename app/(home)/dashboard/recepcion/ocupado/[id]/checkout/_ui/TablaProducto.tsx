'use client';

import formatPrice from '@/lib/format-price';
import { usePreOrderStore } from '@/store/preOrderStore';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
    ShoppingBagIcon,
    CreditCardIcon,
    ArrowUpIcon,
} from '@heroicons/react/24/outline';

const TablaProducto = () => {
    const { dataExtra, setDataRoom, setOpen, setDataToProcess, setTotalPayment } =
        usePreOrderStore();
    const checkbox = useRef<HTMLInputElement>(null);
    const [checked, setChecked] = useState(false);
    const [selectedPeople, setSelectedPeople] = useState<number[]>([]);
    const [subtotal, setSubtotal] = useState<number>(0);
    const [subtotalSinIgv, setSubtotalSinIgv] = useState<number>(0);
    const [total, setTotal] = useState<number>(0);

    useEffect(() => {
        const totalSum = dataExtra.reduce((acc, data) => acc + data.total!, 0);
        const montoBase = Number((totalSum / 1.18).toFixed(2));
        const igv = totalSum - montoBase;
        setSubtotal(montoBase);
        setSubtotalSinIgv(igv);
        setTotal(totalSum);
    }, [dataExtra]);

    useLayoutEffect(() => {
        if (selectedPeople.length === 0) {
            setChecked(false);
            if (checkbox.current) {
                checkbox.current.indeterminate = false;
            }
            return;
        }
        if (selectedPeople.length === 1 && dataExtra.length === 1) {
            setChecked(true);
            if (checkbox.current) {
                checkbox.current.indeterminate = false;
            }
            return;
        }
        const isIndeterminate =
            selectedPeople.length > 0 && selectedPeople.length < dataExtra.length;
        setChecked(selectedPeople.length === dataExtra.length);
        if (checkbox.current) {
            checkbox.current.indeterminate = isIndeterminate;
        }
    }, [selectedPeople, dataExtra.length]);

    function toggleAll() {
        setSelectedPeople(checked ? [] : dataExtra.map((extra) => extra.id));
        setChecked(!checked);
    }

    return (
        <section className="rounded-lg border border-zinc-200 bg-white overflow-hidden">
            {/* Section Header */}
            <div className="px-5 py-4 bg-zinc-50/70 border-b border-zinc-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-base font-semibold text-zinc-950">
                            Productos y servicios adicionales
                        </h2>
                        <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium bg-white text-zinc-700 border border-zinc-200 tabular-nums">
                            {dataExtra.length} {dataExtra.length === 1 ? 'ítem' : 'ítems'}
                        </span>
                    </div>
                    <p className="text-xs text-zinc-600 mt-0.5">
                        Consumos de minibar, recojos, traslados y servicios adicionales.
                    </p>
                </div>

                {dataExtra.length > 0 && (
                    <button
                        type="button"
                        onClick={() => {
                            setOpen(true);
                            setDataToProcess(dataExtra);
                            setTotalPayment(total);
                        }}
                        className="inline-flex items-center justify-center gap-2 h-9 px-4 rounded-md bg-white hover:bg-zinc-900 hover:text-white hover:border-zinc-900 text-zinc-900 border border-zinc-300 text-sm font-medium transition-colors cursor-pointer shrink-0"
                    >
                        <CreditCardIcon className="size-4" />
                        <span>Pagar adicionales</span>
                    </button>
                )}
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
                        onClick={() => {
                            setDataRoom(selectedPeople);
                            setSelectedPeople([]);
                            setChecked(false);
                        }}
                        className="inline-flex items-center gap-1.5 h-8 px-3 rounded-md bg-white hover:bg-zinc-100 text-zinc-900 border border-zinc-300 text-xs font-medium transition-colors cursor-pointer"
                    >
                        <ArrowUpIcon className="size-3.5" />
                        <span>Mover a hospedaje</span>
                    </button>
                </div>
            )}

            {/* Body Content */}
            {dataExtra.length === 0 ? (
                <div className="flex flex-col items-center justify-center px-6 py-10 text-center gap-1.5">
                    <ShoppingBagIcon className="size-5 text-zinc-400 mb-1" />
                    <h3 className="text-sm font-medium text-zinc-900">
                        Sin productos o extras pendientes
                    </h3>
                    <p className="text-xs text-zinc-600 max-w-sm">
                        Esta habitación no tiene consumos adicionales de minibar o servicios pendientes de pago.
                    </p>
                </div>
            ) : (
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
                                        aria-label="Seleccionar todos los productos y servicios adicionales"
                                        className="size-4 rounded border-zinc-300 accent-zinc-900 cursor-pointer"
                                    />
                                </th>
                                <th className="py-3 px-4">Producto / Servicio</th>
                                <th className="py-3 px-4">Fecha</th>
                                <th className="py-3 px-4 text-center">Estado</th>
                                <th className="py-3 px-4 text-right">Precio/Unid.</th>
                                <th className="py-3 px-4 text-center">Cant.</th>
                                <th className="py-3 px-4">Observación</th>
                                <th className="py-3 px-4 text-right">Total</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-zinc-100 text-sm text-zinc-700">
                            {dataExtra.map((person) => (
                                <tr
                                    key={person.id}
                                    className="hover:bg-zinc-50/80 transition-colors"
                                >
                                    <td className="py-3.5 px-4 text-center">
                                        <input
                                            type="checkbox"
                                            value={person.id}
                                            checked={selectedPeople.includes(person.id)}
                                            onChange={(e) =>
                                                setSelectedPeople(
                                                    e.target.checked
                                                        ? [...selectedPeople, person.id]
                                                        : selectedPeople.filter((p) => p !== person.id)
                                                )
                                            }
                                            aria-label={`Seleccionar ${person.nombre}`}
                                            className="size-4 rounded border-zinc-300 accent-zinc-900 cursor-pointer"
                                        />
                                    </td>
                                    <td className="py-3.5 px-4 font-medium text-zinc-950">
                                        {person.nombre}
                                    </td>
                                    <td className="py-3.5 px-4 text-xs text-zinc-600 tabular-nums whitespace-nowrap">
                                        {person.fecha}
                                    </td>
                                    <td className="py-3.5 px-4 text-center">
                                        <span
                                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border capitalize ${
                                                person.estado === 'pagado'
                                                    ? 'bg-emerald-50 text-emerald-950 border-emerald-200'
                                                    : 'bg-amber-50 text-amber-900 border-amber-200'
                                            }`}
                                        >
                                            {person.estado || 'pendiente'}
                                        </span>
                                    </td>
                                    <td className="py-3.5 px-4 text-right tabular-nums text-zinc-700 whitespace-nowrap">
                                        {formatPrice(person.precioUnidad)}
                                    </td>
                                    <td className="py-3.5 px-4 text-center tabular-nums font-medium text-zinc-900">
                                        {person.cantidad}
                                    </td>
                                    <td
                                        className="py-3.5 px-4 text-xs text-zinc-600 truncate max-w-[200px]"
                                        title={person.resumen}
                                    >
                                        {person.resumen}
                                    </td>
                                    <td className="py-3.5 px-4 text-right tabular-nums font-semibold text-zinc-950 whitespace-nowrap">
                                        {formatPrice(Number(person.total))}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                        <tfoot className="border-t border-zinc-200 bg-zinc-50/50 text-xs">
                            <tr>
                                <td colSpan={7} className="pt-3.5 pb-1 px-4 text-right font-medium text-zinc-600">
                                    Subtotal adicionales
                                </td>
                                <td className="pt-3.5 pb-1 px-4 text-right tabular-nums text-zinc-700 whitespace-nowrap">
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
                                    Total adicionales neto
                                </td>
                                <td className="py-3.5 px-4 font-bold text-right text-base tabular-nums text-zinc-950 whitespace-nowrap">
                                    {formatPrice(total)}
                                </td>
                            </tr>
                        </tfoot>
                    </table>
                </div>
            )}
        </section>
    );
};

export default TablaProducto;
