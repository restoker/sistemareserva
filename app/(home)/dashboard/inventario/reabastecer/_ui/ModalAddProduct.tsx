'use client';

import { Producto } from '@/interfaces';
import { reabastecerStore } from '@/store/reabastecerStore';
import {
    Combobox,
    ComboboxInput,
    Dialog,
    DialogPanel,
    DialogBackdrop,
} from '@headlessui/react';
import { ChevronRightIcon, MagnifyingGlassIcon, XMarkIcon } from '@heroicons/react/20/solid';
import { ShoppingBagIcon, TagIcon } from '@heroicons/react/24/outline';
import { addToast } from '@heroui/react';
import Image from 'next/image';
import { useRef, useState } from 'react';
import formatPrice from '@/lib/format-price';

interface ReabastecerModalProps {
    productos: Producto[];
}

export default function ModalAddProduct({ productos }: ReabastecerModalProps) {
    const compraRef = useRef<HTMLInputElement>(null);
    const cantidadRef = useRef<HTMLInputElement>(null);
    const [query, setQuery] = useState('');
    const [option, setOption] = useState<Producto | null>(null);
    const [isseted, setIsSeted] = useState(false);
    const [cantidad, setCantidad] = useState<number | ''>('');
    const [precioCompra, setPrecioCompra] = useState<number | ''>('');
    const { handleOpen, open, addProduct } = reabastecerStore();

    const recent = productos.slice(0, 5);

    const filteredProducts =
        query === ''
            ? []
            : productos.filter((product) => {
                const name = product.nombre.toLowerCase();
                const q = query.toLowerCase().trim();
                return name.includes(q);
            });

    const resetModalState = () => {
        handleOpen(false);
        setQuery('');
        setIsSeted(false);
        setCantidad('');
        setPrecioCompra('');
        setOption(null);
    };

    const numCantidad = Number(cantidad) || 0;
    const numPrecioCompra = Number(precioCompra) || 0;
    const subtotalLinea = numCantidad * numPrecioCompra;

    return (
        <Dialog
            className="relative z-50 font-sans"
            open={open}
            onClose={resetModalState}
        >
            <DialogBackdrop
                transition
                className="fixed inset-0 bg-black/80 transition-opacity data-closed:opacity-0 data-enter:duration-200 data-enter:ease-out data-leave:duration-150 data-leave:ease-out"
            />

            <div className="fixed inset-0 z-10 w-screen overflow-y-auto p-4 sm:p-6 flex items-center justify-center">
                <DialogPanel
                    transition
                    className="w-full max-w-xl transform overflow-hidden rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-100 transition-[transform,opacity] data-closed:scale-95 data-closed:opacity-0 data-enter:duration-200 data-enter:ease-out data-leave:duration-150 data-leave:ease-out relative"
                >
                    {/* Header */}
                    <div className="p-5 border-b border-zinc-800 flex items-center justify-between">
                        <div>
                            <h2 className="text-base font-semibold text-zinc-100">
                                Agregar producto a la orden
                            </h2>
                            <p className="text-xs text-zinc-400 mt-0.5">
                                Seleccione un producto del inventario para definir precio unitario y cantidad.
                            </p>
                        </div>
                        <button
                            type="button"
                            onClick={resetModalState}
                            className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 transition-colors cursor-pointer"
                        >
                            <XMarkIcon className="w-5 h-5" />
                        </button>
                    </div>

                    <Combobox onChange={() => {}}>
                        <div className="p-5 sm:p-6 space-y-5">
                            {/* Product Search Box */}
                            {!isseted && (
                                <div className="space-y-4">
                                    <div className="relative">
                                        <ComboboxInput
                                            autoFocus
                                            className="w-full rounded-lg bg-zinc-950 border border-zinc-800 pl-10 pr-4 py-2 text-sm text-zinc-100 placeholder-zinc-500 focus:border-zinc-500 focus:outline-none focus:ring-1 focus:ring-zinc-500 transition-colors"
                                            placeholder="Buscar producto por nombre o código..."
                                            onChange={(event) => setQuery(event.target.value)}
                                        />
                                        <MagnifyingGlassIcon
                                            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500"
                                            aria-hidden="true"
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <span className="text-xs font-medium text-zinc-400 block">
                                            {query === '' ? 'Productos recientes' : `Resultados (${filteredProducts.length})`}
                                        </span>

                                        <div className="max-h-72 overflow-y-auto space-y-1.5 pr-1">
                                            {(query === '' ? recent : filteredProducts).map((product) => (
                                                <div
                                                    key={product.id}
                                                    onClick={() => {
                                                        setIsSeted(true);
                                                        setOption(product);
                                                        if (product.precioCompra) {
                                                            setPrecioCompra(Number(product.precioCompra));
                                                        }
                                                    }}
                                                    className="group flex items-center justify-between p-2.5 rounded-lg bg-zinc-950/60 border border-zinc-800/80 hover:border-zinc-700 hover:bg-zinc-950 transition-colors cursor-pointer"
                                                >
                                                    <div className="flex items-center gap-3 min-w-0">
                                                        <div className="w-9 h-9 rounded-md bg-zinc-900 border border-zinc-800 overflow-hidden relative shrink-0 flex items-center justify-center">
                                                            {product.imagen ? (
                                                                <Image
                                                                    src={product.imagen}
                                                                    alt={product.nombre}
                                                                    fill
                                                                    className="object-cover"
                                                                />
                                                            ) : (
                                                                <TagIcon className="w-4 h-4 text-zinc-600" />
                                                            )}
                                                        </div>
                                                        <div className="min-w-0">
                                                            <p className="text-xs font-semibold text-zinc-100 group-hover:text-emerald-400 transition-colors truncate">
                                                                {product.nombre}
                                                            </p>
                                                            <p className="text-[11px] text-zinc-400 tabular-nums">
                                                                Stock actual: <span className="text-zinc-300">{product.stock} unds</span>
                                                            </p>
                                                        </div>
                                                    </div>
                                                    <ChevronRightIcon className="w-4 h-4 text-zinc-500 group-hover:text-zinc-300 transition-colors shrink-0" />
                                                </div>
                                            ))}

                                            {query !== '' && filteredProducts.length === 0 && (
                                                <div className="py-8 text-center border border-dashed border-zinc-800 rounded-lg">
                                                    <ShoppingBagIcon className="w-7 h-7 text-zinc-600 mx-auto mb-1.5" />
                                                    <p className="text-xs font-medium text-zinc-300">
                                                        No se encontraron coincidencias
                                                    </p>
                                                    <p className="text-[11px] text-zinc-500 mt-0.5">
                                                        No existe un producto con el nombre &quot;{query}&quot;.
                                                    </p>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Product Selected Form */}
                            {isseted && option && (
                                <div className="space-y-5">
                                    <div className="flex items-center justify-between p-3.5 rounded-lg bg-zinc-950 border border-zinc-800">
                                        <div className="flex items-center gap-3 min-w-0">
                                            <div className="w-11 h-11 rounded-md bg-zinc-900 border border-zinc-800 overflow-hidden relative shrink-0 flex items-center justify-center">
                                                {option.imagen ? (
                                                    <Image
                                                        src={option.imagen}
                                                        alt={option.nombre}
                                                        fill
                                                        className="object-cover"
                                                    />
                                                ) : (
                                                    <TagIcon className="w-5 h-5 text-zinc-600" />
                                                )}
                                            </div>
                                            <div className="min-w-0">
                                                <h3 className="text-xs font-bold text-zinc-100 truncate">{option.nombre}</h3>
                                                <p className="text-[11px] text-zinc-400 tabular-nums mt-0.5">
                                                    Stock actual en almacén: <span className="text-zinc-200 font-semibold">{option.stock} unds</span>
                                                </p>
                                            </div>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setOption(null);
                                                setIsSeted(false);
                                                setCantidad('');
                                                setPrecioCompra('');
                                            }}
                                            className="text-xs font-medium text-zinc-400 hover:text-white transition-colors cursor-pointer shrink-0 ml-3"
                                        >
                                            Cambiar
                                        </button>
                                    </div>

                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        <div className="space-y-1.5">
                                            <label htmlFor="precioCompra" className="block text-xs font-medium text-zinc-300">
                                                Precio de compra unitario (S/)
                                            </label>
                                            <input
                                                ref={compraRef}
                                                id="precioCompra"
                                                type="number"
                                                min={0}
                                                step="0.01"
                                                placeholder="Ej: 15.50"
                                                value={precioCompra}
                                                onChange={(e) => setPrecioCompra(e.target.value === '' ? '' : Number(e.target.value))}
                                                className="w-full rounded-lg bg-zinc-950 border border-zinc-800 px-3 py-2 text-sm text-zinc-100 placeholder-zinc-600 focus:border-zinc-500 focus:outline-none focus:ring-1 focus:ring-zinc-500 tabular-nums"
                                            />
                                        </div>

                                        <div className="space-y-1.5">
                                            <label htmlFor="cantidad" className="block text-xs font-medium text-zinc-300">
                                                Cantidad a ingresar
                                            </label>
                                            <input
                                                ref={cantidadRef}
                                                id="cantidad"
                                                type="number"
                                                min={1}
                                                step="1"
                                                placeholder="Ej: 24"
                                                value={cantidad}
                                                onChange={(e) => setCantidad(e.target.value === '' ? '' : Number(e.target.value))}
                                                className="w-full rounded-lg bg-zinc-950 border border-zinc-800 px-3 py-2 text-sm text-zinc-100 placeholder-zinc-600 focus:border-zinc-500 focus:outline-none focus:ring-1 focus:ring-zinc-500 tabular-nums"
                                            />
                                        </div>
                                    </div>

                                    {numPrecioCompra > 0 && numCantidad > 0 && (
                                        <div className="p-3 rounded-lg bg-zinc-950 border border-zinc-800 flex items-center justify-between text-xs">
                                            <span className="text-zinc-400">Subtotal de esta línea:</span>
                                            <span className="font-semibold tabular-nums text-zinc-100">
                                                {formatPrice(subtotalLinea)}
                                            </span>
                                        </div>
                                    )}

                                    <button
                                        type="button"
                                        className="w-full h-10 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs sm:text-sm transition-colors cursor-pointer flex items-center justify-center gap-2"
                                        onClick={() => {
                                            if (numPrecioCompra <= 0) {
                                                addToast({
                                                    title: 'Precio inválido',
                                                    description: 'El precio de compra unitario debe ser mayor a 0',
                                                    color: 'danger',
                                                });
                                                return;
                                            }
                                            if (numCantidad <= 0) {
                                                addToast({
                                                    title: 'Cantidad inválida',
                                                    description: 'La cantidad a ingresar debe ser mayor a 0',
                                                    color: 'danger',
                                                });
                                                return;
                                            }
                                            const { imagen, nombre, id } = option as Producto;
                                            const producto = {
                                                productoId: id,
                                                precioCompra: numPrecioCompra,
                                                cantidad: 0,
                                                nombre,
                                                imagen: imagen || '',
                                            };
                                            addProduct(producto, numCantidad, numPrecioCompra);
                                            resetModalState();
                                        }}
                                    >
                                        <span>Confirmar e insertar a la orden</span>
                                    </button>
                                </div>
                            )}
                        </div>
                    </Combobox>
                </DialogPanel>
            </div>
        </Dialog>
    );
}
