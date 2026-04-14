'use client'

import {
    Menu,
    MenuButton,
    MenuItem,
    MenuItems,
} from '@headlessui/react'
import {
    CalendarDaysIcon,
    CreditCardIcon,
    EllipsisVerticalIcon,
    UserCircleIcon,
    XMarkIcon as XMarkIconMini,
} from '@heroicons/react/20/solid';
// import { CheckCircleIcon } from '@heroicons/react/24/solid'
import { Empresa, Recivo } from '@/interfaces';
// import { comprobantePago } from '@/server/schema'
import formatPrice from '@/lib/format-price';
import clsx from 'clsx';
import { useState } from 'react';
import ModalRecivo from './ModalRecivo';
import { addToast } from '@heroui/react';

const TablaRessumenVenta = ({ recivo, empresa }: { recivo: Recivo, empresa: Empresa }) => {
    // console.log(recivo);
    const [open, setOpen] = useState(false);
    // const session = useSession();
    // console.log(session);
    // const [selected, setSelected] = useState(moods[5]);
    return (
        <>
            {recivo.tipoDePago.nombre === "Falta pagar" ? null : <ModalRecivo open={open} setOpen={setOpen} empresa={empresa} recivo={recivo} />}
            <main>
                <header className="relative isolate pt-16">
                    <div aria-hidden="true" className="absolute inset-0 -z-10 overflow-hidden">
                        <div className="absolute top-full left-16 -mt-16 transform-gpu opacity-50 blur-3xl xl:left-1/2 xl:-ml-80 dark:opacity-30">
                            <div
                                style={{
                                    clipPath:
                                        'polygon(100% 38.5%, 82.6% 100%, 60.2% 37.7%, 52.4% 32.1%, 47.5% 41.8%, 45.2% 65.6%, 27.5% 23.4%, 0.1% 35.3%, 17.9% 0%, 27.7% 23.4%, 76.2% 2.5%, 74.2% 56%, 100% 38.5%)',
                                }}
                                className="aspect-1154/678 w-288.5 bg-linear-to-br from-[#80ff88] to-[#89adfc]"
                            // className="aspect-1154/678 w-288.5 bg-linear-to-br from-[#FF80B5] to-[#9089FC]"
                            />
                        </div>
                        <div className="absolute inset-x-0 bottom-0 h-px bg-gray-900/5 dark:bg-white/5" />
                    </div>

                    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
                        <div className="mx-auto flex max-w-2xl items-center justify-between gap-x-8 lg:mx-0 lg:max-w-none">
                            <div className="flex items-center gap-x-6">
                                <img
                                    alt=""
                                    src={empresa.logo || "https://tailwindcss.com/plus-assets/img/logos/48x48/tuple.svg"}
                                    className="size-16 flex-none rounded-full bg-gray-100 outline -outline-offset-1 outline-black/5 dark:bg-gray-800 dark:outline-white/10"
                                />
                                <h1>
                                    <div className="text-sm/6 text-gray-500 dark:text-gray-400">
                                        {recivo.comprobantePago.tipoComprobantePago.nombre} <span className="text-gray-700 dark:text-gray-300">#{recivo.comprobantePago.tipoComprobantePago.serie}-{recivo.comprobantePago.numero}</span>
                                    </div>
                                    <div className="mt-1 text-base font-semibold text-gray-900 dark:text-white capitalize">{empresa.nombre}</div>
                                    {/* <div className="mt-1 text-base font-semibold text-gray-900 dark:text-white capitalize">{empresa.direccion}</div> */}
                                </h1>
                            </div>
                            <div className="flex items-center gap-x-4 sm:gap-x-6">
                                {/* <button type="button" className="hidden text-sm/6 font-semibold text-gray-900 sm:block dark:text-white">
                                    Copy URL
                                </button> */}
                                {/* <a href="#" className="hidden text-sm/6 font-semibold text-gray-900 sm:block dark:text-white">
                                    Edit
                                </a> */}
                                <button
                                    onClick={() => {
                                        if (recivo.tipoDePago.nombre === "Falta pagar") {
                                            addToast({
                                                title: "Falta pagar",
                                                description: "No se puede ver el recibo de un pago pendiente",
                                                color: "primary",
                                            });
                                            return;
                                        }
                                        setOpen(true)
                                    }}
                                    className="rounded-md bg-lime-600 px-3 py-2 text-sm font-semibold text-white shadow-xs hover:bg-lime-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime-600 dark:bg-lime-500 dark:shadow-none dark:hover:bg-lime-400 dark:focus-visible:outline-indigo-500"
                                >
                                    Imprimir
                                </button>
                                <Menu as="div" className="relative sm:hidden">
                                    <MenuButton className="relative block">
                                        <span className="absolute -inset-3" />
                                        <span className="sr-only">More</span>
                                        <EllipsisVerticalIcon aria-hidden="true" className="size-5 text-gray-500 dark:text-gray-400" />
                                    </MenuButton>

                                    <MenuItems
                                        transition
                                        className="absolute right-0 z-10 mt-0.5 w-32 origin-top-right rounded-md bg-white py-2 shadow-lg outline-1 outline-gray-900/5 transition data-closed:scale-95 data-closed:transform data-closed:opacity-0 data-enter:duration-100 data-enter:ease-out data-leave:duration-75 data-leave:ease-in dark:bg-gray-800 dark:shadow-none dark:-outline-offset-1 dark:outline-white/10"
                                    >
                                        <MenuItem>
                                            <button
                                                type="button"
                                                className="block w-full px-3 py-1 text-left text-sm/6 text-gray-900 data-focus:bg-gray-50 data-focus:outline-hidden dark:text-white dark:data-focus:bg-white/5"
                                            >
                                                Copy URL
                                            </button>
                                        </MenuItem>
                                        <MenuItem>
                                            <a
                                                href="#"
                                                className="block px-3 py-1 text-sm/6 text-gray-900 data-focus:bg-gray-50 data-focus:outline-hidden dark:text-white dark:data-focus:bg-white/5"
                                            >
                                                Edit
                                            </a>
                                        </MenuItem>
                                    </MenuItems>
                                </Menu>
                            </div>
                        </div>
                    </div>
                </header>

                <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
                    <div className="mx-auto grid max-w-2xl grid-cols-1 grid-rows-1 items-start gap-x-8 gap-y-8 lg:mx-0 lg:max-w-none lg:grid-cols-3">
                        {/* Invoice summary */}
                        <div className="lg:col-start-3 lg:row-end-1">
                            <h2 className="sr-only">Summary</h2>
                            <div className="rounded-lg bg-gray-50 shadow-xs outline-1 outline-gray-900/5 dark:bg-gray-800/50 dark:shadow-none dark:-outline-offset-1 dark:outline-white/10">
                                <dl className="flex flex-wrap">
                                    <div className="flex-auto pt-6 pl-6">
                                        <dt className="text-sm/6 font-semibold text-gray-900 dark:text-white">Cantidad</dt>
                                        <dd className="mt-1 text-base font-semibold text-gray-900 dark:text-white">{formatPrice(recivo.comprobantePago.monto)}</dd>
                                    </div>
                                    <div className="flex-none self-end px-6 pt-4">
                                        <dt className="sr-only">Status</dt>
                                        <dd className={clsx(
                                            recivo.tipoDePago.nombre === "Falta pagar" ? "bg-red-400 text-red-50" : "bg-green-50 text-green-500",
                                            "rounded-md px-2 py-1 text-xs font-medium ring-1 ring-inset ring-current"
                                        )}>
                                            {recivo.tipoDePago.nombre === "Falta pagar" ? "Debe" : "Pagado"}
                                        </dd>
                                    </div>
                                    <div className="mt-6 flex w-full flex-none gap-x-4 border-t border-gray-900/5 px-6 pt-6 dark:border-white/10">
                                        <dt className="flex-none">
                                            <span className="sr-only">Client</span>
                                            <UserCircleIcon aria-hidden="true" className="h-6 w-5 text-gray-400 dark:text-gray-500" />
                                        </dt>
                                        <dd className="text-sm/6 font-medium text-gray-900 dark:text-white">{recivo.cliente}</dd>
                                    </div>
                                    <div className="mt-4 flex w-full flex-none gap-x-4 px-6">
                                        <dt className="flex-none">
                                            <span className="sr-only">Emitido</span>
                                            <CalendarDaysIcon aria-hidden="true" className="h-6 w-5 text-gray-400 dark:text-gray-500" />
                                        </dt>
                                        <dd className="text-sm/6 text-gray-500 dark:text-gray-400">
                                            <time dateTime="2023-01-31">{recivo.createdAt.toLocaleDateString('pe-PE', { day: '2-digit', month: '2-digit', year: 'numeric' })}</time>
                                        </dd>
                                    </div>
                                    <div className="mt-4 flex w-full flex-none gap-x-4 px-6">
                                        <dt className="flex-none">
                                            <span className="sr-only">Status</span>
                                            <CreditCardIcon aria-hidden="true" className="h-6 w-5 text-gray-400 dark:text-gray-500" />
                                        </dt>
                                        <dd className="text-sm/6 text-gray-500 dark:text-gray-400">{recivo.tipoDePago.nombre}</dd>
                                    </div>
                                </dl>
                                <div className="mt-6 border-t border-gray-900/5 px-6 py-6 dark:border-white/10">
                                    <a href="#" className="text-sm/6 font-semibold text-gray-900 dark:text-white">
                                        Download receipt <span aria-hidden="true">&rarr;</span>
                                    </a>
                                </div>
                            </div>
                        </div>

                        {/* Invoice */}
                        <div className="-mx-4 px-4 py-8 shadow-xs ring-1 ring-gray-900/5 sm:mx-0 sm:rounded-lg sm:px-8 sm:pb-14 lg:col-span-2 lg:row-span-2 lg:row-end-2 xl:px-16 xl:pt-16 xl:pb-20 dark:shadow-none dark:ring-white/10">
                            <h2 className="text-base font-semibold text-gray-900 dark:text-white">Comprobante</h2>
                            <dl className="mt-6 grid grid-cols-1 text-sm/6 sm:grid-cols-2">
                                <div className="sm:pr-4">
                                    <dt className="inline text-gray-500 dark:text-gray-400">Emitido el</dt>{' '}
                                    <dd className="inline text-gray-700 dark:text-gray-300">
                                        <time dateTime="2023-23-01">{recivo.createdAt?.toLocaleDateString('es-PE', { year: 'numeric', month: 'long', day: 'numeric' })}</time>
                                    </dd>
                                </div>
                                <div className="mt-2 sm:mt-0 sm:pl-4">
                                    <dt className="inline text-gray-500 dark:text-gray-400">Impreso el</dt>{' '}
                                    <dd className="inline text-gray-700 dark:text-gray-300">
                                        <time dateTime="2023-31-01">{new Date()?.toLocaleDateString('es-PE', { year: 'numeric', month: 'long', day: 'numeric' })}</time>
                                    </dd>
                                </div>
                                <div className="mt-6 border-t border-gray-900/5 pt-6 sm:pr-4 dark:border-white/10">
                                    <dt className="font-semibold text-gray-900 dark:text-white">De</dt>
                                    <dd className="mt-2 text-gray-500 dark:text-gray-400">
                                        <span className="font-medium text-gray-900 dark:text-white capitalize">{empresa.nombre}.</span>
                                        <br />
                                        {empresa.telefono}
                                        <br />
                                        {empresa.direccion}
                                    </dd>
                                </div>
                                <div className="mt-8 sm:mt-6 sm:border-t sm:border-gray-900/5 sm:pt-6 sm:pl-4 dark:sm:border-white/10">
                                    <dt className="font-semibold text-gray-900 dark:text-white">Para</dt>
                                    <dd className="mt-2 text-gray-500 dark:text-gray-400">
                                        <span className="font-medium text-gray-900 dark:text-white">{recivo.cliente}</span>
                                        <br />
                                        {recivo.numeroDocument}
                                        <br />
                                        {recivo.direccion}N/A
                                    </dd>
                                </div>
                            </dl>
                            <table className="mt-16 w-full text-left text-sm/6 whitespace-nowrap">
                                <colgroup>
                                    <col className="w-full" />
                                    <col />
                                    <col />
                                    <col />
                                </colgroup>
                                <thead className="border-b border-gray-200 text-gray-900 dark:border-white/15 dark:text-white">
                                    <tr>
                                        <th scope="col" className="px-0 py-3 font-semibold">
                                            Producto
                                        </th>
                                        <th scope="col" className="hidden py-3 pr-0 pl-8 text-right font-semibold sm:table-cell">
                                            Cantidad
                                        </th>
                                        <th scope="col" className="hidden py-3 pr-0 pl-8 text-right font-semibold sm:table-cell">
                                            Precio Unitario
                                        </th>
                                        <th scope="col" className="py-3 pr-0 pl-8 text-right font-semibold">
                                            Total
                                        </th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {(recivo.productoVenta.length > 0 ? recivo.productoVenta : recivo.adicional).map((item) => (
                                        <tr key={item.productoId} className="border-b border-gray-100 dark:border-white/10">
                                            <td className="max-w-0 px-0 py-5 align-top">
                                                <div className="truncate font-medium text-gray-900 dark:text-white">{item.producto.nombre}</div>
                                                {/* <div className="truncate text-gray-500 dark:text-gray-400">{item.description}</div> */}
                                            </td>
                                            <td className="hidden py-5 pr-0 pl-8 text-right align-top text-gray-700 tabular-nums sm:table-cell dark:text-gray-300">
                                                {item.cantidad}
                                            </td>
                                            <td className="hidden py-5 pr-0 pl-8 text-right align-top text-gray-700 tabular-nums sm:table-cell dark:text-gray-300">
                                                {formatPrice(Number(item.precio))}
                                            </td>
                                            <td className="py-5 pr-0 pl-8 text-right align-top text-gray-700 tabular-nums dark:text-gray-300">
                                                {formatPrice(Number(item.precio) * item.cantidad)}
                                            </td>
                                        </tr>
                                    ))}
                                    {/* {recivo.adicional.length > 0 ? recivo.adicional.map((item) => (
                                        <tr key={item.productoId} className="border-b border-gray-100 dark:border-white/10">
                                            <td className="max-w-0 px-0 py-5 align-top">
                                                <div className="truncate font-medium text-gray-900 dark:text-white">{item.producto.nombre}</div>
                                            </td>
                                            <td className="hidden py-5 pr-0 pl-8 text-right align-top text-gray-700 tabular-nums sm:table-cell dark:text-gray-300">
                                                {item.cantidad}
                                            </td>
                                            <td className="hidden py-5 pr-0 pl-8 text-right align-top text-gray-700 tabular-nums sm:table-cell dark:text-gray-300">
                                                {formatPrice(Number(item.precio))}
                                            </td>
                                            <td className="py-5 pr-0 pl-8 text-right align-top text-gray-700 tabular-nums dark:text-gray-300">
                                                {formatPrice(Number(item.precio) * item.cantidad)}
                                            </td>
                                        </tr>
                                    )) : null} */}
                                </tbody>
                                <tfoot>
                                    <tr>
                                        <th scope="row" className="px-0 pt-6 pb-0 font-normal text-gray-700 sm:hidden dark:text-gray-300">
                                            Subtotal
                                        </th>
                                        <th
                                            scope="row"
                                            colSpan={3}
                                            className="hidden px-0 pt-6 pb-0 text-right font-normal text-gray-700 sm:table-cell dark:text-gray-300"
                                        >
                                            Subtotal
                                        </th>
                                        <td className="pt-6 pr-0 pb-0 pl-8 text-right text-gray-900 tabular-nums dark:text-white">
                                            {formatPrice(recivo.comprobantePago.monto / 1.18)}
                                        </td>
                                    </tr>
                                    <tr>
                                        <th scope="row" className="pt-4 font-normal text-gray-700 sm:hidden dark:text-gray-300">
                                            I.G.V
                                        </th>
                                        <th
                                            scope="row"
                                            colSpan={3}
                                            className="hidden pt-4 text-right font-normal text-gray-700 sm:table-cell dark:text-gray-300"
                                        >
                                            I.G.V
                                        </th>
                                        <td className="pt-4 pr-0 pb-0 pl-8 text-right text-gray-900 tabular-nums dark:text-white">
                                            {formatPrice(recivo.comprobantePago.monto - (recivo.comprobantePago.monto / 1.18))}
                                        </td>
                                    </tr>
                                    <tr>
                                        <th scope="row" className="pt-4 font-semibold text-gray-900 sm:hidden dark:text-white">
                                            Total
                                        </th>
                                        <th
                                            scope="row"
                                            colSpan={3}
                                            className="hidden pt-4 text-right font-semibold text-gray-900 sm:table-cell dark:text-white"
                                        >
                                            Total
                                        </th>
                                        <td className="pt-4 pr-0 pb-0 pl-8 text-right font-semibold text-gray-900 tabular-nums dark:text-white">
                                            {formatPrice(recivo.comprobantePago.monto)}
                                        </td>
                                    </tr>
                                </tfoot>
                            </table>
                        </div>

                    </div>
                </div>
            </main>
        </>
    )
}

export default TablaRessumenVenta