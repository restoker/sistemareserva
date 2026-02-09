import React from 'react'
import { TrashIcon } from '@heroicons/react/24/outline';
import { ProductoOrder } from './Store';
import formatPrice from '@/lib/format-price';
import { addToast } from '@heroui/react';


const ListaOrdenes = ({ product, i, setOrden, orden }: { product: ProductoOrder, i: number, setOrden: any, orden: any }) => {

    const handleChangeSelect = (value: string) => {
        if (Number(value) > product.stock) {
            addToast({
                title: 'Error',
                description: `La cantidad ingresada es mayor al stock de ${product.stock} Unidades`,
                color: 'warning',
            })
            return;
        }
        product.cantidad = Number(value);
        const nuevaOrden = [...orden];
        nuevaOrden[i] = product;
        setOrden(nuevaOrden);
    }

    const removerItem = () => {
        // if (!i) return;
        const nuevaOrden = [...orden];
        nuevaOrden.splice(i, 1);
        setOrden(nuevaOrden);
    }


    return (
        <li key={product.id} className="flex py-2 px-4">
            <div className="flex justify-between w-full items-center">
                <img
                    src={product.imagen}
                    alt={product.nombre}
                    className="w-16 rounded-md"
                />
                <div className='flex flex-col justify-between flex-1 pl-2'>
                    <h4 className="text-sm ">
                        <p className="font-medium text-gray-700 hover:text-gray-800">
                            {product.nombre}
                        </p>
                    </h4>
                    <p className="mt-1 text-sm font-medium text-gray-900">{formatPrice(product.precioVenta)}</p>
                </div>
                <div className="pl-4">
                    <label htmlFor="cantidad" className="sr-only">
                        Cantidad
                    </label>
                    {/* <select
                        id="quantity"
                        name="quantity"
                        className="rounded-md border border-gray-300 text-base font-medium text-gray-700 text-left shadow-sm focus:outline-none focus:ring-1 focus:ring-lime-500 focus:border-lime-500 sm:text-sm"
                        value={product.cantidad}
                        onChange={(e) => handleChangeSelect(e.target.value)}
                    >
                        <option value={1}>1</option>
                        <option value={2}>2</option>
                        <option value={3}>3</option>
                        <option value={4}>4</option>
                        <option value={5}>5</option>
                        <option value={6}>6</option>
                        <option value={7}>7</option>
                        <option value={8}>8</option>
                    </select> */}
                    <input type="number" value={product.cantidad} onChange={(e) => handleChangeSelect(e.target.value)}
                        className="rounded-md border border-gray-300 text-base font-medium text-gray-700 text-left shadow-sm focus:outline-none focus:ring-1 focus:ring-lime-500 focus:border-lime-500 sm:text-sm max-w-[60px]"
                        min={1}
                        max={product.stock}
                        required
                    />
                </div>
                <div className="ml-4 shrink-0 flow-root">
                    <button
                        type="button"
                        className="cursor-pointer -m-2.5 bg-white/20 rounded-full p-2.5 flex items-center justify-center text-gray-400 hover:text-gray-500"
                        onClick={() => {
                            removerItem();
                        }}
                    >
                        <span className="sr-only">Remove</span>
                        <TrashIcon className="h-5 w-5 text-red-500" aria-hidden="true" />
                    </button>
                </div>
            </div>
        </li>
    )
}

export default ListaOrdenes