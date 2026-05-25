import formatPrice from '@/lib/format-price';
import { usePreOrderStore } from '@/store/preOrderStore';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
// import { DataNormalizada } from './TablePreorder';
import { addToast } from '@heroui/react';
import ModalCheckoutPayment from './ModalCheckoutPayment';
import { AdelantoRoom, Hospedaje, TipoComprobante, TipoDocumento, TipoPago } from '@/interfaces';

interface TablaHabitacionProps {
    tiposDePago: TipoPago[];
    tiposDocumento: TipoDocumento[];
    idRoom: string;
    tipoComprobante: TipoComprobante[];
    estadia: Hospedaje;
}

const TablaHabitacion = ({ tiposDePago, tiposDocumento, idRoom, tipoComprobante, estadia }: TablaHabitacionProps) => {
    const { dataRoom, setDataExtra, setOpen, setDataToProcess, setTotalPayment, setIsRoom, dataExtra, fee } = usePreOrderStore();
    const checkbox = useRef<HTMLInputElement>(null);
    const [checked, setChecked] = useState(false);
    const [subtotal, setSubtotal] = useState<number>(0);
    const [subtotalSinIgv, setSubtotalSinIgv] = useState<number>(0);
    const [total, setTotal] = useState<number>(0);
    // const [indeterminate, setIndeterminate] = useState(false);
    const [selectedPeople, setSelectedPeople] = useState<number[]>([]);

    useEffect(() => {
        // calcular el total a pagar
        const total = dataRoom.reduce((acc, data) => acc + data.total!, 0);
        const adelanto = estadia.adelanto as number;
        const montoBase = Number((total - adelanto) / 1.18).toFixed(2);
        const igv = total - Number(montoBase);
        setSubtotal(Number(montoBase));
        setSubtotalSinIgv(igv);
        setTotal(total - adelanto);
    }, [dataRoom])


    useLayoutEffect(() => {

        if (selectedPeople.length === 0) {
            setChecked(false);
            return;
        }
        if (selectedPeople.length === 1) {
            setChecked(true);
            return;
        }
        const isIndeterminate = selectedPeople.length > 0 && selectedPeople.length < dataRoom.length;
        setChecked(selectedPeople.length === dataRoom.length);
        // setIndeterminate(isIndeterminate);
        if (checkbox.current) {
            checkbox.current.indeterminate = isIndeterminate;
        }

    }, [selectedPeople])

    function toggleAll() {
        setSelectedPeople(checked ? [] : dataRoom.map(room => room.id));
        setChecked(!checked);
        // setIndeterminate(false);
    }

    return (
        <>
            <ModalCheckoutPayment tiposDePago={tiposDePago} tiposDocumento={tiposDocumento} idRoom={idRoom} tipoComprobante={tipoComprobante} />
            <div className="px-4 sm:px-6 lg:px-8 mt-10">
                <div className="sm:flex sm:items-center">
                    <div className="sm:flex-auto">
                        <h1 className="text-base font-semibold text-gray-900 dark:text-white">Cuenta reserva</h1>
                        <p className="mt-2 text-sm text-gray-700 dark:text-gray-300">
                            Una lista del costo por noche de la habitacion ocupada.
                        </p>
                    </div>
                    <div className="mt-4 sm:mt-0 sm:ml-16 sm:flex-none">
                        <button
                            type="button"
                            className="block rounded-md bg-lime-600 px-3 py-1.5 text-center text-sm/6 font-semibold text-zinc-950 shadow-xs hover:bg-lime-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime-600 dark:bg-lime-500 dark:hover:bg-lime-400 dark:focus-visible:outline-lime-500"
                            onClick={() => {
                                if (dataExtra.length > 0) {
                                    addToast({
                                        title: 'Primero cancela los adicionales',
                                        description: 'Para hacer Checkout a la habitación, primero debe pagar los adicionales',
                                        color: 'danger',
                                    })
                                    return;
                                }
                                setOpen(true);
                                setDataToProcess(dataRoom);
                                setTotalPayment(total);
                                setIsRoom(true);
                            }}
                        >
                            Pagar
                        </button>
                    </div>
                </div>
                <div className="mt-8 flow-root">
                    <div className="-mx-4 -my-2 overflow-x-auto sm:-mx-6 lg:-mx-8">
                        <div className="inline-block min-w-full py-2 align-middle sm:px-6 lg:px-8">
                            <div className="group/table relative">
                                <div className="absolute top-0 left-14 z-10 hidden h-12 items-center space-x-3 bg-white group-has-checked/table:flex sm:left-12 dark:bg-gray-900">
                                    {selectedPeople.length === 0
                                        ?
                                        null
                                        :
                                        <button
                                            type="button"
                                            className="inline-flex items-center rounded-sm bg-white px-2 py-1 text-sm font-semibold text-gray-900 shadow-xs inset-ring inset-ring-gray-300 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-white dark:bg-white/10 dark:text-white dark:inset-ring-white/10 dark:hover:bg-white/15 dark:disabled:hover:bg-white/10"
                                            onClick={() => {
                                                if (selectedPeople.includes(0)) {
                                                    addToast({
                                                        title: 'Accion no permitida',
                                                        description: 'No puede enviar el hosedaje a productos',
                                                        color: 'warning',
                                                    })
                                                    return;
                                                };
                                                setDataExtra(selectedPeople);
                                                setSelectedPeople([]);
                                                setChecked(false);
                                            }}
                                        //onClick={() => setDataExtra(selectedPeople)}
                                        >
                                            Enviar abajo
                                        </button>}

                                </div>
                                <table className="relative min-w-full table-fixed divide-y divide-gray-300 dark:divide-white/15">
                                    <thead>
                                        <tr>
                                            <th scope="col" className="relative px-7 sm:w-12 sm:px-6">
                                                <div className="group absolute top-1/2 left-4 -mt-2 grid size-4 grid-cols-1">
                                                    <input
                                                        type="checkbox"
                                                        className="col-start-1 row-start-1 appearance-none rounded-sm border border-gray-300 bg-white checked:border-lime-600 checked:bg-lime-600 indeterminate:border-lime-600 indeterminate:bg-lime-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime-600 disabled:border-gray-300 disabled:bg-gray-100 disabled:checked:bg-gray-100 dark:border-white/20 dark:bg-gray-800/50 dark:checked:border-lime-500 dark:checked:bg-lime-500 dark:indeterminate:border-lime-500 dark:indeterminate:bg-lime-500 dark:focus-visible:outline-lime-500 dark:disabled:border-white/10 dark:disabled:bg-gray-800 dark:disabled:checked:bg-gray-800 forced-colors:appearance-auto"
                                                        ref={checkbox}
                                                        checked={checked}
                                                        onChange={toggleAll}
                                                    />
                                                    <svg
                                                        className="pointer-events-none col-start-1 row-start-1 size-3.5 self-center justify-self-center stroke-white group-has-disabled:stroke-gray-950/25 dark:group-has-disabled:stroke-white/25"
                                                        viewBox="0 0 14 14"
                                                        fill="none"
                                                    >
                                                        <path
                                                            className="opacity-0 group-has-checked:opacity-100"
                                                            d="M3 8L6 11L11 3.5"
                                                            strokeWidth="2"
                                                            strokeLinecap="round"
                                                            strokeLinejoin="round"
                                                        />
                                                        <path
                                                            className="opacity-0 group-has-indeterminate:opacity-100"
                                                            d="M3 7H11"
                                                            strokeWidth="2"
                                                            strokeLinecap="round"
                                                            strokeLinejoin="round"
                                                        />
                                                    </svg>
                                                </div>
                                            </th>
                                            <th
                                                scope="col"
                                                className="min-w-48 py-3.5 pr-3 text-left text-sm font-semibold text-gray-900 dark:text-white"
                                            >
                                                Nombre
                                            </th>
                                            <th
                                                scope="col"
                                                className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900 dark:text-white"
                                            >
                                                Fecha
                                            </th>
                                            <th
                                                scope="col"
                                                className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900 dark:text-white"
                                            >
                                                Estado
                                            </th>
                                            <th
                                                scope="col"
                                                className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900 dark:text-white"
                                            >
                                                Precio/unidad
                                            </th>

                                            <th
                                                scope="col"
                                                className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900 dark:text-white"
                                            >
                                                Cantidad
                                            </th>
                                            <th
                                                scope="col"
                                                className="px-3 py-3.5 text-sm font-semibold text-gray-900 dark:text-white text-right"
                                            >
                                                Resumen
                                            </th>
                                            <th
                                                scope="col"
                                                className="px-3 py-3.5 text-sm font-semibold text-gray-900 dark:text-white text-right"
                                            >
                                                Total
                                            </th>
                                            {/* <th scope="col" className="py-3.5 pr-4 pl-3 sm:pr-3">
                                                <span className="sr-only">Edit</span>
                                            </th> */}
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-200 bg-white dark:divide-white/10 dark:bg-gray-900">
                                        {dataRoom.map((room) => (
                                            <tr key={room.id} className="group has-checked:bg-gray-50 dark:has-checked:bg-gray-800/50">
                                                <td className="relative px-7 sm:w-12 sm:px-6">
                                                    <div className="absolute inset-y-0 left-0 hidden w-0.5 bg-lime-600 group-has-checked:block dark:bg-lime-500" />

                                                    <div className="absolute top-1/2 left-4 -mt-2 grid size-4 grid-cols-1">
                                                        <input
                                                            type="checkbox"
                                                            className="col-start-1 row-start-1 appearance-none rounded-sm border border-gray-300 bg-white checked:border-lime-600 checked:bg-lime-600 indeterminate:border-lime-600 indeterminate:bg-lime-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime-600 disabled:border-gray-300 disabled:bg-gray-100 disabled:checked:bg-gray-100 dark:border-white/20 dark:bg-gray-800/50 dark:checked:border-lime-500 dark:checked:bg-lime-500 dark:indeterminate:border-lime-500 dark:indeterminate:bg-lime-500 dark:focus-visible:outline-lime-500 dark:disabled:border-white/10 dark:disabled:bg-gray-800 dark:disabled:checked:bg-gray-800 forced-colors:appearance-auto"
                                                            value={room.id}
                                                            checked={selectedPeople.includes(room.id)}
                                                            onChange={(e) =>
                                                                setSelectedPeople(
                                                                    e.target.checked
                                                                        ? [...selectedPeople, room.id]
                                                                        : selectedPeople.filter((p) => p !== room.id),
                                                                )
                                                            }
                                                        />
                                                        <svg
                                                            className="pointer-events-none col-start-1 row-start-1 size-3.5 self-center justify-self-center stroke-white group-has-disabled:stroke-gray-950/25 dark:group-has-disabled:stroke-white/25"
                                                            viewBox="0 0 14 14"
                                                            fill="none"
                                                        >
                                                            <path
                                                                className="opacity-0 group-has-checked:opacity-100"
                                                                d="M3 8L6 11L11 3.5"
                                                                strokeWidth="2"
                                                                strokeLinecap="round"
                                                                strokeLinejoin="round"
                                                            />
                                                            <path
                                                                className="opacity-0 group-has-indeterminate:opacity-100"
                                                                d="M3 7H11"
                                                                strokeWidth="2"
                                                                strokeLinecap="round"
                                                                strokeLinejoin="round"
                                                            />
                                                        </svg>
                                                    </div>
                                                </td>
                                                <td className="py-4 pr-3 text-sm font-medium whitespace-nowrap text-gray-900 group-has-checked:text-lime-600 dark:text-white dark:group-has-checked:text-lime-400">
                                                    {room.nombre}
                                                </td>
                                                <td className="px-3 py-4 text-sm whitespace-nowrap text-zinc-500 dark:text-zinc-200">
                                                    {room.fecha}
                                                </td>
                                                <td className="px-3 py-4 text-sm whitespace-nowrap text-zinc-500 dark:text-zinc-200">
                                                    {room.estado}
                                                </td>
                                                <td className="px-3 py-4 text-sm whitespace-nowrap text-zinc-500 dark:text-zinc-200 text-center">
                                                    {formatPrice(room.precioUnidad)}
                                                </td>
                                                <td className="px-3 py-4 text-sm whitespace-nowrap text-zinc-500 dark:text-zinc-200 text-center">
                                                    {room.cantidad}
                                                </td>
                                                <td className="px-3 py-4 text-sm whitespace-nowrap text-zinc-500 dark:text-zinc-200">
                                                    {room.resumen}
                                                </td>
                                                <td className="px-3 py-4 text-sm whitespace-nowrap text-zinc-500 dark:text-zinc-200 text-right">
                                                    {formatPrice(Number(room.total))}
                                                </td>
                                                {/* <td className="py-4 pr-4 pl-3 text-right text-sm font-medium whitespace-nowrap sm:pr-3">
                                                    <a
                                                        href="#"
                                                        className="text-lime-600 hover:text-lime-900 dark:text-lime-400 dark:hover:text-lime-300"
                                                    >
                                                        Edit<span className="sr-only">, {person.name}</span>
                                                    </a>
                                                </td> */}
                                            </tr>
                                        ))}
                                    </tbody>
                                    <tfoot>
                                        <tr>
                                            <th
                                                scope="row"
                                                colSpan={7}
                                                className="hidden pt-6 pl-4 text-right text-sm font-normal text-gray-500 sm:table-cell sm:pl-0 dark:text-gray-300"
                                            >
                                                Adelanto
                                            </th>
                                            <th
                                                scope="row"
                                                className="pt-6 pr-3 pl-4 text-left text-sm font-normal text-gray-300 sm:hidden dark:text-gray-400"
                                            >
                                                Adelanto
                                            </th>

                                            <td colSpan={2} className="pt-6 pr-4 pl-3 text-right text-sm text-red-500 sm:pr-2 dark:text-red-400">-{formatPrice(Number(estadia.adelanto))}</td>
                                        </tr>
                                        <tr>
                                            <th
                                                scope="row"
                                                colSpan={7}
                                                className="hidden pt-6 pl-4 text-right text-sm font-normal text-gray-500 sm:table-cell sm:pl-0 dark:text-gray-300"
                                            >
                                                Fee (<span className="text-xs italic">Adicional aplicado, por tiempo extendido de hospedaje</span>)
                                            </th>
                                            <th
                                                scope="row"
                                                className="pt-6 pr-3 pl-4 text-left text-sm font-normal text-gray-300 sm:hidden dark:text-gray-400"
                                            >
                                                Fee
                                            </th>

                                            <td colSpan={2} className="pt-6 pr-4 pl-3 text-right text-sm text-lime-500 sm:pr-2 dark:text-lime-400">+{formatPrice(Number(fee))}</td>
                                        </tr>
                                        <tr>
                                            <th
                                                scope="row"
                                                colSpan={7}
                                                className="hidden pt-6 pl-4 text-right text-sm font-normal text-gray-500 sm:table-cell sm:pl-0 dark:text-gray-300"
                                            >
                                                Subtotal
                                            </th>
                                            <th
                                                scope="row"
                                                className="pt-6 pr-3 pl-4 text-left text-sm font-normal text-gray-300 sm:hidden dark:text-gray-400"
                                            >
                                                Subtotal
                                            </th>

                                            <td colSpan={2} className="pt-6 pr-4 pl-3 text-right text-sm text-gray-500 sm:pr-2 dark:text-gray-300">{formatPrice(subtotal)}</td>
                                        </tr>
                                        <tr>
                                            <th
                                                scope="row"
                                                colSpan={7}
                                                className="hidden pt-6 pl-4 text-right text-sm font-normal text-gray-500 sm:table-cell sm:pl-0 dark:text-gray-300"
                                            >
                                                IGV
                                            </th>
                                            <th
                                                scope="row"
                                                className="pt-6 pr-3 pl-4 text-left text-sm font-normal text-gray-300 sm:hidden dark:text-gray-400"
                                            >
                                                IGV
                                            </th>

                                            <td colSpan={2} className="pt-6 pr-4 pl-3 text-right text-sm text-gray-500 sm:pr-2 dark:text-gray-300">{formatPrice(subtotalSinIgv)}</td>
                                        </tr>
                                        <tr>
                                            <th
                                                scope="row"
                                                colSpan={7}
                                                className="hidden pt-6 pl-4 text-right text-sm font-semibold text-gray-900 sm:table-cell sm:pl-0 dark:text-white"
                                            >
                                                Total
                                            </th>
                                            <th
                                                scope="row"
                                                className="pt-6 pr-3 pl-4 text-left text-sm font-semibold text-gray-900 sm:hidden dark:text-white"
                                            >
                                                Total
                                            </th>

                                            <td colSpan={2} className="pt-6 pr-4 pl-3 text-right text-sm font-semibold text-gray-900 sm:pr-2 dark:text-white">{formatPrice(total)}</td>
                                        </tr>
                                    </tfoot>
                                </table>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    )
}

export default TablaHabitacion