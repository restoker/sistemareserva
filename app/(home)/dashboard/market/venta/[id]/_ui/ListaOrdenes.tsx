import React from 'react';
import { TrashIcon, TagIcon, MinusIcon, PlusIcon } from '@heroicons/react/24/outline';
import { ProductoOrder } from './Store';
import formatPrice from '@/lib/format-price';
import { addToast } from '@heroui/react';

const ListaOrdenes = ({
    product,
    i,
    setOrden,
    orden,
    tipoCliente,
}: {
    product: ProductoOrder;
    i: number;
    setOrden: React.Dispatch<React.SetStateAction<ProductoOrder[]>>;
    orden: ProductoOrder[];
    tipoCliente: 'natural' | 'turista' | 'personal';
}) => {
    const updateQuantity = (valNum: number) => {
        if (isNaN(valNum)) return;
        if (valNum > product.stock) {
            addToast({
                title: 'Stock máximo alcanzado',
                description: `Solo hay ${product.stock} unidades disponibles de ${product.nombre}`,
                color: 'warning',
            });
            return;
        }
        if (valNum < 1) return;

        const nuevaOrden = [...orden];
        nuevaOrden[i] = { ...product, cantidad: valNum };
        setOrden(nuevaOrden);
    };

    const removerItem = () => {
        const nuevaOrden = [...orden];
        nuevaOrden.splice(i, 1);
        setOrden(nuevaOrden);
    };

    const precioUnitario =
        tipoCliente === 'turista'
            ? product.precioTurista
            : tipoCliente === 'personal'
              ? product.precioPersonal
              : product.precioVenta;

    const subtotalItem = Number(precioUnitario) * Number(product.cantidad);

    return (
        <li className="flex items-center justify-between gap-2.5 py-2.5 px-2 transition-colors hover:bg-zinc-50 group">
            <div className="flex items-center gap-2.5 min-w-0 flex-1">
                {/* Image Thumbnail */}
                <div className="relative w-9 h-9 shrink-0 rounded-md bg-zinc-50 border border-zinc-200 overflow-hidden flex items-center justify-center p-1">
                    {product.imagen ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                            src={product.imagen}
                            alt={product.nombre}
                            className="w-full h-full object-contain"
                        />
                    ) : (
                        <TagIcon className="h-4 w-4 text-zinc-400" />
                    )}
                </div>

                {/* Product Name & Unit Price */}
                <div className="min-w-0 flex-1">
                    <h4 className="text-xs font-medium text-zinc-950 truncate">
                        {product.nombre}
                    </h4>
                    <div className="flex items-center gap-1.5 text-xs text-zinc-600 tabular-nums mt-0.5">
                        <span>{formatPrice(precioUnitario)} c/u</span>
                        <span className="text-zinc-300">·</span>
                        <span>Disp. {product.stock}</span>
                    </div>
                </div>
            </div>

            {/* Stepper Controls & Subtotal */}
            <div className="flex items-center gap-2 shrink-0">
                <div className="inline-flex items-center rounded-md bg-white border border-zinc-300 h-7">
                    <button
                        type="button"
                        onClick={() => updateQuantity(product.cantidad - 1)}
                        disabled={product.cantidad <= 1}
                        aria-label={`Disminuir cantidad de ${product.nombre}`}
                        className="w-6 h-full flex items-center justify-center text-zinc-600 hover:text-zinc-950 hover:bg-zinc-100 disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer"
                    >
                        <MinusIcon className="w-3 h-3" />
                    </button>
                    <input
                        type="number"
                        value={product.cantidad}
                        onChange={(e) => updateQuantity(Number(e.target.value))}
                        aria-label={`Cantidad de ${product.nombre}`}
                        className="w-8 h-full text-xs font-semibold text-center text-zinc-950 bg-transparent tabular-nums focus:outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                        min={1}
                        max={product.stock}
                        required
                    />
                    <button
                        type="button"
                        onClick={() => updateQuantity(product.cantidad + 1)}
                        disabled={product.cantidad >= product.stock}
                        aria-label={`Aumentar cantidad de ${product.nombre}`}
                        className="w-6 h-full flex items-center justify-center text-zinc-600 hover:text-zinc-950 hover:bg-zinc-100 disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer"
                    >
                        <PlusIcon className="w-3 h-3" />
                    </button>
                </div>

                <span className="w-16 text-right text-xs font-semibold text-zinc-950 tabular-nums">
                    {formatPrice(subtotalItem)}
                </span>

                <button
                    type="button"
                    className="p-1.5 rounded-md text-zinc-500 hover:text-rose-700 hover:bg-rose-50 transition-colors cursor-pointer"
                    onClick={removerItem}
                    aria-label={`Quitar ${product.nombre} de la comanda`}
                    title="Quitar de la comanda"
                >
                    <TrashIcon className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
            </div>
        </li>
    );
};

export default ListaOrdenes;
