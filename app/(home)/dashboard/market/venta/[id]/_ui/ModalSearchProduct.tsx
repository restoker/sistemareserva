import { Producto } from '@/interfaces';
import {
    Combobox,
    ComboboxInput,
    ComboboxOption,
    ComboboxOptions,
    Dialog,
    DialogPanel,
    DialogBackdrop,
} from '@headlessui/react';
import {
    ChevronRightIcon,
    MagnifyingGlassIcon,
    ShoppingBagIcon,
    TagIcon,
    XMarkIcon,
    PlusIcon,
} from '@heroicons/react/24/outline';
import { addToast } from '@heroui/react';
import formatPrice from '@/lib/format-price';
import Image from 'next/image';
import { useState } from 'react';
import clsx from 'clsx';

interface StoreProps {
    productos: Producto[];
    open: boolean;
    setOpen: (open: boolean) => void;
    addItemOrden: (producto: Producto) => void;
    tipoCliente: 'turista' | 'personal' | string;
}

const ModalSearchProduct = ({ productos, open, setOpen, tipoCliente, addItemOrden }: StoreProps) => {
    const [query, setQuery] = useState('');
    const recent = productos.slice(0, 6);

    const filteredProducts =
        query === ''
            ? recent
            : productos.filter((product) =>
                  product.nombre.toLowerCase().includes(query.toLowerCase())
              );

    return (
        <Dialog
            className="relative z-50"
            open={open}
            onClose={() => {
                setOpen(false);
                setQuery('');
            }}
        >
            <DialogBackdrop
                transition
                className="fixed inset-0 bg-zinc-950/35 transition-opacity data-closed:opacity-0 data-enter:duration-200 data-enter:ease-out data-leave:duration-150 data-leave:ease-out"
            />

            <div className="fixed inset-0 z-10 w-screen overflow-y-auto p-4 sm:p-6 md:p-12">
                <DialogPanel
                    transition
                    className="light-form mx-auto max-w-3xl transform overflow-hidden rounded-lg bg-white border border-zinc-200 shadow-lg transition-opacity data-closed:opacity-0 data-enter:duration-200 data-enter:ease-out data-leave:duration-150 data-leave:ease-out" /* taste-skill-ignore */
                >
                    <Combobox
                        onChange={(product: Producto | null) => {
                            if (product) {
                                addItemOrden(product);
                            }
                        }}
                    >
                        {({ activeOption }: { activeOption: Producto | null }) => (
                            <>
                                {/* Header Search Input Bar */}
                                <div className="relative border-b border-zinc-200 flex items-center px-4 py-3 bg-zinc-50/70">
                                    <MagnifyingGlassIcon
                                        className="h-4 w-4 text-zinc-500 shrink-0 ml-1"
                                        aria-hidden="true"
                                    />
                                    <ComboboxInput
                                        autoFocus
                                        className="w-full bg-transparent py-1.5 pl-3 pr-10 text-sm text-zinc-950 placeholder:text-zinc-500 focus:outline-none font-medium"
                                        placeholder="Buscar producto por nombre..."
                                        onChange={(event) => setQuery(event.target.value)}
                                        displayValue={() => query}
                                    />
                                    {query && (
                                        <button
                                            type="button"
                                            onClick={() => setQuery('')}
                                            aria-label="Limpiar búsqueda"
                                            className="p-1 rounded-md text-zinc-500 hover:text-zinc-950 hover:bg-zinc-200/70 transition-colors cursor-pointer"
                                        >
                                            <XMarkIcon className="h-4 w-4" />
                                        </button>
                                    )}
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setOpen(false);
                                            setQuery('');
                                        }}
                                        className="hidden sm:inline-flex items-center ml-2 px-2 py-0.5 text-xs font-medium text-zinc-600 hover:text-zinc-950 bg-white rounded border border-zinc-300 transition-colors cursor-pointer"
                                    >
                                        Esc
                                    </button>
                                </div>

                                {/* Results & Detail View Container */}
                                {filteredProducts.length > 0 ? (
                                    <ComboboxOptions
                                        as="div"
                                        static
                                        hold
                                        className="flex divide-x divide-zinc-200"
                                    >
                                        {/* Products List Pane */}
                                        <div className="max-h-96 min-w-0 flex-auto scroll-py-3 overflow-y-auto p-3 bg-white">
                                            <div className="px-2 pb-2 text-xs font-medium text-zinc-600">
                                                {query === ''
                                                    ? 'Catálogo disponible'
                                                    : `Resultados encontrados (${filteredProducts.length})`}
                                            </div>

                                            <div className="divide-y divide-zinc-100">
                                                {filteredProducts.map((product) => {
                                                    const price =
                                                        tipoCliente === 'turista'
                                                            ? product.precioTurista
                                                            : tipoCliente === 'personal'
                                                              ? product.precioPersonal
                                                              : product.precioVenta;
                                                    const outOfStock = product.stock <= 0;

                                                    return (
                                                        <ComboboxOption
                                                            key={product.id}
                                                            value={product}
                                                            className="group flex cursor-pointer items-center justify-between rounded-md px-3 py-2.5 select-none transition-colors border-l-2 border-transparent data-focus:bg-zinc-100 data-focus:border-zinc-900 hover:bg-zinc-50"
                                                        >
                                                            <div className="flex items-center gap-3 min-w-0 flex-1">
                                                                <div className="relative h-9 w-9 shrink-0 rounded-md bg-zinc-50 border border-zinc-200 p-1 flex items-center justify-center overflow-hidden">
                                                                    {product.imagen ? (
                                                                        <Image
                                                                            width={36}
                                                                            height={36}
                                                                            src={product.imagen}
                                                                            alt={product.nombre}
                                                                            className="h-full w-full object-contain"
                                                                        />
                                                                    ) : (
                                                                        <TagIcon className="h-4 w-4 text-zinc-400" />
                                                                    )}
                                                                </div>

                                                                <div className="min-w-0 flex-1">
                                                                    <span className="block text-sm font-medium text-zinc-950 truncate">
                                                                        {product.nombre}
                                                                    </span>
                                                                    <span className="block text-xs font-semibold text-zinc-700 tabular-nums mt-0.5">
                                                                        {formatPrice(price)}
                                                                    </span>
                                                                </div>
                                                            </div>

                                                            <div className="flex items-center gap-2 shrink-0 ml-3">
                                                                <span
                                                                    className={clsx(
                                                                        'text-xs font-medium px-2 py-0.5 rounded-md border tabular-nums',
                                                                        outOfStock
                                                                            ? 'bg-rose-50 border-rose-200 text-rose-800'
                                                                            : 'bg-emerald-50 border-emerald-200 text-emerald-900'
                                                                    )}
                                                                >
                                                                    {outOfStock ? 'Agotado' : `${product.stock} un.`}
                                                                </span>
                                                                <ChevronRightIcon
                                                                    className="h-4 w-4 text-zinc-400 group-data-focus:text-zinc-900 transition-colors"
                                                                    aria-hidden="true"
                                                                />
                                                            </div>
                                                        </ComboboxOption>
                                                    );
                                                })}
                                            </div>
                                        </div>

                                        {/* Selected Product Detail Side Pane */}
                                        {activeOption && (
                                            <div className="hidden sm:flex h-96 w-72 shrink-0 flex-col justify-between p-5 bg-zinc-50/70">
                                                <div>
                                                    <div className="relative w-full h-32 rounded-md bg-white border border-zinc-200 p-3 flex items-center justify-center overflow-hidden mb-4">
                                                        {activeOption.imagen ? (
                                                            <Image
                                                                src={activeOption.imagen}
                                                                alt={activeOption.nombre}
                                                                className="h-full w-full object-contain"
                                                                width={120}
                                                                height={120}
                                                            />
                                                        ) : (
                                                            <TagIcon className="h-8 w-8 text-zinc-400" />
                                                        )}
                                                    </div>

                                                    <h3 className="text-sm font-semibold text-zinc-950 leading-snug">
                                                        {activeOption.nombre}
                                                    </h3>

                                                    <dl className="mt-4 space-y-2 text-xs border-t border-zinc-200 pt-3">
                                                        <div className="flex justify-between items-center">
                                                            <dt className="text-zinc-600">
                                                                Tarifa ({tipoCliente === 'turista' ? 'Huésped' : tipoCliente === 'personal' ? 'Personal' : 'General'})
                                                            </dt>
                                                            <dd className="font-semibold text-zinc-950 text-sm tabular-nums">
                                                                {formatPrice(
                                                                    tipoCliente === 'turista'
                                                                        ? activeOption.precioTurista
                                                                        : tipoCliente === 'personal'
                                                                          ? activeOption.precioPersonal
                                                                          : activeOption.precioVenta
                                                                )}
                                                            </dd>
                                                        </div>
                                                        <div className="flex justify-between items-center">
                                                            <dt className="text-zinc-600">Stock disponible</dt>
                                                            <dd
                                                                className={clsx(
                                                                    'font-medium tabular-nums',
                                                                    activeOption.stock > 0 ? 'text-zinc-900' : 'text-rose-700'
                                                                )}
                                                            >
                                                                {activeOption.stock} un.
                                                            </dd>
                                                        </div>
                                                    </dl>
                                                </div>

                                                <button
                                                    type="button"
                                                    disabled={activeOption.stock <= 0}
                                                    className={clsx(
                                                        'w-full h-9 px-4 rounded-md text-xs font-medium transition-colors flex items-center justify-center gap-1.5',
                                                        activeOption.stock <= 0
                                                            ? 'bg-zinc-100 border border-zinc-200 text-zinc-500 cursor-not-allowed'
                                                            : 'bg-zinc-900 hover:bg-zinc-800 text-white cursor-pointer'
                                                    )}
                                                    onClick={(e) => {
                                                        e.preventDefault();
                                                        if (tipoCliente === '') {
                                                            addToast({
                                                                title: 'Seleccione tarifa de cliente',
                                                                description: 'Elija Huésped Hotel o Personal antes de agregar productos',
                                                                color: 'warning',
                                                                timeout: 2000,
                                                            });
                                                            return;
                                                        }
                                                        addItemOrden(activeOption);
                                                    }}
                                                >
                                                    <PlusIcon className="h-3.5 w-3.5" />
                                                    <span>Agregar a comanda</span>
                                                </button>
                                            </div>
                                        )}
                                    </ComboboxOptions>
                                ) : (
                                    <div className="px-6 py-12 text-center bg-white">
                                        <ShoppingBagIcon className="mx-auto h-7 w-7 text-zinc-400 mb-2" />
                                        <p className="text-sm font-semibold text-zinc-950">Sin coincidencias en el catálogo</p>
                                        <p className="mt-1 text-xs text-zinc-600 max-w-sm mx-auto">
                                            No se encontraron productos para &ldquo;{query}&rdquo;.
                                        </p>
                                    </div>
                                )}
                            </>
                        )}
                    </Combobox>
                </DialogPanel>
            </div>
        </Dialog>
    );
};

export default ModalSearchProduct;
