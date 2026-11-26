'use client';

import { Producto } from '@/interfaces';
import { reabastecerStore } from '@/store/reabastecerStore';
import {
    Dialog,
    DialogPanel,
    DialogBackdrop,
    DialogTitle,
} from '@headlessui/react';
import { ChevronRightIcon, MagnifyingGlassIcon, XMarkIcon } from '@heroicons/react/20/solid';
import { ShoppingBagIcon, TagIcon } from '@heroicons/react/24/outline';
import { addToast, cn } from '@heroui/react';
import Image from 'next/image';
import { useState } from 'react';
import formatPrice from '@/lib/format-price';

interface ReabastecerModalProps {
    productos: Producto[];
    selectedProduct: Producto | null;
    onSelectProduct: (product: Producto | null) => void;
}

export default function ModalAddProduct({
    productos,
    selectedProduct,
    onSelectProduct,
}: ReabastecerModalProps) {
    const [query, setQuery] = useState('');
    const [cantidadDraft, setCantidadDraft] = useState<{ productId: string; value: number | '' } | null>(null);
    const [precioDraft, setPrecioDraft] = useState<{ productId: string; value: number | '' } | null>(null);
    const { handleOpen, open, addProduct, idProducts } = reabastecerStore();

    const activePrecio: number | '' = (() => {
        if (!selectedProduct) return '';
        if (precioDraft && precioDraft.productId === selectedProduct.id) {
            return precioDraft.value;
        }
        const existingInOrder = idProducts.find((p) => p.productoId === selectedProduct.id);
        if (existingInOrder) return existingInOrder.precioCompra;
        return selectedProduct.precioCompra ? Number(selectedProduct.precioCompra) : '';
    })();

    const activeCantidad: number | '' = (() => {
        if (!selectedProduct) return '';
        if (cantidadDraft && cantidadDraft.productId === selectedProduct.id) {
            return cantidadDraft.value;
        }
        const existingInOrder = idProducts.find((p) => p.productoId === selectedProduct.id);
        return existingInOrder ? existingInOrder.cantidad : '';
    })();

    const recent = productos.slice(0, 6);

    const filteredProducts =
        query.trim() === ''
            ? recent
            : productos.filter((product) => {
                  const name = product.nombre.toLowerCase();
                  const place = (product.lugarVenta?.nombre || '').toLowerCase();
                  const q = query.toLowerCase().trim();
                  return name.includes(q) || place.includes(q);
              });

    const resetModalState = () => {
        handleOpen(false);
        setQuery('');
        setCantidadDraft(null);
        setPrecioDraft(null);
        onSelectProduct(null);
    };

    const handleChooseProduct = (product: Producto) => {
        onSelectProduct(product);
        setCantidadDraft(null);
        setPrecioDraft(null);
    };

    const numCantidad = Number(activeCantidad) || 0;
    const numPrecioCompra = Number(activePrecio) || 0;
    const subtotalLinea = Number((numCantidad * numPrecioCompra).toFixed(2));
    const projectedStock = (selectedProduct?.stock ?? 0) + numCantidad;

    const handleConfirm = () => {
        if (!selectedProduct) return;
        if (numPrecioCompra <= 0) {
            addToast({
                title: 'Precio inválido',
                description: 'El precio de compra unitario debe ser mayor a 0.',
                color: 'danger',
            });
            return;
        }
        if (numCantidad <= 0) {
            addToast({
                title: 'Cantidad inválida',
                description: 'La cantidad a ingresar debe ser mayor a 0.',
                color: 'danger',
            });
            return;
        }
        const { imagen, nombre, id } = selectedProduct;
        addProduct(
            {
                productoId: id,
                precioCompra: numPrecioCompra,
                cantidad: 0,
                nombre,
                imagen: imagen || '',
            },
            numCantidad,
            numPrecioCompra
        );
        resetModalState();
    };

    return (
        <Dialog className="relative z-50" open={open} onClose={resetModalState}>
            <DialogBackdrop
                transition
                className="fixed inset-0 bg-zinc-950/40 transition-opacity data-closed:opacity-0 data-enter:duration-200 data-enter:ease-out data-leave:duration-150 data-leave:ease-out"
            />

            <div className="fixed inset-0 z-10 w-screen overflow-y-auto p-4 sm:p-6 flex items-center justify-center">
                <DialogPanel
                    transition
                    className="light-form w-full max-w-xl transform overflow-hidden rounded-lg bg-white border border-zinc-200 text-zinc-950 shadow-lg transition-[transform,opacity] data-closed:scale-95 data-closed:opacity-0 data-enter:duration-200 data-enter:ease-out data-leave:duration-150 data-leave:ease-out relative" // taste-skill-ignore
                >
                    {/* Header */}
                    <div className="px-5 py-4 border-b border-zinc-200 flex items-start justify-between gap-4">
                        <div>
                            <DialogTitle as="h2" className="text-base font-semibold text-zinc-950">
                                Agregar producto a la orden
                            </DialogTitle>
                            <p className="text-xs text-zinc-600 mt-0.5">
                                Selecciona un producto del catálogo para definir precio de compra y cantidad.
                            </p>
                        </div>
                        <button
                            type="button"
                            onClick={resetModalState}
                            aria-label="Cerrar diálogo"
                            className="p-1.5 rounded-md text-zinc-500 hover:text-zinc-950 hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-zinc-900 transition-colors cursor-pointer shrink-0"
                        >
                            <XMarkIcon className="size-4" aria-hidden="true" />
                        </button>
                    </div>

                    <div className="p-5 sm:p-6 space-y-5">
                        {/* Step 1: Product Search List */}
                        {!selectedProduct && (
                            <div className="space-y-4">
                                <div className="relative">
                                    <input
                                        autoFocus
                                        type="search"
                                        value={query}
                                        onChange={(event) => setQuery(event.target.value)}
                                        placeholder="Buscar producto por nombre o punto de venta..."
                                        aria-label="Buscar producto"
                                        className="h-10 w-full rounded-md border border-zinc-300 bg-white pl-9 pr-3 text-sm text-zinc-950 placeholder:text-zinc-500 focus:border-zinc-900 focus:outline-none focus:ring-1 focus:ring-zinc-900 transition-colors"
                                    />
                                    <MagnifyingGlassIcon
                                        className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 size-4 text-zinc-500"
                                        aria-hidden="true"
                                    />
                                </div>

                                <div className="space-y-2">
                                    <div className="flex items-center justify-between text-xs text-zinc-600">
                                        <span>
                                            {query.trim() === ''
                                                ? 'Catálogo disponible'
                                                : `Resultados (${filteredProducts.length})`}
                                        </span>
                                        <span className="tabular-nums">{productos.length} en inventario</span>
                                    </div>

                                    {filteredProducts.length === 0 ? (
                                        <div className="py-8 px-4 text-center border border-dashed border-zinc-300 rounded-md bg-zinc-50/60">
                                            <ShoppingBagIcon
                                                className="size-6 text-zinc-400 mx-auto mb-1.5"
                                                aria-hidden="true"
                                            />
                                            <p className="text-sm font-medium text-zinc-900">
                                                No se encontraron coincidencias
                                            </p>
                                            <p className="text-xs text-zinc-600 mt-0.5">
                                                No existe un producto que coincida con &quot;{query}&quot;.
                                            </p>
                                        </div>
                                    ) : (
                                        <ul className="max-h-72 overflow-y-auto divide-y divide-zinc-100 border border-zinc-200 rounded-md">
                                            {filteredProducts.map((product) => {
                                                const stock = product.stock ?? 0;
                                                const isLow = stock <= 5;
                                                const alreadyAdded = idProducts.some(
                                                    (p) => p.productoId === product.id
                                                );

                                                return (
                                                    <li key={product.id}>
                                                        <button
                                                            type="button"
                                                            onClick={() => handleChooseProduct(product)}
                                                            className="w-full text-left flex items-center justify-between gap-3 px-3 py-2.5 bg-white hover:bg-zinc-50 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-zinc-900 transition-colors cursor-pointer"
                                                        >
                                                            <div className="flex items-center gap-3 min-w-0">
                                                                <div className="size-9 rounded-md bg-zinc-50 border border-zinc-200 overflow-hidden relative shrink-0 flex items-center justify-center">
                                                                    {product.imagen ? (
                                                                        <Image
                                                                            src={product.imagen}
                                                                            alt={product.nombre}
                                                                            fill
                                                                            className="object-cover"
                                                                        />
                                                                    ) : (
                                                                        <TagIcon
                                                                            className="size-4 text-zinc-500"
                                                                            aria-hidden="true"
                                                                        />
                                                                    )}
                                                                </div>
                                                                <div className="min-w-0">
                                                                    <div className="flex items-center gap-2">
                                                                        <span className="text-sm font-medium text-zinc-950 truncate">
                                                                            {product.nombre}
                                                                        </span>
                                                                        {alreadyAdded && (
                                                                            <span className="inline-flex flex-none whitespace-nowrap px-1.5 py-0.5 rounded text-xs font-medium bg-zinc-100 text-zinc-700 border border-zinc-200">
                                                                                En orden
                                                                            </span>
                                                                        )}
                                                                    </div>
                                                                    <p className="text-xs text-zinc-600 tabular-nums mt-0.5">
                                                                        Stock:{' '}
                                                                        <span
                                                                            className={cn(
                                                                                'font-medium',
                                                                                stock <= 0
                                                                                    ? 'text-rose-700'
                                                                                    : isLow
                                                                                      ? 'text-amber-800'
                                                                                      : 'text-zinc-800'
                                                                            )}
                                                                        >
                                                                            {stock} unds
                                                                        </span>
                                                                        {product.lugarVenta?.nombre
                                                                            ? ` · ${product.lugarVenta.nombre}`
                                                                            : ''}
                                                                    </p>
                                                                </div>
                                                            </div>
                                                            <ChevronRightIcon
                                                                className="size-4 text-zinc-400 shrink-0"
                                                                aria-hidden="true"
                                                            />
                                                        </button>
                                                    </li>
                                                );
                                            })}
                                        </ul>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* Step 2: Price & Quantity Form */}
                        {selectedProduct && (
                            <div className="space-y-5">
                                <div className="flex items-center justify-between gap-3 p-3.5 rounded-md bg-zinc-50 border border-zinc-200">
                                    <div className="flex items-center gap-3 min-w-0">
                                        <div className="size-11 rounded-md bg-white border border-zinc-200 overflow-hidden relative shrink-0 flex items-center justify-center">
                                            {selectedProduct.imagen ? (
                                                <Image
                                                    src={selectedProduct.imagen}
                                                    alt={selectedProduct.nombre}
                                                    fill
                                                    className="object-cover"
                                                />
                                            ) : (
                                                <TagIcon
                                                    className="size-5 text-zinc-500"
                                                    aria-hidden="true"
                                                />
                                            )}
                                        </div>
                                        <div className="min-w-0">
                                            <h3 className="text-sm font-semibold text-zinc-950 truncate">
                                                {selectedProduct.nombre}
                                            </h3>
                                            <p className="text-xs text-zinc-600 tabular-nums mt-0.5">
                                                Stock actual:{' '}
                                                <span className="font-medium text-zinc-900">
                                                    {selectedProduct.stock ?? 0} unds
                                                </span>
                                            </p>
                                        </div>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            onSelectProduct(null);
                                            setCantidadDraft(null);
                                            setPrecioDraft(null);
                                        }}
                                        className="text-xs font-medium text-zinc-700 hover:text-zinc-950 hover:underline focus-visible:outline-2 focus-visible:outline-zinc-900 rounded cursor-pointer shrink-0"
                                    >
                                        Cambiar
                                    </button>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div>
                                        <label
                                            htmlFor="precioCompra"
                                            className="block text-sm font-medium text-zinc-800 mb-1.5"
                                        >
                                            Precio unitario (S/)
                                        </label>
                                        <input
                                            id="precioCompra"
                                            type="number"
                                            min={0}
                                            step="0.01"
                                            placeholder="Ej. 15.50"
                                            value={activePrecio}
                                            onChange={(e) =>
                                                setPrecioDraft({
                                                    productId: selectedProduct.id,
                                                    value: e.target.value === '' ? '' : Number(e.target.value),
                                                })
                                            }
                                            onKeyDown={(e) => {
                                                if (e.key === 'Enter') {
                                                    e.preventDefault();
                                                    handleConfirm();
                                                }
                                            }}
                                            className="h-10 w-full rounded-md border border-zinc-300 bg-white px-3 text-sm text-zinc-950 placeholder:text-zinc-500 focus:border-zinc-900 focus:outline-none focus:ring-1 focus:ring-zinc-900 tabular-nums transition-colors"
                                        />
                                    </div>

                                    <div>
                                        <label
                                            htmlFor="cantidad"
                                            className="block text-sm font-medium text-zinc-800 mb-1.5"
                                        >
                                            Cantidad a ingresar
                                        </label>
                                        <input
                                            autoFocus
                                            id="cantidad"
                                            type="number"
                                            min={1}
                                            step="1"
                                            placeholder="Ej. 24"
                                            value={activeCantidad}
                                            onChange={(e) =>
                                                setCantidadDraft({
                                                    productId: selectedProduct.id,
                                                    value: e.target.value === '' ? '' : Number(e.target.value),
                                                })
                                            }
                                            onKeyDown={(e) => {
                                                if (e.key === 'Enter') {
                                                    e.preventDefault();
                                                    handleConfirm();
                                                }
                                            }}
                                            className="h-10 w-full rounded-md border border-zinc-300 bg-white px-3 text-sm text-zinc-950 placeholder:text-zinc-500 focus:border-zinc-900 focus:outline-none focus:ring-1 focus:ring-zinc-900 tabular-nums transition-colors"
                                        />
                                    </div>
                                </div>

                                <div className="rounded-md border border-zinc-200 bg-zinc-50 px-3.5 py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                                    <span className="text-zinc-600 tabular-nums">
                                        Stock proyectado:{' '}
                                        <strong className="font-medium text-zinc-950">
                                            {projectedStock} unds
                                        </strong>
                                    </span>
                                    <span className="text-zinc-600 tabular-nums">
                                        Subtotal línea:{' '}
                                        <strong className="font-semibold text-zinc-950">
                                            {formatPrice(subtotalLinea)}
                                        </strong>
                                    </span>
                                </div>

                                <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 pt-1">
                                    <button
                                        type="button"
                                        onClick={resetModalState}
                                        className="inline-flex h-9 items-center justify-center rounded-md border border-zinc-300 bg-white hover:bg-zinc-50 hover:border-zinc-400 px-3.5 text-sm font-medium text-zinc-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 transition-colors cursor-pointer"
                                    >
                                        Cancelar
                                    </button>
                                    <button
                                        type="button"
                                        onClick={handleConfirm}
                                        className="inline-flex h-9 items-center justify-center rounded-md bg-zinc-900 hover:bg-zinc-800 px-4 text-sm font-medium text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 transition-colors cursor-pointer"
                                    >
                                        Agregar a la orden
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </DialogPanel>
            </div>
        </Dialog>
    );
}
