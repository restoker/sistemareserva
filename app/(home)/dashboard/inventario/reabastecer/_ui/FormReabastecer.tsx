'use client';

import { Caja, Producto, Proveedores, TipoComprobante, TipoDocumento } from '@/interfaces';
import { useEffect, useState } from 'react';
import ModalAddProduct from './ModalAddProduct';
import { reabastecerStore } from '@/store/reabastecerStore';
import {
    ChevronDownIcon,
    PlusIcon,
    TrashIcon,
    UserPlusIcon,
    ShoppingBagIcon,
    CheckCircleIcon,
    ClockIcon,
    ArrowPathIcon,
    HashtagIcon,
    CalendarIcon,
} from '@heroicons/react/24/outline';
import { Controller, useForm } from 'react-hook-form';
import z from 'zod';
import { compraSchema } from '@/types/compra-schema';
import { zodResolver } from '@hookform/resolvers/zod';
import { useAction } from 'next-safe-action/hooks';
import { compraAction } from '@/server/actions/compras/compra-action';
import { addToast, useDisclosure } from '@heroui/react';
import Image from 'next/image';
import formatPrice from '@/lib/format-price';
import ModalNewProveedorForm from '../../proveedor/_ui/ModalNewProveedorForm';

interface FormReabastecerProps {
    caja: Caja;
    tipoDocumentos: TipoDocumento[];
    tiposComprobantes: TipoComprobante[];
    proveedores: Proveedores[];
    productos: Producto[];
}

const formaPago = [
    { id: '1', title: 'Efectivo', desc: 'Pago inmediato en caja' },
    { id: '2', title: 'Crédito', desc: 'Pago a plazos con proveedor' },
];

export default function FormReabastecer({
    caja,
    tipoDocumentos,
    tiposComprobantes,
    proveedores,
    productos,
}: FormReabastecerProps) {
    const [loading, setLoading] = useState(false);
    const [total, setTotal] = useState(0);
    const [igv, setIgv] = useState(0);
    const [montobase, setMontobase] = useState(0);
    const { isOpen, onOpen, onOpenChange } = useDisclosure();
    const { handleOpen, idProducts, deleteProduct, clearProducts } = reabastecerStore();

    useEffect(() => {
        const totalCalculated = idProducts.reduce(
            (acc, product) => acc + (Number(product.cantidad) || 0) * (Number(product.precioCompra) || 0),
            0
        );
        const montoBaseCalc = totalCalculated / 1.18;
        const igvCalc = totalCalculated - montoBaseCalc;
        setTotal(totalCalculated);
        setIgv(igvCalc);
        setMontobase(montoBaseCalc);
    }, [idProducts]);

    const form = useForm<z.infer<typeof compraSchema>>({
        mode: 'all',
        resolver: zodResolver(compraSchema),
        defaultValues: {
            cajaId: caja.id,
            fechaComprobante: new Date(),
            idProveedor: '',
            isACredito: false,
            numeroComprobante: '',
            idsProductos: idProducts,
            comprobanteId: '',
            tipoPago: '',
            numeroDiasCredito: 0,
        },
    });

    const { execute } = useAction(compraAction, {
        onSuccess: ({ data }) => {
            setLoading(false);
            if (data) {
                if (data.ok) {
                    addToast({
                        title: 'Orden de compra realizada',
                        description: data.msg,
                        color: 'success',
                        shouldShowTimeoutProgress: true,
                    });
                    form.reset();
                    clearProducts();
                } else {
                    addToast({
                        title: 'Error en registro',
                        description: data.msg,
                        color: 'danger',
                        shouldShowTimeoutProgress: true,
                    });
                }
            }
        },
        onError: () => {
            addToast({
                title: 'Error de conexión',
                description: 'No se pudo comunicar con el servidor',
                color: 'danger',
                shouldShowTimeoutProgress: true,
            });
            setLoading(false);
        },
    });

    const onSubmit = (data: z.infer<typeof compraSchema>) => {
        if (idProducts.length === 0) {
            addToast({
                title: 'Orden vacía',
                description: 'Debe agregar al menos un producto para registrar la compra',
                color: 'danger',
                shouldShowTimeoutProgress: true,
                timeout: 2500,
            });
            return;
        }
        setLoading(true);
        data.idsProductos = idProducts;
        if (data.tipoPago === '2') {
            data.isACredito = true;
        }
        execute(data);
    };

    const selectedTipoPago = form.watch('tipoPago');
    const totalUnidades = idProducts.reduce((acc, p) => acc + (Number(p.cantidad) || 0), 0);

    return (
        <div data-ui="reabastecer-form" className="w-full space-y-6 pb-12 font-sans">
            {/* Loading Overlay */}
            {loading && (
                <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/80">
                    <div className="animate-spin rounded-full h-9 w-9 border-2 border-zinc-600 border-t-white mb-3" />
                    <p className="text-xs font-medium text-zinc-200">
                        Procesando orden de compra...
                    </p>
                </div>
            )}

            <ModalAddProduct productos={productos} />
            <ModalNewProveedorForm
                isOpen={isOpen}
                onOpenChange={onOpenChange}
                tipoDocumentos={tipoDocumentos}
            />

            {/* 1. Header: Page Title and Scope */}
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-zinc-800/80 pb-5">
                <div>
                    <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-100">
                        Reabastecimiento de Inventario
                    </h1>
                    <p className="mt-1.5 text-xs sm:text-sm text-zinc-400 max-w-2xl leading-relaxed">
                        Registre comprobantes de compra a proveedores e incremente el stock físico de productos en el almacén.
                    </p>
                </div>

                <div className="flex items-center gap-2.5 flex-wrap self-start sm:self-auto">
                    {/* Active Cash Register Badge */}
                    <div className="flex items-center gap-2.5 bg-zinc-900 border border-zinc-800 rounded-lg px-3.5 py-2">
                        <span className="relative flex h-2 w-2">
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                        </span>
                        <div className="text-xs">
                            <span className="text-zinc-500 block text-[11px] font-medium">Caja activa</span>
                            <span className="text-zinc-200 font-medium">
                                {caja.usuario?.name ? `${caja.usuario.name} ${caja.usuario.lastname || ''}` : 'Caja Principal'}
                            </span>
                        </div>
                    </div>

                    {/* Reset / Clear Cart Button */}
                    {idProducts.length > 0 && (
                        <button
                            type="button"
                            onClick={() => clearProducts()}
                            className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-zinc-800 bg-zinc-900 hover:bg-zinc-800 text-zinc-300 hover:text-white text-xs font-medium transition-colors cursor-pointer"
                        >
                            <ArrowPathIcon className="w-3.5 h-3.5 text-zinc-400" />
                            <span>Limpiar orden</span>
                        </button>
                    )}
                </div>
            </div>

            {/* 2. Key Operational Metrics Strip (Divided Hairlines - Lead Figure First) */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-white/10 rounded-xl overflow-hidden border border-white/10">
                {/* Metric 1: Lead Answer Figure (Total Orden de Compra) */}
                <div className="bg-zinc-950 p-4 sm:p-5 flex flex-col justify-between">
                    <span className="text-xs font-medium text-zinc-400">
                        Total de la orden
                    </span>
                    <div className="mt-2 flex items-baseline gap-2">
                        <span className="text-2xl sm:text-3xl font-bold text-white tracking-tight tabular-nums">
                            {formatPrice(total)}
                        </span>
                    </div>
                    <div className="mt-3">
                        <p className="text-xs text-zinc-400 tabular-nums">
                            <span className="font-semibold text-zinc-200">{idProducts.length}</span> {idProducts.length === 1 ? 'producto en orden' : 'productos en orden'}
                        </p>
                    </div>
                </div>

                {/* Metric 2: Subtotal / Base Imponible */}
                <div className="bg-zinc-950 p-4 sm:p-5 flex flex-col justify-between">
                    <span className="text-xs font-medium text-zinc-400">
                        Base imponible
                    </span>
                    <div className="mt-2 flex items-baseline gap-2">
                        <span className="text-xl sm:text-2xl font-semibold text-zinc-100 tracking-tight tabular-nums">
                            {formatPrice(montobase)}
                        </span>
                    </div>
                    <div className="mt-3">
                        <p className="text-xs text-zinc-400">
                            Neto antes de impuestos
                        </p>
                    </div>
                </div>

                {/* Metric 3: IGV (18%) */}
                <div className="bg-zinc-950 p-4 sm:p-5 flex flex-col justify-between">
                    <span className="text-xs font-medium text-zinc-400">
                        IGV liquidable (18%)
                    </span>
                    <div className="mt-2 flex items-baseline gap-2">
                        <span className="text-xl sm:text-2xl font-semibold text-zinc-100 tracking-tight tabular-nums">
                            {formatPrice(igv)}
                        </span>
                    </div>
                    <div className="mt-3">
                        <p className="text-xs text-zinc-400">
                            Crédito fiscal registrado
                        </p>
                    </div>
                </div>

                {/* Metric 4: Unidades Totales a Ingresar */}
                <div className="bg-zinc-950 p-4 sm:p-5 flex flex-col justify-between">
                    <span className="text-xs font-medium text-zinc-400">
                        Unidades a ingresar
                    </span>
                    <div className="mt-2 flex items-baseline gap-2">
                        <span className="text-xl sm:text-2xl font-semibold text-zinc-100 tracking-tight tabular-nums">
                            {totalUnidades}
                        </span>
                        <span className="text-xs text-zinc-500 font-medium">unidades</span>
                    </div>
                    <div className="mt-3">
                        <p className="text-xs text-zinc-400">
                            Stock físico total proyectado
                        </p>
                    </div>
                </div>
            </div>

            {/* 3. Main Form Grid */}
            <form onSubmit={form.handleSubmit(onSubmit)} className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* LEFT COLUMN: Voucher & Supplier Info (7 Cols) */}
                <div className="lg:col-span-7 bg-zinc-900 border border-zinc-800 rounded-xl p-5 sm:p-6 space-y-5">
                    <div className="border-b border-zinc-800 pb-3">
                        <h2 className="text-sm font-semibold text-zinc-100">
                            Datos del comprobante y proveedor
                        </h2>
                        <p className="text-xs text-zinc-400 mt-0.5">
                            Ingrese los datos fiscales y condiciones de pago correspondientes a la compra.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {/* Tipo de Comprobante */}
                        <Controller
                            control={form.control}
                            name="comprobanteId"
                            render={({ field: { value, onChange } }) => (
                                <div className="space-y-1.5">
                                    <label htmlFor="comprobanteId" className="block text-xs font-medium text-zinc-300">
                                        Tipo de comprobante
                                    </label>
                                    <div className="relative">
                                        <select
                                            value={value}
                                            onChange={onChange}
                                            id="comprobanteId"
                                            className="w-full appearance-none rounded-lg bg-zinc-950 border border-zinc-800 px-3 py-2 text-sm text-zinc-100 placeholder-zinc-500 focus:border-zinc-500 focus:outline-none focus:ring-1 focus:ring-zinc-500 transition-colors cursor-pointer"
                                        >
                                            <option disabled value="" className="bg-zinc-900 text-zinc-500">
                                                Seleccionar comprobante
                                            </option>
                                            {tiposComprobantes.map((tipo) => (
                                                <option key={tipo.id} value={tipo.id} className="bg-zinc-900 text-zinc-100">
                                                    {tipo.nombre}
                                                </option>
                                            ))}
                                        </select>
                                        <ChevronDownIcon className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                                    </div>
                                    {form.formState.errors.comprobanteId && (
                                        <p className="text-xs text-rose-400 font-medium">
                                            {form.formState.errors.comprobanteId.message}
                                        </p>
                                    )}
                                </div>
                            )}
                        />

                        {/* N° Comprobante */}
                        <Controller
                            control={form.control}
                            name="numeroComprobante"
                            render={({ field: { value, onChange } }) => (
                                <div className="space-y-1.5">
                                    <label htmlFor="numeroComprobante" className="block text-xs font-medium text-zinc-300">
                                        N° comprobante / guía
                                    </label>
                                    <div className="relative">
                                        <input
                                            value={value}
                                            onChange={onChange}
                                            id="numeroComprobante"
                                            type="text"
                                            placeholder="Ej: F001-0004521"
                                            className="w-full rounded-lg bg-zinc-950 border border-zinc-800 px-3 py-2 text-sm text-zinc-100 placeholder-zinc-600 focus:border-zinc-500 focus:outline-none focus:ring-1 focus:ring-zinc-500 transition-colors"
                                        />
                                        <HashtagIcon className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                                    </div>
                                    {form.formState.errors.numeroComprobante && (
                                        <p className="text-xs text-rose-400 font-medium">
                                            {form.formState.errors.numeroComprobante.message}
                                        </p>
                                    )}
                                </div>
                            )}
                        />

                        {/* Modalidad de Pago */}
                        <Controller
                            control={form.control}
                            name="tipoPago"
                            render={({ field: { value, onChange } }) => (
                                <div className="space-y-1.5">
                                    <label htmlFor="tipoPago" className="block text-xs font-medium text-zinc-300">
                                        Modalidad de pago
                                    </label>
                                    <div className="relative">
                                        <select
                                            id="tipoPago"
                                            value={value}
                                            onChange={onChange}
                                            className="w-full appearance-none rounded-lg bg-zinc-950 border border-zinc-800 px-3 py-2 text-sm text-zinc-100 placeholder-zinc-500 focus:border-zinc-500 focus:outline-none focus:ring-1 focus:ring-zinc-500 transition-colors cursor-pointer"
                                        >
                                            <option disabled value="" className="bg-zinc-900 text-zinc-500">
                                                Seleccionar modalidad
                                            </option>
                                            {formaPago.map((forma) => (
                                                <option key={forma.id} value={forma.id} className="bg-zinc-900 text-zinc-100">
                                                    {forma.title} ({forma.desc})
                                                </option>
                                            ))}
                                        </select>
                                        <ChevronDownIcon className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                                    </div>
                                    {form.formState.errors.tipoPago && (
                                        <p className="text-xs text-rose-400 font-medium">
                                            {form.formState.errors.tipoPago.message}
                                        </p>
                                    )}
                                </div>
                            )}
                        />

                        {/* Fecha Comprobante */}
                        <Controller
                            name="fechaComprobante"
                            control={form.control}
                            render={({ field: { value } }) => (
                                <div className="space-y-1.5">
                                    <label htmlFor="fechaComprobante" className="block text-xs font-medium text-zinc-300">
                                        Fecha de emisión
                                    </label>
                                    <div className="relative">
                                        <input
                                            disabled
                                            id="fechaComprobante"
                                            type="date"
                                            value={value?.toISOString().split('T')[0]}
                                            className="w-full rounded-lg bg-zinc-950/60 border border-zinc-800/80 px-3 py-2 text-sm text-zinc-400 cursor-not-allowed"
                                        />
                                        <CalendarIcon className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                                    </div>
                                </div>
                            )}
                        />

                        {/* Conditional: Crédito Days */}
                        {selectedTipoPago === '2' && (
                            <div className="sm:col-span-2">
                                <Controller
                                    control={form.control}
                                    name="numeroDiasCredito"
                                    render={({ field: { value, onChange } }) => (
                                        <div className="space-y-1.5 bg-zinc-950 p-3 rounded-lg border border-zinc-800">
                                            <label htmlFor="numeroDiasCredito" className="text-xs font-medium text-zinc-200 flex items-center gap-1.5">
                                                <ClockIcon className="w-4 h-4 text-amber-400" />
                                                Días de crédito acordados
                                            </label>
                                            <input
                                                type="number"
                                                id="numeroDiasCredito"
                                                min={1}
                                                value={value || ''}
                                                onChange={(e) => onChange(Number(e.target.value))}
                                                placeholder="Ej: 30 días"
                                                className="w-full rounded-lg bg-zinc-900 border border-zinc-800 px-3 py-2 text-sm text-zinc-100 focus:border-zinc-500 focus:outline-none focus:ring-1 focus:ring-zinc-500"
                                            />
                                            {form.formState.errors.numeroDiasCredito && (
                                                <p className="text-xs text-rose-400 font-medium">
                                                    {form.formState.errors.numeroDiasCredito.message}
                                                </p>
                                            )}
                                        </div>
                                    )}
                                />
                            </div>
                        )}

                        {/* Proveedor Input with Add Action */}
                        <div className="sm:col-span-2 space-y-1.5">
                            <Controller
                                name="idProveedor"
                                control={form.control}
                                render={({ field: { value, onChange } }) => (
                                    <>
                                        <div className="flex items-center justify-between">
                                            <label htmlFor="proveedor" className="block text-xs font-medium text-zinc-300">
                                                Proveedor asignado
                                            </label>
                                            <button
                                                type="button"
                                                onClick={() => onOpen()}
                                                className="inline-flex items-center gap-1 text-xs font-medium text-emerald-400 hover:text-emerald-300 transition-colors cursor-pointer"
                                            >
                                                <UserPlusIcon className="w-3.5 h-3.5" />
                                                <span>Nuevo proveedor</span>
                                            </button>
                                        </div>
                                        <div className="relative">
                                            <select
                                                value={value}
                                                onChange={onChange}
                                                id="proveedor"
                                                className="w-full appearance-none rounded-lg bg-zinc-950 border border-zinc-800 px-3 py-2 text-sm text-zinc-100 placeholder-zinc-500 focus:border-zinc-500 focus:outline-none focus:ring-1 focus:ring-zinc-500 transition-colors cursor-pointer"
                                            >
                                                <option disabled value="" className="bg-zinc-900 text-zinc-500">
                                                    Seleccione un proveedor registrado
                                                </option>
                                                {proveedores.map((proveedor) => (
                                                    <option key={proveedor.id} value={proveedor.id} className="bg-zinc-900 text-zinc-100">
                                                        {proveedor.nombre} {proveedor.numeroDocumento ? `(${proveedor.numeroDocumento})` : ''}
                                                    </option>
                                                ))}
                                            </select>
                                            <ChevronDownIcon className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                                        </div>
                                        {form.formState.errors.idProveedor && (
                                            <p className="text-xs text-rose-400 font-medium">
                                                {form.formState.errors.idProveedor.message}
                                            </p>
                                        )}
                                    </>
                                )}
                            />
                        </div>
                    </div>
                </div>

                {/* RIGHT COLUMN: Order Summary Bento Card (5 Cols) */}
                <div className="lg:col-span-5 bg-zinc-900 border border-zinc-800 rounded-xl p-5 sm:p-6 flex flex-col justify-between space-y-6">
                    <div>
                        {/* Card Header & Add Product Trigger */}
                        <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
                            <div>
                                <h2 className="text-sm font-semibold text-zinc-100">
                                    Detalle de productos
                                </h2>
                                <p className="text-xs text-zinc-400 mt-0.5">
                                    {idProducts.length === 0
                                        ? 'Ningún producto agregado'
                                        : `${idProducts.length} ${idProducts.length === 1 ? 'producto en lista' : 'productos en lista'}`}
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={(e) => {
                                    e.preventDefault();
                                    handleOpen(true);
                                }}
                                className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition-colors cursor-pointer"
                            >
                                <PlusIcon className="w-3.5 h-3.5 stroke-2" />
                                <span>Agregar producto</span>
                            </button>
                        </div>

                        {/* Product List */}
                        <div className="mt-4 max-h-80 overflow-y-auto pr-1 space-y-2">
                            {idProducts.length === 0 ? (
                                <div className="py-10 px-4 text-center border border-dashed border-zinc-800 rounded-lg bg-zinc-950/40">
                                    <ShoppingBagIcon className="w-8 h-8 mx-auto text-zinc-600 mb-2" />
                                    <p className="text-xs font-semibold text-zinc-300">
                                        No hay productos en la orden de compra
                                    </p>
                                    <p className="text-[11px] text-zinc-500 mt-1 max-w-xs mx-auto">
                                        Presione &quot;Agregar producto&quot; para buscar en el catálogo y definir precios y cantidades.
                                    </p>
                                </div>
                            ) : (
                                idProducts.map((product, i) => (
                                    <div
                                        key={product.productoId}
                                        className="group flex items-center gap-3 p-2.5 rounded-lg bg-zinc-950 border border-zinc-800/80 hover:border-zinc-700 transition-colors"
                                    >
                                        <div className="w-10 h-10 rounded-md bg-zinc-900 border border-zinc-800 shrink-0 relative overflow-hidden flex items-center justify-center">
                                            {product.imagen ? (
                                                <Image
                                                    src={product.imagen}
                                                    alt={product.nombre}
                                                    fill
                                                    className="object-cover"
                                                />
                                            ) : (
                                                <ShoppingBagIcon className="w-4 h-4 text-zinc-600" />
                                            )}
                                        </div>

                                        <div className="flex-1 min-w-0">
                                            <h3 className="text-xs font-semibold text-zinc-100 truncate">
                                                {product.nombre}
                                            </h3>
                                            <div className="flex items-center gap-2 mt-0.5 text-[11px] text-zinc-400">
                                                <span className="text-zinc-300 tabular-nums">
                                                    {product.cantidad} {product.cantidad === 1 ? 'und' : 'unds'}
                                                </span>
                                                <span>•</span>
                                                <span className="text-zinc-400 tabular-nums">
                                                    Unit: {formatPrice(product.precioCompra)}
                                                </span>
                                            </div>
                                        </div>

                                        <div className="text-right shrink-0">
                                            <div className="text-xs font-semibold tabular-nums text-zinc-100">
                                                {formatPrice(product.cantidad * product.precioCompra)}
                                            </div>
                                        </div>

                                        <button
                                            type="button"
                                            onClick={() => deleteProduct(product.productoId, i)}
                                            className="p-1.5 rounded-md text-zinc-500 hover:text-rose-400 hover:bg-zinc-900 transition-colors cursor-pointer"
                                            title="Eliminar producto"
                                        >
                                            <TrashIcon className="w-3.5 h-3.5" />
                                        </button>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>

                    {/* Financial Totals Breakdown */}
                    <div className="border-t border-zinc-800 pt-4 space-y-3">
                        <div className="space-y-1.5 text-xs text-zinc-400">
                            <div className="flex justify-between items-center">
                                <span>Subtotal (Base imponible)</span>
                                <span className="tabular-nums text-zinc-200">{formatPrice(montobase)}</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span>IGV (18%)</span>
                                <span className="tabular-nums text-zinc-200">{formatPrice(igv)}</span>
                            </div>
                        </div>

                        <div className="p-3.5 rounded-lg bg-zinc-950 border border-zinc-800 flex items-center justify-between">
                            <div>
                                <span className="text-xs font-medium text-zinc-400 block">
                                    Total general
                                </span>
                                <span className="text-xl sm:text-2xl font-bold tabular-nums text-white">
                                    {formatPrice(total)}
                                </span>
                            </div>
                            <div className="text-right text-xs text-zinc-400 tabular-nums">
                                {idProducts.length} {idProducts.length === 1 ? 'ítem' : 'ítems'}
                            </div>
                        </div>

                        {/* Submit Order Action Button */}
                        <button
                            type="submit"
                            disabled={loading || idProducts.length === 0}
                            className="w-full h-10 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs sm:text-sm transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            <CheckCircleIcon className="w-4 h-4" />
                            <span>Registrar orden de compra</span>
                        </button>
                    </div>
                </div>
            </form>
        </div>
    );
}
