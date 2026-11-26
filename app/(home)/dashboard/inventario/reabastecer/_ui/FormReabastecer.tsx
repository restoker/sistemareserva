'use client';

import { Caja, Producto, Proveedores, TipoComprobante, TipoDocumento } from '@/interfaces';
import { useState } from 'react';
import ModalAddProduct from './ModalAddProduct';
import { reabastecerStore } from '@/store/reabastecerStore';
import {
    ChevronDownIcon,
    PlusIcon,
    MinusIcon,
    TrashIcon,
    UserPlusIcon,
    ShoppingBagIcon,
    ArrowPathIcon,
} from '@heroicons/react/24/outline';
import { Controller, useForm, useWatch } from 'react-hook-form';
import z from 'zod';
import { compraSchema } from '@/types/compra-schema';
import { zodResolver } from '@hookform/resolvers/zod';
import { useAction } from 'next-safe-action/hooks';
import { compraAction } from '@/server/actions/compras/compra-action';
import { addToast, cn, useDisclosure } from '@heroui/react';
import Image from 'next/image';
import formatPrice from '@/lib/format-price';
import ModalNewProveedorForm from '../../proveedor/_ui/ModalNewProveedorForm';
import { useRouter } from 'next/navigation';

interface FormReabastecerProps {
    caja: Caja;
    tipoDocumentos: TipoDocumento[];
    tiposComprobantes: TipoComprobante[];
    proveedores: Proveedores[];
    productos: Producto[];
}

const FORMA_PAGO = [
    { id: '1', title: 'Efectivo', desc: 'Pago inmediato en caja' },
    { id: '2', title: 'Crédito', desc: 'Pago a plazos con proveedor' },
] as const;

const LOW_STOCK_THRESHOLD = 5;

function formatPersonName(name?: string | null, lastname?: string | null): string {
    const raw = `${name || ''} ${lastname || ''}`.trim();
    if (!raw) return 'Caja principal';
    return raw.replace(/\b\p{L}/gu, (c) => c.toUpperCase());
}

export default function FormReabastecer({
    caja,
    tipoDocumentos,
    tiposComprobantes,
    proveedores,
    productos,
}: FormReabastecerProps) {
    const [loading, setLoading] = useState(false);
    const [modalProduct, setModalProduct] = useState<Producto | null>(null);
    const { isOpen, onOpen, onOpenChange } = useDisclosure();
    const { handleOpen, idProducts, addProduct, deleteProduct, clearProducts } = reabastecerStore();
    const router = useRouter();

    // Derived financial & inventory totals (reconciled to the exact cent)
    const total = Number(
        idProducts
            .reduce(
                (acc, product) =>
                    acc + (Number(product.cantidad) || 0) * (Number(product.precioCompra) || 0),
                0
            )
            .toFixed(2)
    );
    const montobase = Number((total / 1.18).toFixed(2));
    const igv = Number((total - montobase).toFixed(2));
    const totalUnidades = idProducts.reduce((acc, p) => acc + (Number(p.cantidad) || 0), 0);

    const productoById = new Map<string, Producto>();
    for (const p of productos) {
        productoById.set(p.id, p);
    }

    const inOrderIds = new Set(idProducts.map((p) => p.productoId));
    const lowStockSuggestions = productos
        .filter((p) => !inOrderIds.has(p.id) && (p.stock ?? 0) <= LOW_STOCK_THRESHOLD)
        .sort((a, b) => (a.stock ?? 0) - (b.stock ?? 0))
        .slice(0, 5);

    const form = useForm<z.infer<typeof compraSchema>>({
        mode: 'onBlur',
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

    const [
        selectedTipoPago,
        selectedProveedorId,
        selectedComprobanteId,
        numeroComprobante,
        numeroDiasCredito,
    ] = useWatch({
        control: form.control,
        name: [
            'tipoPago',
            'idProveedor',
            'comprobanteId',
            'numeroComprobante',
            'numeroDiasCredito',
        ],
    });

    const { execute } = useAction(compraAction, {
        onSuccess: ({ data }) => {
            setLoading(false);
            if (data) {
                if (data.ok) {
                    addToast({
                        title: 'Orden de compra registrada',
                        description: data.msg,
                        color: 'success',
                        shouldShowTimeoutProgress: true,
                    });
                    form.reset({
                        cajaId: caja.id,
                        fechaComprobante: new Date(),
                        idProveedor: '',
                        isACredito: false,
                        numeroComprobante: '',
                        idsProductos: [],
                        comprobanteId: '',
                        tipoPago: '',
                        numeroDiasCredito: 0,
                    });
                    clearProducts();
                    router.refresh();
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
                description: 'No se pudo comunicar con el servidor.',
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
                description: 'Agrega al menos un producto para registrar la compra.',
                color: 'danger',
                shouldShowTimeoutProgress: true,
                timeout: 2500,
            });
            return;
        }
        setLoading(true);
        execute({
            ...data,
            idsProductos: idProducts,
            isACredito: data.tipoPago === '2',
        });
    };

    const openModalWithProduct = (producto: Producto | null) => {
        setModalProduct(producto);
        handleOpen(true);
    };

    const handleAdjustQuantity = (
        item: (typeof idProducts)[number],
        delta: number,
        index: number
    ) => {
        const nextQty = item.cantidad + delta;
        if (nextQty <= 0) {
            deleteProduct(item.productoId, index);
            return;
        }
        addProduct(item, nextQty, item.precioCompra);
    };

    const selectedProveedor = proveedores.find((p) => String(p.id) === String(selectedProveedorId));
    const selectedComprobante = tiposComprobantes.find(
        (c) => String(c.id) === String(selectedComprobanteId)
    );
    const cajaOwner = formatPersonName(caja.usuario?.name, caja.usuario?.lastname);

    const fieldClass = (hasError?: boolean) =>
        cn(
            'h-10 w-full rounded-md border bg-white px-3 text-sm text-zinc-950 placeholder:text-zinc-500 focus:outline-none focus:ring-1 transition-colors',
            hasError
                ? 'border-rose-500 focus:border-rose-600 focus:ring-rose-600'
                : 'border-zinc-300 focus:border-zinc-900 focus:ring-zinc-900'
        );

    const paymentLabel =
        selectedTipoPago === '1'
            ? 'Efectivo'
            : selectedTipoPago === '2'
              ? numeroDiasCredito && numeroDiasCredito > 0
                  ? `Crédito (${numeroDiasCredito} días)`
                  : 'Crédito'
              : null;

    const voucherLabel =
        selectedComprobante || numeroComprobante?.trim()
            ? [selectedComprobante?.nombre, numeroComprobante?.trim()].filter(Boolean).join(' · ')
            : null;

    return (
        <div data-ui="reabastecer-form" className="light-form w-full space-y-6">
            <ModalAddProduct
                productos={productos}
                selectedProduct={modalProduct}
                onSelectProduct={setModalProduct}
            />
            <ModalNewProveedorForm
                isOpen={isOpen}
                onOpenChange={onOpenChange}
                tipoDocumentos={tipoDocumentos}
                theme="light"
            />

            {/* 1. Header: Title, Scope & Cash Register Status */}
            <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-zinc-200">
                <div className="min-w-0">
                    <h1 className="text-2xl font-semibold tracking-tight text-zinc-950">
                        Reabastecimiento de inventario
                    </h1>
                    <p className="mt-1 text-sm text-zinc-600">
                        Registra comprobantes de compra a proveedores e incrementa el stock físico del almacén.
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 shrink-0 self-start sm:self-end">
                    <div className="inline-flex h-9 items-center gap-2 rounded-md border border-zinc-200 bg-zinc-50 px-3 text-xs">
                        <span
                            aria-hidden="true"
                            className="size-2 rounded-full bg-emerald-600 shrink-0"
                        />
                        <span className="text-zinc-600">Caja activa:</span>
                        <span className="font-medium text-zinc-950">{cajaOwner}</span>
                    </div>

                    {idProducts.length > 0 && (
                        <button
                            type="button"
                            onClick={() => clearProducts()}
                            className="inline-flex h-9 items-center gap-1.5 rounded-md border border-zinc-300 bg-white hover:bg-zinc-50 hover:border-zinc-400 px-3 text-xs font-medium text-zinc-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 transition-colors cursor-pointer"
                        >
                            <ArrowPathIcon className="size-3.5 text-zinc-600" aria-hidden="true" />
                            <span>Limpiar orden</span>
                        </button>
                    )}
                </div>
            </header>

            {/* 2. Main 2-Column Workspace (8 cols order + voucher / 4 cols summary rail) */}
            <form
                onSubmit={form.handleSubmit(onSubmit)}
                className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
            >
                {/* LEFT MAIN COLUMN (8 cols) */}
                <div className="lg:col-span-8 space-y-6 min-w-0">
                    {/* Panel A: Order Line Items */}
                    <section className="rounded-lg border border-zinc-200 bg-white overflow-hidden">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-4 border-b border-zinc-200">
                            <div>
                                <h2 className="text-base font-semibold text-zinc-950">
                                    Productos de la orden
                                </h2>
                                <p className="text-xs text-zinc-600 mt-0.5 tabular-nums">
                                    {idProducts.length === 0
                                        ? 'Sin productos agregados todavía'
                                        : `${idProducts.length} ${idProducts.length === 1 ? 'producto' : 'productos'} · ${totalUnidades} ${totalUnidades === 1 ? 'unidad a ingresar' : 'unidades a ingresar'}`}
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={() => openModalWithProduct(null)}
                                className="inline-flex h-9 items-center justify-center gap-1.5 rounded-md border border-zinc-300 bg-white hover:bg-zinc-50 hover:border-zinc-400 px-3.5 text-sm font-medium text-zinc-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 transition-colors cursor-pointer self-start sm:self-auto"
                            >
                                <PlusIcon className="size-4 text-zinc-700" aria-hidden="true" />
                                <span>Agregar producto</span>
                            </button>
                        </div>

                        {idProducts.length === 0 ? (
                            <div className="py-10 px-6 text-center space-y-2">
                                <ShoppingBagIcon
                                    className="size-6 text-zinc-400 mx-auto"
                                    aria-hidden="true"
                                />
                                <p className="text-sm font-medium text-zinc-950">
                                    La orden de compra está vacía
                                </p>
                                <p className="text-xs text-zinc-600 max-w-sm mx-auto leading-relaxed">
                                    Busca productos del catálogo para definir su costo unitario de compra y las unidades a ingresar.
                                </p>
                            </div>
                        ) : (
                            <>
                                {/* Mobile Stacked Rows (< sm) */}
                                <ul className="divide-y divide-zinc-200 sm:hidden">
                                    {idProducts.map((product, i) => {
                                        const catalogItem = productoById.get(product.productoId);
                                        const currentStock = catalogItem?.stock ?? 0;
                                        const projectedStock = currentStock + product.cantidad;
                                        const lineTotal = product.cantidad * product.precioCompra;

                                        return (
                                            <li key={product.productoId} className="p-4 space-y-3">
                                                <div className="flex items-start justify-between gap-3">
                                                    <div className="flex items-center gap-3 min-w-0">
                                                        <div className="size-10 rounded-md border border-zinc-200 bg-zinc-50 shrink-0 relative overflow-hidden flex items-center justify-center">
                                                            {product.imagen ? (
                                                                <Image
                                                                    src={product.imagen}
                                                                    alt={product.nombre}
                                                                    fill
                                                                    className="object-cover"
                                                                />
                                                            ) : (
                                                                <ShoppingBagIcon
                                                                    className="size-4 text-zinc-500"
                                                                    aria-hidden="true"
                                                                />
                                                            )}
                                                        </div>
                                                        <div className="min-w-0">
                                                            <p className="text-sm font-medium text-zinc-950 truncate">
                                                                {product.nombre}
                                                            </p>
                                                            <p className="text-xs text-zinc-600 tabular-nums mt-0.5">
                                                                Stock: {currentStock} → {projectedStock} unds · Unit. {formatPrice(product.precioCompra)}
                                                            </p>
                                                        </div>
                                                    </div>

                                                    <button
                                                        type="button"
                                                        onClick={() => deleteProduct(product.productoId, i)}
                                                        aria-label={`Quitar ${product.nombre}`}
                                                        className="size-8 rounded-md text-zinc-500 hover:text-rose-700 hover:bg-rose-50 inline-flex items-center justify-center shrink-0 transition-colors cursor-pointer"
                                                    >
                                                        <TrashIcon className="size-4" aria-hidden="true" />
                                                    </button>
                                                </div>

                                                <div className="flex items-center justify-between">
                                                    <div className="inline-flex items-center rounded-md border border-zinc-300 bg-white">
                                                        <button
                                                            type="button"
                                                            onClick={() => handleAdjustQuantity(product, -1, i)}
                                                            aria-label={`Reducir cantidad de ${product.nombre}`}
                                                            className="size-8 inline-flex items-center justify-center text-zinc-700 hover:bg-zinc-50 rounded-l-md cursor-pointer"
                                                        >
                                                            <MinusIcon className="size-3.5" aria-hidden="true" />
                                                        </button>
                                                        <span className="px-3 text-xs font-medium text-zinc-950 tabular-nums">
                                                            {product.cantidad}
                                                        </span>
                                                        <button
                                                            type="button"
                                                            onClick={() => handleAdjustQuantity(product, 1, i)}
                                                            aria-label={`Aumentar cantidad de ${product.nombre}`}
                                                            className="size-8 inline-flex items-center justify-center text-zinc-700 hover:bg-zinc-50 rounded-r-md cursor-pointer"
                                                        >
                                                            <PlusIcon className="size-3.5" aria-hidden="true" />
                                                        </button>
                                                    </div>

                                                    <span className="text-sm font-semibold text-zinc-950 tabular-nums">
                                                        {formatPrice(lineTotal)}
                                                    </span>
                                                </div>
                                            </li>
                                        );
                                    })}
                                </ul>

                                {/* Desktop Clean Table (>= sm) */}
                                <div className="hidden sm:block overflow-x-auto">
                                    <table className="w-full text-left border-collapse">
                                        <thead>
                                            <tr className="border-b border-zinc-200 text-xs font-medium text-zinc-600">
                                                <th className="py-3 pl-5 pr-3 font-medium">Producto</th>
                                                <th className="py-3 px-3 font-medium text-right">Precio unit.</th>
                                                <th className="py-3 px-3 font-medium text-center">Cantidad</th>
                                                <th className="py-3 px-3 font-medium text-right">Subtotal</th>
                                                <th className="py-3 pl-2 pr-5 font-medium text-right">
                                                    <span className="sr-only">Quitar</span>
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-zinc-100 text-sm">
                                            {idProducts.map((product, i) => {
                                                const catalogItem = productoById.get(product.productoId);
                                                const currentStock = catalogItem?.stock ?? 0;
                                                const projectedStock = currentStock + product.cantidad;
                                                const lineTotal = product.cantidad * product.precioCompra;

                                                return (
                                                    <tr key={product.productoId}>
                                                        <td className="py-3.5 pl-5 pr-3">
                                                            <div className="flex items-center gap-3 min-w-0">
                                                                <div className="size-10 rounded-md border border-zinc-200 bg-zinc-50 shrink-0 relative overflow-hidden flex items-center justify-center">
                                                                    {product.imagen ? (
                                                                        <Image
                                                                            src={product.imagen}
                                                                            alt={product.nombre}
                                                                            fill
                                                                            className="object-cover"
                                                                        />
                                                                    ) : (
                                                                        <ShoppingBagIcon
                                                                            className="size-4 text-zinc-500"
                                                                            aria-hidden="true"
                                                                        />
                                                                    )}
                                                                </div>
                                                                <div className="min-w-0">
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => {
                                                                            if (catalogItem) {
                                                                                openModalWithProduct(catalogItem);
                                                                            }
                                                                        }}
                                                                        className="text-sm font-medium text-zinc-950 hover:underline text-left truncate block max-w-[240px] cursor-pointer"
                                                                    >
                                                                        {product.nombre}
                                                                    </button>
                                                                    <p className="text-xs text-zinc-600 tabular-nums mt-0.5">
                                                                        Stock: {currentStock} →{' '}
                                                                        <span className="font-medium text-zinc-900">
                                                                            {projectedStock} unds
                                                                        </span>
                                                                    </p>
                                                                </div>
                                                            </div>
                                                        </td>

                                                        <td className="py-3.5 px-3 text-right text-zinc-700 tabular-nums whitespace-nowrap">
                                                            {formatPrice(product.precioCompra)}
                                                        </td>

                                                        <td className="py-3.5 px-3 text-center whitespace-nowrap">
                                                            <div className="inline-flex items-center rounded-md border border-zinc-300 bg-white">
                                                                <button
                                                                    type="button"
                                                                    onClick={() => handleAdjustQuantity(product, -1, i)}
                                                                    aria-label={`Reducir cantidad de ${product.nombre}`}
                                                                    className="size-7 inline-flex items-center justify-center text-zinc-700 hover:bg-zinc-50 rounded-l-md focus-visible:outline-2 focus-visible:outline-zinc-900 transition-colors cursor-pointer"
                                                                >
                                                                    <MinusIcon className="size-3.5" aria-hidden="true" />
                                                                </button>
                                                                <span className="min-w-[32px] px-2 text-xs font-medium text-zinc-950 tabular-nums text-center">
                                                                    {product.cantidad}
                                                                </span>
                                                                <button
                                                                    type="button"
                                                                    onClick={() => handleAdjustQuantity(product, 1, i)}
                                                                    aria-label={`Aumentar cantidad de ${product.nombre}`}
                                                                    className="size-7 inline-flex items-center justify-center text-zinc-700 hover:bg-zinc-50 rounded-r-md focus-visible:outline-2 focus-visible:outline-zinc-900 transition-colors cursor-pointer"
                                                                >
                                                                    <PlusIcon className="size-3.5" aria-hidden="true" />
                                                                </button>
                                                            </div>
                                                        </td>

                                                        <td className="py-3.5 px-3 text-right font-medium text-zinc-950 tabular-nums whitespace-nowrap">
                                                            {formatPrice(lineTotal)}
                                                        </td>

                                                        <td className="py-3.5 pl-2 pr-5 text-right">
                                                            <button
                                                                type="button"
                                                                onClick={() => deleteProduct(product.productoId, i)}
                                                                aria-label={`Quitar ${product.nombre}`}
                                                                title="Quitar producto"
                                                                className="size-8 rounded-md text-zinc-500 hover:text-rose-700 hover:bg-rose-50 inline-flex items-center justify-center focus-visible:outline-2 focus-visible:outline-zinc-900 transition-colors cursor-pointer"
                                                            >
                                                                <TrashIcon className="size-4" aria-hidden="true" />
                                                            </button>
                                                        </td>
                                                    </tr>
                                                );
                                            })}
                                        </tbody>
                                    </table>
                                </div>
                            </>
                        )}

                        {/* Product-Specific Quick-Pick: Real Low-Stock Inventory Items */}
                        {lowStockSuggestions.length > 0 && (
                            <div className="border-t border-zinc-200 bg-zinc-50/70 px-5 py-3.5 space-y-2.5">
                                <div className="flex items-center justify-between gap-2">
                                    <span className="text-xs font-medium text-zinc-700">
                                        Stock bajo en almacén
                                    </span>
                                    <span className="text-xs text-zinc-600">
                                        Selecciona para agregar a la orden
                                    </span>
                                </div>

                                <div className="flex flex-wrap gap-2">
                                    {lowStockSuggestions.map((item) => {
                                        const isOut = (item.stock ?? 0) <= 0;
                                        return (
                                            <button
                                                key={item.id}
                                                type="button"
                                                onClick={() => openModalWithProduct(item)}
                                                className="inline-flex h-8 items-center gap-2 rounded-md border border-zinc-200 bg-white hover:border-zinc-400 hover:bg-zinc-50 px-2.5 text-xs text-zinc-900 focus-visible:outline-2 focus-visible:outline-zinc-900 transition-colors cursor-pointer"
                                            >
                                                <span className="font-medium truncate max-w-[160px]">
                                                    {item.nombre}
                                                </span>
                                                <span
                                                    className={cn(
                                                        'inline-flex flex-none whitespace-nowrap items-center px-1.5 py-0.5 rounded text-xs font-medium tabular-nums border',
                                                        isOut
                                                            ? 'bg-rose-50 text-rose-950 border-rose-200'
                                                            : 'bg-amber-50 text-amber-950 border-amber-200'
                                                    )}
                                                >
                                                    {item.stock ?? 0} unds
                                                </span>
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        )}
                    </section>

                    {/* Panel B: Voucher & Supplier Details */}
                    <section className="rounded-lg border border-zinc-200 bg-white p-5 sm:p-6 space-y-5">
                        <div className="pb-3.5 border-b border-zinc-200">
                            <h2 className="text-base font-semibold text-zinc-950">
                                Datos del comprobante y proveedor
                            </h2>
                            <p className="text-xs text-zinc-600 mt-0.5">
                                Completa los datos fiscales y la condición de pago de la compra.
                            </p>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            {/* Tipo de Comprobante */}
                            <Controller
                                control={form.control}
                                name="comprobanteId"
                                render={({ field: { value, onChange, onBlur, ref }, fieldState: { error } }) => (
                                    <div>
                                        <label
                                            htmlFor="comprobanteId"
                                            className="block text-sm font-medium text-zinc-800 mb-1.5"
                                        >
                                            Tipo de comprobante
                                        </label>
                                        <div className="relative">
                                            <select
                                                ref={ref}
                                                value={value}
                                                onChange={onChange}
                                                onBlur={onBlur}
                                                id="comprobanteId"
                                                aria-invalid={Boolean(error)}
                                                className={cn(fieldClass(Boolean(error)), 'appearance-none pr-9 cursor-pointer')}
                                            >
                                                <option disabled value="">
                                                    Seleccionar comprobante
                                                </option>
                                                {tiposComprobantes.map((tipo) => (
                                                    <option key={tipo.id} value={tipo.id}>
                                                        {tipo.nombre}
                                                    </option>
                                                ))}
                                            </select>
                                            <ChevronDownIcon
                                                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 size-4 text-zinc-500"
                                                aria-hidden="true"
                                            />
                                        </div>
                                        {error && (
                                            <p className="mt-1.5 text-xs text-rose-700">
                                                {error.message}
                                            </p>
                                        )}
                                    </div>
                                )}
                            />

                            {/* N° Comprobante */}
                            <Controller
                                control={form.control}
                                name="numeroComprobante"
                                render={({ field: { value, onChange, onBlur, ref }, fieldState: { error } }) => (
                                    <div>
                                        <label
                                            htmlFor="numeroComprobante"
                                            className="block text-sm font-medium text-zinc-800 mb-1.5"
                                        >
                                            N° comprobante / guía
                                        </label>
                                        <input
                                            ref={ref}
                                            value={value}
                                            onChange={onChange}
                                            onBlur={onBlur}
                                            id="numeroComprobante"
                                            type="text"
                                            placeholder="Ej. F001-0004521"
                                            aria-invalid={Boolean(error)}
                                            className={fieldClass(Boolean(error))}
                                        />
                                        {error && (
                                            <p className="mt-1.5 text-xs text-rose-700">
                                                {error.message}
                                            </p>
                                        )}
                                    </div>
                                )}
                            />

                            {/* Modalidad de Pago */}
                            <Controller
                                control={form.control}
                                name="tipoPago"
                                render={({ field: { value, onChange, onBlur, ref }, fieldState: { error } }) => (
                                    <div>
                                        <label
                                            htmlFor="tipoPago"
                                            className="block text-sm font-medium text-zinc-800 mb-1.5"
                                        >
                                            Modalidad de pago
                                        </label>
                                        <div className="relative">
                                            <select
                                                ref={ref}
                                                id="tipoPago"
                                                value={value}
                                                onChange={onChange}
                                                onBlur={onBlur}
                                                aria-invalid={Boolean(error)}
                                                className={cn(fieldClass(Boolean(error)), 'appearance-none pr-9 cursor-pointer')}
                                            >
                                                <option disabled value="">
                                                    Seleccionar modalidad
                                                </option>
                                                {FORMA_PAGO.map((forma) => (
                                                    <option key={forma.id} value={forma.id}>
                                                        {forma.title} ({forma.desc})
                                                    </option>
                                                ))}
                                            </select>
                                            <ChevronDownIcon
                                                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 size-4 text-zinc-500"
                                                aria-hidden="true"
                                            />
                                        </div>
                                        {error && (
                                            <p className="mt-1.5 text-xs text-rose-700">
                                                {error.message}
                                            </p>
                                        )}
                                    </div>
                                )}
                            />

                            {/* Fecha de Emisión */}
                            <Controller
                                name="fechaComprobante"
                                control={form.control}
                                render={({ field: { value } }) => (
                                    <div>
                                        <label
                                            htmlFor="fechaComprobante"
                                            className="block text-sm font-medium text-zinc-800 mb-1.5"
                                        >
                                            Fecha de emisión
                                        </label>
                                        <input
                                            disabled
                                            id="fechaComprobante"
                                            type="date"
                                            value={value instanceof Date ? value.toISOString().split('T')[0] : ''}
                                            className="h-10 w-full rounded-md border border-zinc-200 bg-zinc-50 px-3 text-sm text-zinc-700 tabular-nums cursor-not-allowed"
                                        />
                                    </div>
                                )}
                            />

                            {/* Conditional: Días de Crédito */}
                            {selectedTipoPago === '2' && (
                                <div className="sm:col-span-2 rounded-md border border-zinc-200 bg-zinc-50 p-4">
                                    <Controller
                                        control={form.control}
                                        name="numeroDiasCredito"
                                        render={({ field: { value, onChange, onBlur, ref }, fieldState: { error } }) => (
                                            <div className="max-w-xs">
                                                <label
                                                    htmlFor="numeroDiasCredito"
                                                    className="block text-sm font-medium text-zinc-800 mb-1.5"
                                                >
                                                    Días de crédito acordados
                                                </label>
                                                <input
                                                    ref={ref}
                                                    type="number"
                                                    id="numeroDiasCredito"
                                                    min={1}
                                                    value={value || ''}
                                                    onChange={(e) => onChange(Number(e.target.value))}
                                                    onBlur={onBlur}
                                                    placeholder="Ej. 30"
                                                    aria-invalid={Boolean(error)}
                                                    className={cn(fieldClass(Boolean(error)), 'tabular-nums')}
                                                />
                                                {error && (
                                                    <p className="mt-1.5 text-xs text-rose-700">
                                                        {error.message}
                                                    </p>
                                                )}
                                            </div>
                                        )}
                                    />
                                </div>
                            )}

                            {/* Proveedor */}
                            <div className="sm:col-span-2">
                                <Controller
                                    name="idProveedor"
                                    control={form.control}
                                    render={({ field: { value, onChange, onBlur, ref }, fieldState: { error } }) => (
                                        <div>
                                            <div className="flex items-center justify-between gap-2 mb-1.5">
                                                <label
                                                    htmlFor="proveedor"
                                                    className="block text-sm font-medium text-zinc-800"
                                                >
                                                    Proveedor asignado
                                                </label>
                                                <button
                                                    type="button"
                                                    onClick={() => onOpen()}
                                                    className="inline-flex items-center gap-1 text-xs font-medium text-zinc-800 hover:text-zinc-950 hover:underline focus-visible:outline-2 focus-visible:outline-zinc-900 rounded transition-colors cursor-pointer"
                                                >
                                                    <UserPlusIcon className="size-3.5 text-zinc-600" aria-hidden="true" />
                                                    <span>Nuevo proveedor</span>
                                                </button>
                                            </div>
                                            <div className="relative">
                                                <select
                                                    ref={ref}
                                                    value={value}
                                                    onChange={onChange}
                                                    onBlur={onBlur}
                                                    id="proveedor"
                                                    aria-invalid={Boolean(error)}
                                                    className={cn(fieldClass(Boolean(error)), 'appearance-none pr-9 cursor-pointer')}
                                                >
                                                    <option disabled value="">
                                                        Seleccione un proveedor registrado
                                                    </option>
                                                    {proveedores.map((proveedor) => (
                                                        <option key={proveedor.id} value={proveedor.id}>
                                                            {proveedor.nombre}
                                                            {proveedor.numeroDocumento
                                                                ? ` (${proveedor.numeroDocumento})`
                                                                : ''}
                                                        </option>
                                                    ))}
                                                </select>
                                                <ChevronDownIcon
                                                    className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 size-4 text-zinc-500"
                                                    aria-hidden="true"
                                                />
                                            </div>
                                            {error && (
                                                <p className="mt-1.5 text-xs text-rose-700">
                                                    {error.message}
                                                </p>
                                            )}
                                        </div>
                                    )}
                                />
                            </div>
                        </div>
                    </section>
                </div>

                {/* RIGHT SUMMARY RAIL (4 cols) */}
                <aside className="lg:col-span-4 lg:sticky lg:top-6 rounded-lg border border-zinc-200 bg-white p-5 sm:p-6 space-y-5">
                    <div className="pb-4 border-b border-zinc-200">
                        <h2 className="text-sm font-medium text-zinc-600">
                            Total de la orden
                        </h2>
                        <p className="mt-1.5 text-3xl font-semibold tracking-tight text-zinc-950 tabular-nums">
                            {formatPrice(total)}
                        </p>
                        <p className="mt-1 text-xs text-zinc-600 tabular-nums">
                            {idProducts.length} {idProducts.length === 1 ? 'producto' : 'productos'} · {totalUnidades}{' '}
                            {totalUnidades === 1 ? 'unidad' : 'unidades'}
                        </p>
                    </div>

                    {/* Tax Breakdown */}
                    <dl className="space-y-2.5 text-sm">
                        <div className="flex items-center justify-between gap-2">
                            <dt className="text-zinc-600">Base imponible</dt>
                            <dd className="font-medium text-zinc-950 tabular-nums">
                                {formatPrice(montobase)}
                            </dd>
                        </div>
                        <div className="flex items-center justify-between gap-2">
                            <dt className="text-zinc-600">IGV (18%)</dt>
                            <dd className="font-medium text-zinc-950 tabular-nums">
                                {formatPrice(igv)}
                            </dd>
                        </div>
                    </dl>

                    {/* Order Metadata Summary */}
                    <dl className="pt-4 border-t border-zinc-200 space-y-2.5 text-xs">
                        <div className="flex items-start justify-between gap-3">
                            <dt className="text-zinc-600 shrink-0">Proveedor</dt>
                            <dd className="text-right font-medium text-zinc-900 truncate">
                                {selectedProveedor ? selectedProveedor.nombre : <span className="text-zinc-500 font-normal">—</span>}
                            </dd>
                        </div>
                        <div className="flex items-start justify-between gap-3">
                            <dt className="text-zinc-600 shrink-0">Comprobante</dt>
                            <dd className="text-right font-medium text-zinc-900 truncate tabular-nums">
                                {voucherLabel ?? <span className="text-zinc-500 font-normal">—</span>}
                            </dd>
                        </div>
                        <div className="flex items-start justify-between gap-3">
                            <dt className="text-zinc-600 shrink-0">Pago</dt>
                            <dd className="text-right font-medium text-zinc-900">
                                {paymentLabel ?? <span className="text-zinc-500 font-normal">—</span>}
                            </dd>
                        </div>
                    </dl>

                    {/* Primary Submit Action */}
                    <div className="pt-2 space-y-2">
                        <button
                            type="submit"
                            disabled={loading || idProducts.length === 0}
                            className="w-full h-10 rounded-md bg-zinc-900 hover:bg-zinc-800 disabled:bg-zinc-200 disabled:text-zinc-600 text-white text-sm font-medium flex items-center justify-center gap-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 transition-colors cursor-pointer disabled:cursor-not-allowed"
                        >
                            {loading && (
                                <span
                                    aria-hidden="true"
                                    className="size-3.5 rounded-full border-2 border-zinc-400 border-t-white animate-spin"
                                />
                            )}
                            <span>{loading ? 'Registrando orden...' : 'Registrar orden de compra'}</span>
                        </button>

                        {idProducts.length === 0 && (
                            <p className="text-xs text-zinc-600 text-center">
                                Agrega al menos un producto para registrar la compra.
                            </p>
                        )}
                    </div>
                </aside>
            </form>
        </div>
    );
}
