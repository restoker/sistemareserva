import formatPrice from '@/lib/format-price';
import { usePreOrderStore } from '@/store/preOrderStore';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { addToast, Button, Chip } from '@heroui/react';
import ModalCheckoutPayment from './ModalCheckoutPayment';
import { Hospedaje, TipoComprobante, TipoDocumento, TipoPago } from '@/interfaces';
import {
    BuildingOfficeIcon,
    CreditCardIcon,
    ArrowDownIcon,
} from '@heroicons/react/24/outline';

interface TablaHabitacionProps {
    tiposDePago: TipoPago[];
    tiposDocumento: TipoDocumento[];
    idRoom: string;
    tipoComprobante: TipoComprobante[];
    estadia: Hospedaje;
    saldoPendiente: number;
}

const TablaHabitacion = ({
    tiposDePago,
    tiposDocumento,
    idRoom,
    tipoComprobante,
    estadia,
    saldoPendiente,
}: TablaHabitacionProps) => {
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
        const total = dataRoom.reduce((acc, data) => acc + data.total!, 0);
        const adelanto = (estadia.adelanto as number) || 0;
        const montoBase = Number(((total - adelanto) / 1.18).toFixed(2));
        const igv = total - Number(montoBase);
        setSubtotal(Number(montoBase));
        setSubtotalSinIgv(igv);
        setTotal(total - adelanto);
    }, [dataRoom, estadia.adelanto]);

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

    // console.log(estadia);

    return (
        <>
            <ModalCheckoutPayment
                tiposDePago={tiposDePago}
                tiposDocumento={tiposDocumento}
                idRoom={idRoom}
                tipoComprobante={tipoComprobante}
            />

            <div className="bg-zinc-900/90 border border-zinc-800 rounded-3xl p-6 md:p-8 shadow-2xl backdrop-blur-xl relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-lime-500/5 rounded-full blur-3xl pointer-events-none" />

                {/* Section Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-zinc-800/80">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-lime-500/10 border border-lime-500/20 text-lime-400 flex items-center justify-center shrink-0">
                            <BuildingOfficeIcon className="w-5 h-5" />
                        </div>
                        <div>
                            <h2 className="text-lg font-bold text-zinc-100 flex items-center gap-2">
                                Cuenta de Hospedaje
                                <Chip
                                    size="sm"
                                    variant="flat"
                                    className="bg-lime-500/10 text-lime-400 border border-lime-500/20 text-[11px] font-semibold"
                                >
                                    {dataRoom.length} Ítem(s)
                                </Chip>
                            </h2>
                            <p className="text-xs text-zinc-400 mt-0.5">
                                Desglose de costos de alojamiento por noches y tarifa pactada.
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        <Button
                            size="sm"
                            onPress={() => {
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
                            }}
                            startContent={<CreditCardIcon className="w-4 h-4" />}
                            className="bg-lime-500 hover:bg-lime-400 text-zinc-950 font-bold text-xs rounded-xl shadow-lg shadow-lime-500/20 px-4 py-2"
                        >
                            Pagar Hospedaje
                        </Button>
                    </div>
                </div>

                {/* Selection Floating Action */}
                {selectedPeople.length > 0 && (
                    <div className="mt-4 bg-zinc-950/90 border border-lime-500/40 p-3 rounded-2xl flex items-center justify-between shadow-xl animate-fade-in">
                        <span className="text-xs font-semibold text-zinc-300">
                            {selectedPeople.length} ítem(s) seleccionado(s)
                        </span>
                        <Button
                            size="sm"
                            onPress={() => {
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
                            }}
                            startContent={<ArrowDownIcon className="w-3.5 h-3.5" />}
                            className="bg-lime-500/20 text-lime-400 border border-lime-500/40 hover:bg-lime-500/30 text-xs font-bold rounded-xl"
                        >
                            Mover a Adicionales
                        </Button>
                    </div>
                )}

                {/* Table */}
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
                                        className="rounded border-zinc-700 bg-zinc-900 text-lime-500 focus:ring-lime-500 cursor-pointer"
                                    />
                                </th>
                                <th className="p-3.5">Detalle</th>
                                <th className="p-3.5">Fecha</th>
                                <th className="p-3.5 text-center">Estado</th>
                                <th className="p-3.5 text-right">Precio/Unid.</th>
                                <th className="p-3.5 text-center">Cant.</th>
                                <th className="p-3.5">Resumen</th>
                                <th className="p-3.5 text-right">Total</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-zinc-800/60 text-xs text-zinc-200">
                            {dataRoom.map((room) => (
                                <tr
                                    key={room.id}
                                    className="hover:bg-zinc-800/40 transition-colors group"
                                >
                                    <td className="p-3.5 text-center">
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
                                            className="rounded border-zinc-700 bg-zinc-900 text-lime-500 focus:ring-lime-500 cursor-pointer"
                                        />
                                    </td>
                                    <td className="p-3.5 font-bold text-zinc-100 group-hover:text-lime-400 transition-colors">
                                        {room.nombre}
                                    </td>
                                    <td className="p-3.5 text-zinc-400 font-mono text-[11px]">
                                        {room.fecha}
                                    </td>
                                    <td className="p-3.5 text-center">
                                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                                            {room.estado || 'activo'}
                                        </span>
                                    </td>
                                    <td className="p-3.5 text-right font-mono font-medium text-zinc-300">
                                        {formatPrice(estadia.precioAcordado)}
                                    </td>
                                    <td className="p-3.5 text-center font-bold text-zinc-200">
                                        {room.cantidad}
                                    </td>
                                    <td className="p-3.5 text-zinc-400 truncate max-w-[180px]">
                                        {room.resumen}
                                    </td>
                                    <td className="p-3.5 text-right font-mono font-bold text-zinc-100">
                                        {formatPrice(Number(room.total))}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                        <tfoot className="border-t-2 border-zinc-800 text-xs">
                            {Number(estadia.adelanto) > 0 && (
                                <tr>
                                    <td colSpan={7} className="pt-4 pb-1 text-right font-medium text-zinc-400">
                                        Adelantos Abonados:
                                    </td>
                                    <td className="pt-4 pb-1 text-right font-mono font-bold text-rose-400">
                                        -{formatPrice(Number(estadia.adelanto))}
                                    </td>
                                </tr>
                            )}
                            {Number(fee) > 0 && (
                                <tr>
                                    <td colSpan={7} className="py-1 text-right font-medium text-zinc-400">
                                        Fee (Extensión de estancia):
                                    </td>
                                    <td className="py-1 text-right font-mono font-bold text-lime-400">
                                        +{formatPrice(Number(fee))}
                                    </td>
                                </tr>
                            )}
                            <tr>
                                <td colSpan={7} className="py-1 text-right font-medium text-zinc-400">
                                    Subtotal (Base Imponible):
                                </td>
                                <td className="py-1 text-right font-mono text-zinc-300">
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
                                    Total Alojamiento Neto:
                                </td>
                                <td className="pt-3 font-black text-right text-base font-mono text-lime-400">
                                    {formatPrice(total)}
                                </td>
                            </tr>
                        </tfoot>
                    </table>
                </div>
            </div>
        </>
    );
};

export default TablaHabitacion;