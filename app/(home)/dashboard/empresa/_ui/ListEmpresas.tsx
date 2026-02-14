'use client';

import { Empresa } from '@/interfaces';
import { empresaStore } from '@/store/empresaStore';
import { Menu, MenuButton, MenuItem, MenuItems } from '@headlessui/react'
import { EllipsisHorizontalIcon } from '@heroicons/react/20/solid'
import Link from 'next/link';
// import { PlusIcon } from '@heroicons/react/24/outline'
import { useRouter } from 'next/navigation'
import ModalDeleteEmpresa from './ModalDeleteEmpresa';
import { cn } from '@heroui/react';

// const clients = [
//     {
//         id: 1,
//         name: 'Tuple',
//         imageUrl: 'https://tailwindcss.com/plus-assets/img/logos/48x48/tuple.svg',
//         lastInvoice: { date: 'December 13, 2022', dateTime: '2022-12-13', amount: '$2,000.00', status: 'Overdue' },
//     },
//     {
//         id: 2,
//         name: 'SavvyCal',
//         imageUrl: 'https://tailwindcss.com/plus-assets/img/logos/48x48/savvycal.svg',
//         lastInvoice: { date: 'January 22, 2023', dateTime: '2023-01-22', amount: '$14,000.00', status: 'Paid' },
//     },
//     {
//         id: 3,
//         name: 'Reform',
//         imageUrl: 'https://tailwindcss.com/plus-assets/img/logos/48x48/reform.svg',
//         lastInvoice: { date: 'January 23, 2023', dateTime: '2023-01-23', amount: '$7,600.00', status: 'Paid' },
//     },
// ]

const ListEmpresas = ({ empresas }: { empresas: Empresa[] }) => {
    // console.log(empresas);
    const router = useRouter();
    const { handleEmpresaId, handleOpen } = empresaStore();

    return (

        <div className='mt-2'>
            <ModalDeleteEmpresa />
            <h1 className='text-white py-5 text-2xl font-bold'>Empresas registradas</h1>
            <ul role="list" className="grid grid-cols-1 gap-x-6 gap-y-8 lg:grid-cols-3 xl:gap-x-8">
                {empresas.map((client) => (
                    <li
                        key={client.id}
                        className={cn(
                            'overflow-hidden rounded-xl outline outline-gray-200 dark:-outline-offset-1 dark:outline-white/30 group',
                            // client.isActive ? 'grayscale-100' : 'grayscale-0'
                        )}
                    >
                        <div className={cn(
                            'flex items-center gap-x-4 border-b border-gray-900/5 dark:bg-linear-to-r bg-gray-50 p-6  transition-colors transform-cpu duration-700 ease-out',
                            client.isActive ? 'dark:border-white/30 dark:from-lime-400 dark:to-zinc-950/30 dark:group-hover:from-zinc-950/30 dark:group-hover:to-lime-400' : 'grayscale-100'
                        )}>
                            <img
                                alt={client.nombre}
                                src={client.logo || 'https://cdn.cosmos.so/f6f3fa82-dfce-49f7-b2e5-1d977d94d501?format=jpeg'}
                                className="size-12 flex-none rounded-lg bg-white object-cover ring-1 ring-gray-900/10 dark:bg-gray-700 dark:ring-white/10"
                            />
                            <div className="text-sm/6 font-medium text-gray-900 dark:text-zinc-950">{client.nombre}</div>
                            <Menu as="div" className="relative ml-auto">
                                <MenuButton className="relative block text-zinc-400 hover:text-gray-500 dark:text-zinc-950 dark:hover:text-zinc-800 cursor-pointer focus:outline-none">
                                    <span className="absolute -inset-2.5" />
                                    <span className="sr-only">Open options</span>
                                    <EllipsisHorizontalIcon aria-hidden="true" className="size-5" />
                                </MenuButton>
                                <MenuItems
                                    transition
                                    className="absolute right-0 z-10 mt-0.5 w-32 origin-top-right rounded-md bg-white py-2 shadow-lg outline-1 outline-gray-900/5 transition data-closed:scale-95 data-closed:transform data-closed:opacity-0 data-enter:duration-100 data-enter:ease-out data-leave:duration-75 data-leave:ease-in dark:bg-black/30 dark:shadow-none dark:-outline-offset-1 dark:outline-amber-200/20 dark:backdrop-blur-xl"
                                >
                                    <MenuItem>
                                        <Link
                                            href={`/dashboard/empresa/new?id=${client.id}`}
                                            className="block px-3 py-1 text-sm/6 text-gray-900 data-focus:bg-gray-50 data-focus:outline-hidden dark:text-zinc-50 dark:data-focus:bg-white/5"
                                        >
                                            Editar<span className="sr-only">, {client.nombre}</span>
                                        </Link>
                                    </MenuItem>
                                    <MenuItem>
                                        <button
                                            onClick={() => {
                                                handleEmpresaId(client.id!);
                                                handleOpen(true);

                                            }}
                                            className="block px-3 py-1 text-sm/6 text-gray-900 data-focus:bg-gray-50 data-focus:outline-hidden dark:text-zinc-50 dark:data-focus:bg-white/5"
                                        >
                                            Eliminar<span className="sr-only">, {client.nombre}</span>
                                        </button>
                                    </MenuItem>
                                </MenuItems>
                            </Menu>
                        </div>
                        <dl className="-my-3 divide-y divide-gray-100 px-6 py-4 text-sm/6 dark:divide-white/10">
                            <div className="flex justify-between gap-x-4 py-3">
                                <dt className="text-gray-500 dark:text-gray-400">Creado el</dt>
                                <dd className="text-gray-700 dark:text-gray-300">
                                    <time dateTime={new Date(client.createdAt || '').toISOString()}>{new Date(client.createdAt || '').toLocaleDateString()}</time>
                                </dd>
                            </div>
                            {/* <div className="flex justify-between gap-x-4 py-3">
                                <dt className="text-gray-500 dark:text-gray-400">Amount</dt>
                                <dd className="flex items-start gap-x-2">
                                    <div className="font-medium text-gray-900 dark:text-white">{client.lastInvoice.amount}</div>
                                    {client.lastInvoice.status == 'Paid' ? (
                                        <div className="rounded-md bg-green-50 px-2 py-1 text-xs font-medium text-green-700 ring-1 ring-green-600/20 ring-inset dark:bg-green-500/10 dark:text-green-500 dark:ring-green-500/10">
                                            {client.lastInvoice.status}
                                        </div>
                                    ) : null}
                                    {client.lastInvoice.status == 'Withdraw' ? (
                                        <div className="rounded-md bg-gray-50 px-2 py-1 text-xs font-medium text-gray-600 ring-1 ring-gray-500/10 ring-inset dark:bg-white/5 dark:text-gray-400 dark:ring-white/10">
                                            {client.lastInvoice.status}
                                        </div>
                                    ) : null}
                                    {client.lastInvoice.status == 'Overdue' ? (
                                        <div className="rounded-md bg-red-50 px-2 py-1 text-xs font-medium text-red-700 ring-1 ring-red-600/10 ring-inset dark:bg-red-500/10 dark:text-red-400 dark:ring-red-500/10">
                                            {client.lastInvoice.status}
                                        </div>
                                    ) : null}
                                </dd>
                            </div> */}
                        </dl>
                    </li>
                ))}
            </ul>
        </div>
    )
}

export default ListEmpresas