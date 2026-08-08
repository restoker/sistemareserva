'use client';

import { Producto } from '@/interfaces';
import { reabastecerStore } from '@/store/reabastecerStore';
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
import { UsersIcon, XCircleIcon, SparklesIcon, TagIcon } from '@heroicons/react/24/outline';
import { addToast } from '@heroui/react';
import Image from 'next/image';
import { useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

function classNames(...classes: string[]) {
    return classes.filter(Boolean).join(' ');
}

interface ReabastecerModal {
    productos: Producto[];
}

const ModalAddProduct = ({ productos }: ReabastecerModal) => {
    const compraRef = useRef<HTMLInputElement>(null);
    const cantidadRef = useRef<HTMLInputElement>(null);
    const [query, setQuery] = useState('');
    const [option, setOption] = useState<Producto | null>(null);
    const [isseted, setIsSeted] = useState(false);
    const [cantidad, setCantidad] = useState(0);
    const [precioCompra, setPrecioCompra] = useState(0);
    const { handleOpen, open, addProduct } = reabastecerStore();

    const recent = productos.slice(0, 4);

    const filteredPeople =
        query === ''
            ? []
            : productos.filter((product) => {
                return product.nombre.toLowerCase().includes(query.toLowerCase());
            });

    return (
        <Dialog
            className="relative z-50"
            open={open}
            onClose={() => {
                handleOpen(false);
                setQuery('');
                setIsSeted(false);
                setCantidad(0);
                setPrecioCompra(0);
                setOption(null);
            }}
        >
            <DialogBackdrop
                transition
                className="fixed inset-0 bg-zinc-950/80 backdrop-blur-xl transition-opacity data-closed:opacity-0 data-enter:duration-300 data-enter:ease-out data-leave:duration-200 data-leave:ease-in"
            />

            <div className="fixed inset-0 z-10 w-screen overflow-y-auto p-4 sm:p-6 md:p-10 flex items-center justify-center">
                <DialogPanel
                    transition
                    className="w-full max-w-2xl transform overflow-hidden rounded-3xl bg-zinc-900 border border-zinc-800 text-zinc-100 shadow-2xl transition-all data-closed:scale-95 data-closed:opacity-0 data-enter:duration-300 data-enter:ease-out data-leave:duration-200 data-leave:ease-in relative"
                >
                    <div className="p-6 border-b border-zinc-800 flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                            <SparklesIcon className="w-5 h-5 text-lime-400" />
                            <h2 className="text-base font-bold text-zinc-100">Agregar Producto a Reabastecer</h2>
                        </div>
                        <button
                            type="button"
                            onClick={() => {
                                handleOpen(false);
                                setQuery('');
                                setIsSeted(false);
                                setCantidad(0);
                                setPrecioCompra(0);
                                setOption(null);
                            }}
                            className="p-1 rounded-lg text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 transition-colors cursor-pointer"
                        >
                            <XCircleIcon className="w-5 h-5" />
                        </button>
                    </div>

                    <Combobox
                        onChange={(person) => {
                            if (person) {
                                // optional selection handler
                            }
                        }}
                    >
                        {({ activeOption }: { activeOption: any }) => (
                            <div className="p-6 space-y-6">
                                {!isseted && (
                                    <div className="relative">
                                        <ComboboxInput
                                            autoFocus
                                            className="w-full rounded-2xl bg-zinc-950 border border-zinc-800 pl-11 pr-4 py-3.5 text-sm text-zinc-100 placeholder-zinc-500 focus:border-lime-500 focus:outline-none focus:ring-1 focus:ring-lime-500 transition-all"
                                            placeholder="Buscar producto por nombre..."
                                            onChange={(event) => setQuery(event.target.value)}
                                        />
                                        <MagnifyingGlassIcon
                                            className="pointer-events-none absolute left-4 top-1/2 -tranzinc-y-1/2 w-5 h-5 text-zinc-500"
                                            aria-hidden="true"
                                        />
                                    </div>
                                )}

                                {!isseted && (
                                    <div className="max-h-72 overflow-y-auto space-y-2 pr-1 custom-scrollbar">
                                        <h3 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">
                                            {query === '' ? 'Productos Recientes' : 'Resultados de Búsqueda'}
                                        </h3>
                                        {(query === '' ? recent : filteredPeople).map((product) => (
                                            <div
                                                key={product.id}
                                                onClick={() => {
                                                    setIsSeted(true);
                                                    setOption(product);
                                                }}
                                                className="group flex items-center justify-between p-3 rounded-2xl bg-zinc-950/60 border border-zinc-800/80 hover:border-lime-500/40 hover:bg-zinc-950 transition-all cursor-pointer"
                                            >
                                                <div className="flex items-center gap-3">
                                                    <div className="w-10 h-10 rounded-xl bg-zinc-900 overflow-hidden relative shrink-0 border border-zinc-800">
                                                        {product.imagen ? (
                                                            <Image
                                                                src={product.imagen}
                                                                alt={product.nombre}
                                                                fill
                                                                className="object-cover"
                                                            />
                                                        ) : (
                                                            <TagIcon className="w-5 h-5 text-zinc-600 m-auto" />
                                                        )}
                                                    </div>
                                                    <div>
                                                        <p className="text-xs font-bold text-zinc-200 group-hover:text-lime-400 transition-colors">
                                                            {product.nombre}
                                                        </p>
                                                        <p className="text-[11px] text-zinc-500">
                                                            Stock actual: {product.stock} unidades
                                                        </p>
                                                    </div>
                                                </div>
                                                <ChevronRightIcon className="w-4 h-4 text-zinc-600 group-hover:text-lime-400 transition-colors" />
                                            </div>
                                        ))}
                                    </div>
                                )}

                                {isseted && option && (
                                    <motion.div
                                        initial={{ opacity: 0, scale: 0.98 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        className="space-y-6"
                                    >
                                        <div className="flex items-center justify-between p-4 rounded-2xl bg-zinc-950 border border-zinc-800">
                                            <div className="flex items-center gap-4">
                                                <div className="w-14 h-14 rounded-2xl bg-zinc-900 overflow-hidden relative shrink-0 border border-zinc-800">
                                                    {option.imagen ? (
                                                        <Image
                                                            src={option.imagen}
                                                            alt={option.nombre}
                                                            fill
                                                            className="object-cover"
                                                        />
                                                    ) : (
                                                        <TagIcon className="w-6 h-6 text-zinc-600 m-auto" />
                                                    )}
                                                </div>
                                                <div>
                                                    <h3 className="text-sm font-bold text-zinc-100">{option.nombre}</h3>
                                                    <p className="text-xs text-zinc-400 mt-0.5">
                                                        Stock en Inventario: <span className="text-lime-400 font-semibold">{option.stock} Und.</span>
                                                    </p>
                                                </div>
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setOption(null);
                                                    setIsSeted(false);
                                                    setCantidad(0);
                                                    setPrecioCompra(0);
                                                }}
                                                className="text-xs font-semibold text-zinc-400 hover:text-rose-400 transition-colors cursor-pointer"
                                            >
                                                Cambiar
                                            </button>
                                        </div>

                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                            <div className="space-y-2">
                                                <label htmlFor="precioCompra" className="block text-xs font-semibold uppercase tracking-wider text-zinc-300">
                                                    Precio de Compra (S/) x Unidad
                                                </label>
                                                <input
                                                    ref={compraRef}
                                                    id="precioCompra"
                                                    type="number"
                                                    min={0}
                                                    step="0.01"
                                                    placeholder="Ej: 15.50"
                                                    value={precioCompra || ''}
                                                    onChange={(e) => setPrecioCompra(Number(e.target.value))}
                                                    className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-4 py-3 text-sm text-zinc-100 focus:border-lime-500 focus:outline-none focus:ring-1 focus:ring-lime-500"
                                                />
                                            </div>

                                            <div className="space-y-2">
                                                <label htmlFor="cantidad" className="block text-xs font-semibold uppercase tracking-wider text-zinc-300">
                                                    Cantidad a Ingresar
                                                </label>
                                                <input
                                                    ref={cantidadRef}
                                                    id="cantidad"
                                                    type="number"
                                                    min={1}
                                                    step="1"
                                                    placeholder="Ej: 24"
                                                    value={cantidad || ''}
                                                    onChange={(e) => setCantidad(Number(e.target.value))}
                                                    className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-4 py-3 text-sm text-zinc-100 focus:border-lime-500 focus:outline-none focus:ring-1 focus:ring-lime-500"
                                                />
                                            </div>
                                        </div>

                                        <button
                                            type="button"
                                            className="w-full py-3.5 px-4 rounded-xl bg-linear-to-r from-lime-500 to-lime-400 text-zinc-950 font-bold text-sm shadow-lg shadow-lime-500/20 hover:from-lime-400 hover:to-lime-300 transition-all cursor-pointer"
                                            onClick={() => {
                                                if (precioCompra <= 0) {
                                                    addToast({
                                                        title: 'Precio inválido',
                                                        description: 'El precio de compra debe ser mayor a 0',
                                                        color: 'danger',
                                                    });
                                                    return;
                                                }
                                                if (cantidad <= 0) {
                                                    addToast({
                                                        title: 'Cantidad inválida',
                                                        description: 'La cantidad debe ser mayor a 0',
                                                        color: 'danger',
                                                    });
                                                    return;
                                                }
                                                const { imagen, nombre, id } = option as Producto;
                                                const producto = {
                                                    productoId: id,
                                                    precioCompra: precioCompra,
                                                    cantidad: 0,
                                                    nombre,
                                                    imagen: imagen || '',
                                                };
                                                addProduct(producto, cantidad, precioCompra);
                                                setIsSeted(false);
                                                setCantidad(0);
                                                setPrecioCompra(0);
                                                setOption(null);
                                                handleOpen(false);
                                            }}
                                        >
                                            Confirmar e Insertar a la Orden
                                        </button>
                                    </motion.div>
                                )}

                                {query !== '' && filteredPeople.length === 0 && !isseted && (
                                    <div className="py-10 text-center space-y-2">
                                        <UsersIcon className="w-8 h-8 text-zinc-600 mx-auto" />
                                        <p className="text-sm font-semibold text-zinc-300">No se encontraron resultados</p>
                                        <p className="text-xs text-zinc-500">
                                            No existe ningún producto registrado con el nombre &quot;{query}&quot;.
                                        </p>
                                    </div>
                                )}
                            </div>
                        )}
                    </Combobox>
                </DialogPanel>
            </div>
        </Dialog>
    );
};

export default ModalAddProduct;