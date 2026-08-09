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
    SparklesIcon,
    CheckCircleIcon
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
    const recent = productos.slice(0, 4);

    const filteredProducts =
        query === ''
            ? recent
            : productos.filter((product) => {
                return product.nombre.toLowerCase().includes(query.toLowerCase());
            });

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
                className="fixed inset-0 bg-zinc-950/80 backdrop-blur-xl transition-opacity data-closed:opacity-0 data-enter:duration-300 data-enter:ease-out data-leave:duration-200 data-leave:ease-in"
            />

            <div className="fixed inset-0 z-10 w-screen overflow-y-auto p-4 sm:p-6 md:p-12">
                <DialogPanel
                    transition
                    className="mx-auto max-w-3xl transform overflow-hidden rounded-3xl bg-zinc-900/95 border border-white/10 shadow-2xl transition-all data-closed:scale-95 data-closed:opacity-0 data-enter:duration-300 data-enter:ease-out data-leave:duration-200 data-leave:ease-in"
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
                                <div className="relative border-b border-white/10 flex items-center px-4 py-3 bg-zinc-950/60">
                                    <MagnifyingGlassIcon
                                        className="h-5 w-5 text-emerald-400 shrink-0 ml-2"
                                        aria-hidden="true"
                                    />
                                    <ComboboxInput
                                        autoFocus
                                        className="w-full bg-transparent py-2 pl-3 pr-10 text-base text-white placeholder:text-zinc-500 focus:outline-none sm:text-sm font-medium"
                                        placeholder="Buscar producto por nombre..."
                                        onChange={(event) => setQuery(event.target.value)}
                                        displayValue={() => query}
                                    />
                                    {query && (
                                        <button
                                            type="button"
                                            onClick={() => setQuery('')}
                                            className="p-1 rounded-full text-zinc-400 hover:text-white hover:bg-white/10 transition-colors"
                                        >
                                            <XMarkIcon className="h-4 w-4" />
                                        </button>
                                    )}
                                    <kbd className="hidden sm:inline-flex items-center gap-1 ml-2 px-2 py-0.5 text-[10px] font-semibold text-zinc-500 bg-white/5 rounded border border-white/10">
                                        ESC
                                    </kbd>
                                </div>

                                {/* Results & Detail View Container */}
                                {filteredProducts.length > 0 ? (
                                    <ComboboxOptions
                                        as="div"
                                        static
                                        hold
                                        className="flex divide-x divide-white/10"
                                    >
                                        {/* Products List Pane */}
                                        <div className="max-h-[26rem] min-w-0 flex-auto scroll-py-3 overflow-y-auto p-4 custom-scrollbar">
                                            <div className="px-2 pb-2 text-[11px] font-extrabold uppercase tracking-wider text-zinc-400">
                                                {query === '' ? 'Sugerencias rápidas' : `Resultados (${filteredProducts.length})`}
                                            </div>

                                            <div className="space-y-1">
                                                {filteredProducts.map((product) => {
                                                    const price = tipoCliente === 'turista'
                                                        ? product.precioTurista
                                                        : tipoCliente === 'personal'
                                                        ? product.precioPersonal
                                                        : product.precioVenta;
                                                    const outOfStock = product.stock <= 0;

                                                    return (
                                                        <ComboboxOption
                                                            key={product.id}
                                                            value={product}
                                                            className="group flex cursor-pointer items-center justify-between rounded-xl p-3 select-none transition-all duration-200 border border-transparent data-focus:bg-emerald-500/10 data-focus:border-emerald-500/30 data-focus:text-white hover:bg-white/5"
                                                        >
                                                            <div className="flex items-center gap-3 min-w-0 flex-1">
                                                                <div className="relative h-10 w-10 shrink-0 rounded-lg bg-zinc-950 border border-white/10 p-1 flex items-center justify-center overflow-hidden">
                                                                    {product.imagen ? (
                                                                        <Image
                                                                            width={40}
                                                                            height={40}
                                                                            src={product.imagen}
                                                                            alt={product.nombre}
                                                                            className="h-full w-full object-contain"
                                                                        />
                                                                    ) : (
                                                                        <TagIcon className="h-4 w-4 text-zinc-500" />
                                                                    )}
                                                                </div>

                                                                <div className="min-w-0 flex-1">
                                                                    <span className="block text-sm font-bold text-zinc-200 group-hover:text-white truncate">
                                                                        {product.nombre}
                                                                    </span>
                                                                    <span className="block text-xs font-semibold text-emerald-400 mt-0.5">
                                                                        {formatPrice(price)}
                                                                    </span>
                                                                </div>
                                                            </div>

                                                            <div className="flex items-center gap-2 shrink-0 ml-3">
                                                                <span className={clsx(
                                                                    'text-[10px] font-extrabold px-2 py-0.5 rounded border uppercase',
                                                                    outOfStock
                                                                        ? 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                                                                        : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                                                                )}>
                                                                    {outOfStock ? 'Sin stock' : `${product.stock} un.`}
                                                                </span>
                                                                <ChevronRightIcon
                                                                    className="h-4 w-4 text-zinc-500 group-data-focus:text-emerald-400 group-data-focus:translate-x-0.5 transition-all"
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
                                            <div className="hidden sm:flex h-[26rem] w-72 shrink-0 flex-col justify-between p-6 bg-zinc-950/40">
                                                <div>
                                                    <div className="relative w-full h-36 rounded-2xl bg-zinc-950 border border-white/10 p-3 flex items-center justify-center overflow-hidden mb-4 shadow-inner">
                                                        {activeOption.imagen ? (
                                                            <Image
                                                                src={activeOption.imagen}
                                                                alt={activeOption.nombre}
                                                                className="h-full w-full object-contain"
                                                                width={140}
                                                                height={140}
                                                            />
                                                        ) : (
                                                            <TagIcon className="h-10 w-10 text-zinc-600" />
                                                        )}
                                                    </div>

                                                    <h3 className="text-base font-extrabold text-white leading-tight">
                                                        {activeOption.nombre}
                                                    </h3>

                                                    <dl className="mt-4 space-y-2.5 text-xs border-t border-white/10 pt-3">
                                                        <div className="flex justify-between items-center">
                                                            <dt className="text-zinc-400 font-medium">Tarifa ({tipoCliente === 'turista' ? 'Huésped' : tipoCliente === 'personal' ? 'Personal' : 'General'})</dt>
                                                            <dd className="font-extrabold text-emerald-400 text-sm">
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
                                                            <dt className="text-zinc-400 font-medium">Stock Disponible</dt>
                                                            <dd className={clsx('font-bold', activeOption.stock > 0 ? 'text-zinc-200' : 'text-rose-400')}>
                                                                {activeOption.stock} unidades
                                                            </dd>
                                                        </div>
                                                    </dl>
                                                </div>

                                                <button
                                                    type="button"
                                                    disabled={activeOption.stock <= 0}
                                                    className={clsx(
                                                        'w-full py-3 px-4 rounded-xl text-xs font-extrabold transition-all duration-200 flex items-center justify-center gap-2 shadow-lg cursor-pointer',
                                                        activeOption.stock <= 0
                                                            ? 'bg-zinc-800 text-zinc-500 cursor-not-allowed border border-white/5'
                                                            : 'bg-gradient-to-r from-emerald-500 to-teal-400 text-zinc-950 hover:from-emerald-400 hover:to-teal-300 shadow-emerald-500/20 hover:scale-[1.02] active:scale-[0.98]'
                                                    )}
                                                    onClick={(e) => {
                                                        e.preventDefault();
                                                        if (tipoCliente === '') {
                                                            addToast({
                                                                title: 'Seleccione Tipo de Cliente',
                                                                description: 'Debe elegir el tipo de tarifa en la vista principal',
                                                                color: 'warning',
                                                                timeout: 2000,
                                                            });
                                                            return;
                                                        }
                                                        addItemOrden(activeOption);
                                                    }}
                                                >
                                                    <SparklesIcon className="h-4 w-4" />
                                                    <span>Agregar al Carrito</span>
                                                </button>
                                            </div>
                                        )}
                                    </ComboboxOptions>
                                ) : (
                                    <div className="px-6 py-16 text-center">
                                        <ShoppingBagIcon className="mx-auto h-10 w-10 text-zinc-600 mb-3" />
                                        <p className="text-sm font-bold text-white">No se encontró ningún producto</p>
                                        <p className="mt-1 text-xs text-zinc-400 max-w-sm mx-auto">
                                            No se encontraron resultados para &quot;{query}&quot;. Intente buscar con otro nombre.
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