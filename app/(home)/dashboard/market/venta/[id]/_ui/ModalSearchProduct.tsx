import { Producto } from '@/interfaces'
import {
    Combobox,
    ComboboxInput,
    ComboboxOption,
    ComboboxOptions,
    Dialog,
    DialogPanel,
    DialogBackdrop,
} from '@headlessui/react';
import { ChevronRightIcon, MagnifyingGlassIcon } from '@heroicons/react/20/solid';
import { UsersIcon } from '@heroicons/react/24/outline';
import Image from 'next/image';
import { useState } from 'react';

const people = [
    {
        id: 1,
        name: 'Leslie Alexander2',
        phone: '1-493-747-9031',
        email: 'lesliealexander@example.com',
        role: 'Co-Founder / CEO',
        url: 'https://example.com',
        profileUrl: '#',
        imageUrl: 'https://cdn.cosmos.so/330dd801-ce02-48f3-9cdc-5be40e9d9db7',
    },
    {
        id: 2,
        name: 'Leslie Alexander1',
        phone: '1-493-747-9031',
        email: 'lesliealexander@example.com',
        role: 'Co-Founder / CEO',
        url: 'https://example.com',
        profileUrl: '#',
        imageUrl: 'https://cdn.cosmos.so/330dd801-ce02-48f3-9cdc-5be40e9d9db7',
    },
    {
        id: 3,
        name: 'Leslie Alexander',
        phone: '1-493-747-9031',
        email: 'lesliealexander@example.com',
        role: 'Co-Founder / CEO',
        url: 'https://example.com',
        profileUrl: '#',
        imageUrl: 'https://cdn.cosmos.so/330dd801-ce02-48f3-9cdc-5be40e9d9db7',
    },
    {
        id: 4,
        name: 'Leslie Alexander',
        phone: '1-493-747-9031',
        email: 'lesliealexander@example.com',
        role: 'Co-Founder / CEO',
        url: 'https://example.com',
        profileUrl: '#',
        imageUrl: 'https://cdn.cosmos.so/330dd801-ce02-48f3-9cdc-5be40e9d9db7',
    },
    // More people...
]


function classNames(...classes: string[]) {
    return classes.filter(Boolean).join(' ')
}

interface StoreProps {
    productos: Producto[];
    open: boolean;
    setOpen: (open: boolean) => void;
    // totalPages: number;
    // pagination: number;
    // habitacionesOcuapdas: Habitacion[];
    // lugarId: string;
    // tiposComprobantes: TipoComprobante[];
    // tiposDePago: TipoPago[],
    // tiposDocumentos: TipoDocumento[],
}

const ModalSearchProduct = ({ productos, open, setOpen }: StoreProps) => {
    console.log(productos);
    const [query, setQuery] = useState('');
    const recent = [productos[0]];

    const filteredPeople =
        query === ''
            ? []
            : productos.filter((product) => {
                return product.nombre.toLowerCase().includes(query.toLowerCase())
            });
    // console.log(filteredPeople);
    return (
        <>
            <Dialog
                className="relative z-10"
                open={open}
                onClose={() => {
                    setOpen(false)
                    setQuery('')
                }}
            >
                <DialogBackdrop
                    transition
                    className="fixed inset-0 bg-zinc-950/5 transition-opacity data-closed:opacity-0 data-enter:duration-300 data-enter:ease-out data-leave:duration-200 data-leave:ease-in dark:bg-gray-900/50 backdrop-blur-md"
                />

                <div className="fixed inset-0 z-10 w-screen overflow-y-auto p-4 sm:p-6 md:p-20">
                    <DialogPanel
                        transition
                        className="mx-auto max-w-3xl transform divide-y divide-gray-100 overflow-hidden rounded-xl bg-white shadow-2xl outline-1 outline-black/5 transition-all data-closed:scale-95 data-closed:opacity-0 data-enter:duration-300 data-enter:ease-out data-leave:duration-200 data-leave:ease-in dark:divide-white/10 dark:bg-gray-900 dark:-outline-offset-1 dark:outline-white/10"
                    >
                        <Combobox
                            onChange={(person) => {
                                if (person) {
                                    // window.location = person.url
                                }
                            }}
                        >
                            {({ activeOption }: { activeOption: any }) => (
                                <>
                                    <div className="grid grid-cols-1">
                                        <ComboboxInput
                                            autoFocus
                                            className="col-start-1 row-start-1 h-12 w-full pr-4 pl-11 text-base text-gray-900 outline-hidden placeholder:text-gray-400 sm:text-sm dark:bg-gray-900 dark:text-white dark:placeholder:text-gray-500"
                                            placeholder="Search..."
                                            onChange={(event) => setQuery(event.target.value)}
                                            onBlur={() => setQuery('')}
                                        />
                                        <MagnifyingGlassIcon
                                            className="pointer-events-none col-start-1 row-start-1 ml-4 size-5 self-center text-gray-400 dark:text-gray-500"
                                            aria-hidden="true"
                                        />
                                    </div>

                                    {(query === '' || filteredPeople.length > 0) && (
                                        <ComboboxOptions
                                            as="div"
                                            static
                                            hold
                                            className="flex transform-gpu divide-x divide-gray-100 dark:divide-white/10"
                                        >
                                            <div
                                                className={classNames(
                                                    'max-h-96 min-w-0 flex-auto scroll-py-4 overflow-y-auto px-6 py-4',
                                                    activeOption && 'sm:h-96',
                                                )}
                                            >
                                                {query === '' && (
                                                    <h2 className="mt-2 mb-4 text-xs font-semibold text-gray-500 dark:text-gray-400">
                                                        Recent searches
                                                    </h2>
                                                )}
                                                <div className="-mx-2 text-sm text-gray-700 dark:text-gray-300">
                                                    {(query === '' ? recent : filteredPeople).map((product) => (
                                                        <ComboboxOption
                                                            as="div"
                                                            key={product.id}
                                                            value={product}
                                                            className="group flex cursor-default items-center rounded-md p-2 select-none data-focus:bg-gray-100 data-focus:text-gray-900 data-focus:outline-hidden dark:data-focus:bg-white/5 dark:data-focus:text-white"
                                                        >
                                                            <Image
                                                                width={0}
                                                                height={0}
                                                                src={product.imagen || ''}
                                                                alt=""
                                                                className="size-6 flex-none rounded-full bg-gray-100 outline -outline-offset-1 outline-black/5 dark:bg-gray-800 dark:outline-white/10 object-contain"
                                                            />
                                                            <span className="ml-3 flex-auto truncate">{product.nombre}</span>
                                                            <ChevronRightIcon
                                                                className="ml-3 hidden size-5 flex-none text-gray-400 group-data-focus:block dark:text-gray-500"
                                                                aria-hidden="true"
                                                            />
                                                        </ComboboxOption>
                                                    ))}
                                                </div>
                                            </div>

                                            {activeOption && (
                                                <div className="hidden h-96 w-1/2 flex-none flex-col divide-y divide-gray-100 overflow-y-auto sm:flex dark:divide-white/10">
                                                    <div className="flex-none p-6 text-center">
                                                        <Image
                                                            src={activeOption.imagen}
                                                            alt=""
                                                            className="mx-auto size-16 rounded-full bg-gray-100 outline -outline-offset-1 outline-black/5 dark:bg-gray-800 dark:outline-white/10 object-contain"
                                                            width={0}
                                                            height={0}
                                                            sizes='100vw'
                                                        />
                                                        <h2 className="mt-3 font-semibold text-gray-900 dark:text-white">{activeOption.name}</h2>
                                                        <p className="text-sm/6 text-gray-500 dark:text-gray-400">{activeOption.role}</p>
                                                    </div>
                                                    <div className="flex flex-auto flex-col justify-between p-6">
                                                        <dl className="grid grid-cols-1 gap-x-6 gap-y-3 text-sm text-gray-700 dark:text-gray-300">
                                                            <dt className="col-end-1 font-semibold text-gray-900 dark:text-white">Nombre</dt>
                                                            <dd>{activeOption.nombre}</dd>
                                                            <dt className="col-end-1 font-semibold text-gray-900 dark:text-white">Precio</dt>
                                                            <dd className="truncate">
                                                                <div className="text-lime-600 font-bold dark:text-lime-400">
                                                                    .S/{activeOption.precioVenta}
                                                                </div>
                                                            </dd>
                                                            <dt className="col-end-1 font-semibold text-gray-900 dark:text-white">Stock</dt>
                                                            <dd className="truncate">
                                                                <div
                                                                    className="text-lime-600 font-bold dark:text-lime-400"
                                                                >
                                                                    {activeOption.stock} und.
                                                                </div>
                                                            </dd>
                                                        </dl>
                                                        <button
                                                            type="button"
                                                            className="mt-6 w-full rounded-md bg-lime-600 px-3 py-2 text-sm font-semibold text-white shadow-xs hover:bg-lime-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime-600 dark:bg-lime-500 dark:hover:bg-lime-400 dark:focus-visible:outline-lime-500"
                                                        >
                                                            Send message
                                                        </button>
                                                    </div>
                                                </div>
                                            )}
                                        </ComboboxOptions>
                                    )}

                                    {query !== '' && filteredPeople.length === 0 && (
                                        <div className="px-6 py-14 text-center text-sm sm:px-14">
                                            <UsersIcon className="mx-auto size-6 text-gray-400 dark:text-gray-500" aria-hidden="true" />
                                            <p className="mt-4 font-semibold text-gray-900 dark:text-white">No people found</p>
                                            <p className="mt-2 text-gray-500 dark:text-gray-400">
                                                We couldn’t find anything with that term. Please try again.
                                            </p>
                                        </div>
                                    )}
                                </>
                            )}
                        </Combobox>
                    </DialogPanel>
                </div>
            </Dialog>
        </>
    )
}

export default ModalSearchProduct