import formatPrice from '@/lib/format-price';
import { usePreOrderStore } from '@/store/preOrderStore';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import ModalCheckoutPayment from './ModalCheckoutPayment';
import { TipoComprobante, TipoDocumento, TipoPago } from '@/interfaces';
import { Button, Chip } from '@heroui/react';
import {
    ShoppingBagIcon,
    CreditCardIcon,
    ArrowUpIcon,
} from '@heroicons/react/24/outline';

const TablaProducto = ({
    tiposDePago,
    tiposDocumento,
    idRoom,
    tipoComprobante,
}: {
    tiposDePago: TipoPago[];
    tiposDocumento: TipoDocumento[];
    idRoom: string;
    tipoComprobante: TipoComprobante[];
}) => {
    const { dataExtra, setDataRoom, setOpen, setDataToProcess, setTotalPayment } =
        usePreOrderStore();
    const checkbox = useRef<HTMLInputElement>(null);
    const [checked, setChecked] = useState(false);
    const [selectedPeople, setSelectedPeople] = useState<number[]>([]);
    const [subtotal, setSubtotal] = useState<number>(0);
    const [subtotalSinIgv, setSubtotalSinIgv] = useState<number>(0);
    const [total, setTotal] = useState<number>(0);

    useEffect(() => {
        const total = dataExtra.reduce((acc, data) => acc + data.total!, 0);
        const montoBase = Number((total / 1.18).toFixed(2));
        const igv = total - montoBase;
        setSubtotal(montoBase);
        setSubtotalSinIgv(igv);
        setTotal(total);
    }, [dataExtra]);

    useLayoutEffect(() => {
        if (selectedPeople.length === 0) {
            setChecked(false);
            return;
        }
        if (selectedPeople.length === 1) {
            setChecked(true);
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
        <>
            <ModalCheckoutPayment
                tiposDePago={tiposDePago}
                tiposDocumento={tiposDocumento}
                idRoom={idRoom}
                tipoComprobante={tipoComprobante}
            />

            <div className="bg-zinc-900/90 border border-zinc-800 rounded-3xl p-6 md:p-8 shadow-2xl backdrop-blur-xl relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-500/5 rounded-full blur-3xl pointer-events-none" />

                {/* Section Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-zinc-800/80">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 flex items-center justify-center shrink-0">
                            <ShoppingBagIcon className="w-5 h-5" />
                        </div>
                        <div>
                            <h2 className="text-lg font-bold text-zinc-100 flex items-center gap-2">
                                Productos & Servicios Adicionales
                                <Chip
                                    size="sm"
                                    variant="flat"
                                    className="bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 text-[11px] font-semibold"
                                >
                                    {dataExtra.length} Ítem(s)
                                </Chip>
                            </h2>
                            <p className="text-xs text-zinc-400 mt-0.5">
                                Registro de consumo de minibar, recojos, traslados y extras.
                            </p>
                        </div>
                    </div>

                    {dataExtra.length > 0 && (
                        <div className="flex items-center gap-3">
                            <Button
                                size="sm"
                                onPress={() => {
                                    setOpen(true);
                                    setDataToProcess(dataExtra);
                                    setTotalPayment(total);
                                }}
                                startContent={<CreditCardIcon className="w-4 h-4" />}
                                className="bg-cyan-500 hover:bg-cyan-400 text-zinc-950 font-bold text-xs rounded-xl shadow-lg shadow-cyan-500/20 px-4 py-2"
                            >
                                Pagar Adicionales
                            </Button>
                        </div>
                    )}
                </div>

                {/* Selection Floating Action */}
                {selectedPeople.length > 0 && (
                    <div className="mt-4 bg-zinc-950/90 border border-cyan-500/40 p-3 rounded-2xl flex items-center justify-between shadow-xl animate-fade-in">
                        <span className="text-xs font-semibold text-zinc-300">
                            {selectedPeople.length} ítem(s) seleccionado(s)
                        </span>
                        <Button
                            size="sm"
                            onClick={() => {
                                setDataRoom(selectedPeople);
                                setSelectedPeople([]);
                                setChecked(false);
                            }}
                            startContent={<ArrowUpIcon className="w-3.5 h-3.5" />}
                            className="bg-cyan-500/20 text-cyan-400 border border-cyan-500/40 hover:bg-cyan-500/30 text-xs font-bold rounded-xl"
                        >
                            Mover a Hospedaje
                        </Button>
                    </div>
                )}

                {/* Body Content */}
                {dataExtra.length === 0 ? (
                    <div className="flex flex-col items-center justify-center p-10 mt-4 bg-zinc-950/40 border border-zinc-800/80 rounded-2xl text-center gap-3">
                        <div className="w-12 h-12 rounded-xl bg-zinc-800/60 border border-zinc-700/60 text-zinc-400 flex items-center justify-center">
                            <ShoppingBagIcon className="w-6 h-6" />
                        </div>
                        <h3 className="text-sm font-bold text-zinc-300">
                            Sin productos o extras pendientes
                        </h3>
                        <p className="text-xs text-zinc-400 max-w-sm">
                            Esta habitación no tiene consumos adicionales de minibar o servicios pendientes de pago.
                        </p>
                    </div>
                ) : (
                    <div className="mt-6 overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="border-b border-zinc-800 bg-zinc-950/60 text-[11px] font-bold text-zinc-400 uppercase tracking-wider">
                                    <th className="p-3.5 w-12 text-center">
                                        <input
                                            type="checkbox"
                                            ref={checkbox}
                                            checked={checked}
                                            onChange={toggleAll}
                                            className="rounded border-zinc-700 bg-zinc-900 text-cyan-500 focus:ring-cyan-500 cursor-pointer"
                                        />
                                    </th>
                                    <th className="p-3.5">Producto / Servicio</th>
                                    <th className="p-3.5">Fecha</th>
                                    <th className="p-3.5 text-center">Estado</th>
                                    <th className="p-3.5 text-right">Precio/Unid.</th>
                                    <th className="p-3.5 text-center">Cant.</th>
                                    <th className="p-3.5">Observación</th>
                                    <th className="p-3.5 text-right">Total</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-zinc-800/60 text-xs text-zinc-200">
                                {dataExtra.map((person) => (
                                    <tr
                                        key={person.id}
                                        className="hover:bg-zinc-800/40 transition-colors group"
                                    >
                                        <td className="p-3.5 text-center">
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
                                                className="rounded border-zinc-700 bg-zinc-900 text-cyan-500 focus:ring-cyan-500 cursor-pointer"
                                            />
                                        </td>
                                        <td className="p-3.5 font-bold text-zinc-100 group-hover:text-cyan-400 transition-colors">
                                            {person.nombre}
                                        </td>
                                        <td className="p-3.5 text-zinc-400 font-mono text-[11px]">
                                            {person.fecha}
                                        </td>
                                        <td className="p-3.5 text-center">
                                            <span
                                                className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
                                                    person.estado === 'pagado'
                                                        ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                                                        : 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                                                }`}
                                            >
                                                {person.estado || 'pendiente'}
                                            </span>
                                        </td>
                                        <td className="p-3.5 text-right font-mono font-medium text-zinc-300">
                                            {formatPrice(person.precioUnidad)}
                                        </td>
                                        <td className="p-3.5 text-center font-bold text-zinc-200">
                                            {person.cantidad}
                                        </td>
                                        <td className="p-3.5 text-zinc-400 truncate max-w-[180px]">
                                            {person.resumen}
                                        </td>
                                        <td className="p-3.5 text-right font-mono font-bold text-zinc-100">
                                            {formatPrice(Number(person.total))}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                            <tfoot className="border-t-2 border-zinc-800 text-xs">
                                <tr>
                                    <td colSpan={7} className="pt-4 pb-1 text-right font-medium text-zinc-400">
                                        Subtotal Adicionales:
                                    </td>
                                    <td className="pt-4 pb-1 text-right font-mono text-zinc-300">
                                        {formatPrice(subtotal)}
                                    </td>
                                </tr>
                                <tr>
                                    <td colSpan={7} className="py-1 text-right font-medium text-zinc-400">
                                        IGV (18%):
                                    </td>
                                    <td className="py-1 text-right font-mono text-zinc-300">
                                        {formatPrice(subtotalSinIgv)}
                                    </td>
                                </tr>
                                <tr className="border-t border-zinc-800">
                                    <td colSpan={7} className="pt-3 font-extrabold text-right text-sm text-zinc-100">
                                        Total Adicionales Neto:
                                    </td>
                                    <td className="pt-3 font-black text-right text-base font-mono text-cyan-400">
                                        {formatPrice(total)}
                                    </td>
                                </tr>
                            </tfoot>
                        </table>
                    </div>
                )}
            </div>
        </>
    );
};

export default TablaProducto;