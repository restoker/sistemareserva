import React from 'react';
import { TrashIcon, TagIcon } from '@heroicons/react/24/outline';
import { ProductoOrder } from './Store';
import formatPrice from '@/lib/format-price';
import { addToast } from '@heroui/react';

const ListaOrdenes = ({ product, i, setOrden, orden, tipoCliente }: { product: ProductoOrder, i: number, setOrden: any, orden: any, tipoCliente: 'natural' | 'turista' | 'personal' }) => {

    const handleChangeSelect = (value: string) => {
        const valNum = Number(value);
        if (valNum > product.stock) {
            addToast({
                title: 'Error de Stock',
                description: `La cantidad ingresada supera el stock disponible (${product.stock} Unidades)`,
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

    const precioUnitario = tipoCliente === 'turista' 
        ? product.precioTurista 
        : tipoCliente === 'personal' 
        ? product.precioPersonal 
        : product.precioVenta;

    return (
        <li className="flex items-center justify-between py-3 px-2 transition-colors rounded-xl hover:bg-white/5 group">
            <div className="flex items-center gap-3 min-w-0 flex-1">
                {/* Image Thumbnail */}
                <div className="relative w-11 h-11 shrink-0 rounded-xl bg-zinc-950 border border-white/10 overflow-hidden flex items-center justify-center p-1">
                    {product.imagen ? (
                        <img
                            src={product.imagen}
                            alt={product.nombre}
                            className="w-full h-full object-contain"
                        />
                    ) : (
                        <TagIcon className="h-5 w-5 text-zinc-500" />
                    )}
                </div>

                {/* Info */}
                <div className="min-w-0 flex-1">
                    <h4 className="text-xs font-bold text-zinc-100 truncate group-hover:text-white transition-colors">
                        {product.nombre}
                    </h4>
                    <p className="text-xs font-extrabold text-emerald-400 mt-0.5">
                        {formatPrice(precioUnitario)}
                    </p>
                </div>
            </div>

            {/* Controls */}
            <div className="flex items-center gap-3 shrink-0 ml-2">
                <input
                    type="number"
                    value={product.cantidad}
                    onChange={(e) => handleChangeSelect(e.target.value)}
                    className="w-14 px-2 py-1 text-xs font-extrabold text-center text-white bg-zinc-950 border border-white/15 rounded-lg focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 shadow-inner"
                    min={1}
                    max={product.stock}
                    required
                />

                <button
                    type="button"
                    className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20 transition-all duration-200 cursor-pointer active:scale-95"
                    onClick={removerItem}
                    title="Eliminar de la orden"
                >
                    <TrashIcon className="h-4 w-4" aria-hidden="true" />
                </button>
            </div>
        </li>
    );
};

export default ListaOrdenes;