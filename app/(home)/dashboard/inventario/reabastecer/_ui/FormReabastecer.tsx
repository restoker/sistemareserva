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
    DocumentTextIcon,
    BanknotesIcon,
    CreditCardIcon,
    CalendarIcon,
    HashtagIcon,
    ShoppingBagIcon,
    SparklesIcon,
    BuildingStorefrontIcon,
    CheckCircleIcon,
    ClockIcon
} from '@heroicons/react/24/outline';
import { Controller, useForm } from 'react-hook-form';
import z from 'zod';
import { compraSchema } from '@/types/compra-schema';
import { zodResolver } from '@hookform/resolvers/zod';
import { useAction } from 'next-safe-action/hooks';
import { compraAction } from '@/server/actions/compras/compra-action';
import { addToast, Tooltip, useDisclosure } from '@heroui/react';
import Image from 'next/image';
import formatPrice from '@/lib/format-price';
import ModalNewProveedorForm from '../../proveedor/_ui/ModalNewProveedorForm';
import { motion, AnimatePresence } from 'framer-motion';

interface IProps {
    caja: Caja;
    tipoDocumentos: TipoDocumento[];
    tiposComprobantes: TipoComprobante[];
    proveedores: Proveedores[];
    productos: Producto[];
}

const formaPago = [
    { id: '1', title: 'Efectivo', icon: BanknotesIcon, desc: 'Pago inmediato en caja' },
    { id: '2', title: 'Crédito', icon: CreditCardIcon, desc: 'Pago a plazos o diferido' },
];

const FormReabastecer = ({
    caja,
    tipoDocumentos,
    tiposComprobantes,
    proveedores,
    productos
}: IProps) => {
    const [loading, setLoading] = useState(false);
    const [total, setTotal] = useState(0);
    const [igv, setIgv] = useState(0);
    const [montobase, setMontobase] = useState(0);
    const { isOpen, onOpen, onOpenChange } = useDisclosure();
    const { handleOpen, idProducts, deleteProduct } = reabastecerStore();

    useEffect(() => {
        const totalCalculated = idProducts.reduce((acc, product) => acc + product.cantidad * product.precioCompra, 0);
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
        }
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
        }
    });

    const onSubmit = (data: z.infer<typeof compraSchema>) => {
        if (idProducts.length === 0) {
            addToast({
                title: 'Carrito vacío',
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

    return (
        <div className="min-h-screen bg-zinc-800 text-zinc-100 rounded-3xl p-4 sm:p-6 lg:p-8 relative overflow-hidden">
            {/* Ambient Background Gradient Glows */}
            <div className="absolute top-0 left-1/4 w-96 h-96 bg-lime-500/10 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute bottom-0 right-10 w-120 h-120 bg-teal-500/10 rounded-full blur-3xl pointer-events-none" />

            {/* Loading Modal */}
            <AnimatePresence>
                {loading && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-zinc-950/80 backdrop-blur-xl h-dvh w-dvw"
                    >
                        <div className="relative flex items-center justify-center">
                            <div className="animate-spin rounded-full h-24 w-24 border-4 border-lime-500/20 border-t-lime-400" />
                            <SparklesIcon className="w-8 h-8 text-lime-400 absolute animate-pulse" />
                        </div>
                        <p className="mt-6 text-sm font-semibold tracking-widest text-lime-400 uppercase">
                            Procesando Orden de Compra...
                        </p>
                    </motion.div>
                )}
            </AnimatePresence>

            <ModalAddProduct productos={productos} />
            {/* Modal new proveedor */}
            <ModalNewProveedorForm
                isOpen={isOpen}
                onOpenChange={onOpenChange}
                tipoDocumentos={tipoDocumentos}
            />

            <main className="mx-auto max-w-7xl relative z-10">
                {/* Header Banner & Status Bar */}
                <motion.header
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    className="mb-8 rounded-2xl bg-zinc-900/80 border border-zinc-800/80 p-6 backdrop-blur-xl shadow-2xl flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                    <div>
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-lime-500/10 border border-lime-500/20 text-lime-400 text-xs font-medium mb-3">
                            <BuildingStorefrontIcon className="w-3.5 h-3.5" />
                            <span>Módulo de Inventario & Stock</span>
                        </div>
                        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight bg-linear-to-r from-white via-zinc-200 to-zinc-400 bg-clip-text text-transparent">
                            Reabastecimiento de Productos
                        </h1>
                        <p className="text-xs sm:text-sm text-zinc-400 mt-1">
                            Registre comprobantes de compra e incremente el stock de su establecimiento.
                        </p>
                    </div>

                    <div className="flex items-center gap-3 self-start md:self-auto bg-zinc-950/60 p-2.5 rounded-xl border border-zinc-800">
                        <div className="relative">
                            <span className="relative flex h-3 w-3">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-lime-400 opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-3 w-3 bg-lime-500"></span>
                            </span>
                        </div>
                        <div className="text-xs">
                            <p className="text-zinc-400 font-medium">Caja Operativa</p>
                            <p className="text-zinc-200 font-bold">
                                {caja.usuario?.name ? `${caja.usuario.name}` : 'Caja Principal'}
                            </p>
                        </div>
                    </div>
                </motion.header>

                <form onSubmit={form.handleSubmit(onSubmit)} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                    {/* LEFT COLUMN: Form Section (7 Cols) */}
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.5, delay: 0.1 }}
                        className="lg:col-span-7 bg-zinc-900/60 border border-zinc-800/80 rounded-3xl p-6 sm:p-8 backdrop-blur-xl shadow-xl space-y-6"
                    >
                        <div className="flex items-center gap-3 border-b border-zinc-800 pb-4">
                            <div className="p-2.5 rounded-xl bg-lime-500/10 border border-lime-500/20 text-lime-400">
                                <DocumentTextIcon className="w-6 h-6" />
                            </div>
                            <div>
                                <h2 className="text-lg font-bold text-zinc-100">Información del Comprobante</h2>
                                <p className="text-xs text-zinc-400">Ingrese los datos correspondientes a la factura o boleta de compra.</p>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                            {/* Comprobante Select */}
                            <Controller
                                control={form.control}
                                name="comprobanteId"
                                render={({ field: { value, onChange } }) => (
                                    <div className="space-y-2">
                                        <label htmlFor="comprobanteId" className="block text-xs font-semibold uppercase tracking-wider text-zinc-300">
                                            Tipo de Comprobante
                                        </label>
                                        <div className="relative">
                                            <select
                                                value={value}
                                                onChange={onChange}
                                                id="comprobanteId"
                                                className="w-full appearance-none rounded-xl bg-zinc-950/80 border border-zinc-800 px-4 py-3 text-sm text-zinc-100 placeholder-zinc-500 focus:border-lime-500 focus:outline-none focus:ring-1 focus:ring-lime-500 transition-all cursor-pointer"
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
                                            <ChevronDownIcon className="pointer-events-none absolute right-3.5 top-1/2 -tranzinc-y-1/2 w-4 h-4 text-zinc-400" />
                                        </div>
                                        {form.formState.errors.comprobanteId && (
                                            <p className="text-xs text-rose-400 font-medium">
                                                {form.formState.errors.comprobanteId.message}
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
                                    <div className="space-y-2">
                                        <label htmlFor="fechaComprobante" className="block text-xs font-semibold uppercase tracking-wider text-zinc-300">
                                            Fecha de Emisión
                                        </label>
                                        <div className="relative">
                                            <input
                                                disabled
                                                id="fechaComprobante"
                                                type="date"
                                                value={value?.toISOString().split('T')[0]}
                                                className="w-full rounded-xl bg-zinc-950/40 border border-zinc-800/80 px-4 py-3 text-sm text-zinc-400 cursor-not-allowed"
                                            />
                                            <CalendarIcon className="absolute right-3.5 top-1/2 -tranzinc-y-1/2 w-4 h-4 text-zinc-500" />
                                        </div>
                                    </div>
                                )}
                            />

                            {/* Forma de Pago */}
                            <Controller
                                control={form.control}
                                name="tipoPago"
                                render={({ field: { value, onChange } }) => (
                                    <div className="space-y-2">
                                        <label htmlFor="tipoPago" className="block text-xs font-semibold uppercase tracking-wider text-zinc-300">
                                            Modalidad de Pago
                                        </label>
                                        <div className="relative">
                                            <select
                                                id="tipoPago"
                                                value={value}
                                                onChange={onChange}
                                                className="w-full appearance-none rounded-xl bg-zinc-950/80 border border-zinc-800 px-4 py-3 text-sm text-zinc-100 placeholder-zinc-500 focus:border-lime-500 focus:outline-none focus:ring-1 focus:ring-lime-500 transition-all cursor-pointer"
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
                                            <ChevronDownIcon className="pointer-events-none absolute right-3.5 top-1/2 -tranzinc-y-1/2 w-4 h-4 text-zinc-400" />
                                        </div>
                                        {form.formState.errors.tipoPago && (
                                            <p className="text-xs text-rose-400 font-medium">
                                                {form.formState.errors.tipoPago.message}
                                            </p>
                                        )}
                                    </div>
                                )}
                            />

                            {/* Número de Comprobante */}
                            <Controller
                                control={form.control}
                                name="numeroComprobante"
                                render={({ field: { value, onChange } }) => (
                                    <div className="space-y-2">
                                        <label htmlFor="numeroComprobante" className="block text-xs font-semibold uppercase tracking-wider text-zinc-300">
                                            N° Comprobante / Guía
                                        </label>
                                        <div className="relative">
                                            <input
                                                value={value}
                                                onChange={onChange}
                                                id="numeroComprobante"
                                                type="text"
                                                placeholder="Ej: F001-0004521"
                                                className="w-full rounded-xl bg-zinc-950/80 border border-zinc-800 px-4 py-3 text-sm text-zinc-100 placeholder-zinc-600 focus:border-lime-500 focus:outline-none focus:ring-1 focus:ring-lime-500 transition-all"
                                            />
                                            <HashtagIcon className="absolute right-3.5 top-1/2 -tranzinc-y-1/2 w-4 h-4 text-zinc-500" />
                                        </div>
                                        {form.formState.errors.numeroComprobante && (
                                            <p className="text-xs text-rose-400 font-medium">
                                                {form.formState.errors.numeroComprobante.message}
                                            </p>
                                        )}
                                    </div>
                                )}
                            />

                            {/* Conditional: Crédito Days */}
                            <AnimatePresence>
                                {selectedTipoPago === '2' && (
                                    <motion.div
                                        initial={{ opacity: 0, height: 0 }}
                                        animate={{ opacity: 1, height: 'auto' }}
                                        exit={{ opacity: 0, height: 0 }}
                                        className="sm:col-span-2"
                                    >
                                        <Controller
                                            control={form.control}
                                            name="numeroDiasCredito"
                                            render={({ field: { value, onChange } }) => (
                                                <div className="space-y-2 bg-lime-500/5 p-4 rounded-2xl border border-lime-500/20">
                                                    <label htmlFor="numeroDiasCredito" className="text-xs font-semibold uppercase tracking-wider text-lime-400 flex items-center gap-1.5">
                                                        <ClockIcon className="w-4 h-4" />
                                                        Días de Crédito Acordados
                                                    </label>
                                                    <input
                                                        type="number"
                                                        id="numeroDiasCredito"
                                                        min={1}
                                                        value={value || ''}
                                                        onChange={(e) => onChange(Number(e.target.value))}
                                                        placeholder="Ej: 30 días"
                                                        className="w-full rounded-xl bg-zinc-950/90 border border-zinc-800 px-4 py-2.5 text-sm text-zinc-100 focus:border-lime-500 focus:outline-none focus:ring-1 focus:ring-lime-500"
                                                    />
                                                    {form.formState.errors.numeroDiasCredito && (
                                                        <p className="text-xs text-rose-400 font-medium">
                                                            {form.formState.errors.numeroDiasCredito.message}
                                                        </p>
                                                    )}
                                                </div>
                                            )}
                                        />
                                    </motion.div>
                                )}
                            </AnimatePresence>

                            {/* Proveedor Input with Add Action */}
                            <Controller
                                name="idProveedor"
                                control={form.control}
                                render={({ field: { value, onChange } }) => (
                                    <div className="sm:col-span-2 space-y-2">
                                        <div className="flex items-center justify-between">
                                            <label htmlFor="comprobante" className="block text-xs font-semibold uppercase tracking-wider text-zinc-300">
                                                Proveedor Asignado
                                            </label>
                                            <Tooltip content="Registrar nuevo proveedor" color="success" closeDelay={100}>
                                                <button
                                                    type="button"
                                                    onClick={() => onOpen()}
                                                    className="inline-flex items-center gap-1 text-xs font-semibold text-lime-400 hover:text-lime-300 transition-colors cursor-pointer"
                                                >
                                                    <UserPlusIcon className="w-4 h-4" />
                                                    <span>Nuevo Proveedor</span>
                                                </button>
                                            </Tooltip>
                                        </div>
                                        <div className="relative">
                                            <select
                                                value={value}
                                                onChange={onChange}
                                                id="comprobante"
                                                className="w-full appearance-none rounded-xl bg-zinc-950/80 border border-zinc-800 px-4 py-3 text-sm text-zinc-100 placeholder-zinc-500 focus:border-lime-500 focus:outline-none focus:ring-1 focus:ring-lime-500 transition-all cursor-pointer"
                                            >
                                                <option disabled value="" className="bg-zinc-900 text-zinc-500">
                                                    Seleccione un proveedor de la lista
                                                </option>
                                                {proveedores.map((proveedor) => (
                                                    <option key={proveedor.id} value={proveedor.id} className="bg-zinc-900 text-zinc-100">
                                                        {proveedor.nombre}
                                                    </option>
                                                ))}
                                            </select>
                                            <ChevronDownIcon className="pointer-events-none absolute right-3.5 top-1/2 -tranzinc-y-1/2 w-4 h-4 text-zinc-400" />
                                        </div>
                                        {form.formState.errors.idProveedor && (
                                            <p className="text-xs text-rose-400 font-medium">
                                                {form.formState.errors.idProveedor.message}
                                            </p>
                                        )}
                                    </div>
                                )}
                            />
                        </div>
                    </motion.div>

                    {/* RIGHT COLUMN: Order Summary Bento Card (5 Cols) */}
                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.5, delay: 0.2 }}
                        className="lg:col-span-5 bg-zinc-900/90 border border-zinc-800 rounded-3xl p-6 sm:p-8 backdrop-blur-xl shadow-2xl flex flex-col justify-between space-y-6 relative overflow-hidden"
                    >
                        {/* Background Glow */}
                        <div className="absolute top-0 right-0 w-64 h-64 bg-lime-500/10 rounded-full blur-3xl pointer-events-none" />

                        <div>
                            {/* Card Header & Add Product Trigger */}
                            <div className="flex items-center justify-between border-b border-zinc-800 pb-4">
                                <div className="flex items-center gap-2.5">
                                    <ShoppingBagIcon className="w-5 h-5 text-lime-400" />
                                    <h2 className="text-lg font-bold text-zinc-100">Detalle de Compra</h2>
                                </div>
                                <motion.button
                                    whileHover={{ scale: 1.03 }}
                                    whileTap={{ scale: 0.97 }}
                                    type="button"
                                    onClick={(e) => {
                                        e.preventDefault();
                                        handleOpen(true);
                                    }}
                                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-linear-to-r from-lime-500 to-teal-400 text-zinc-950 text-xs font-bold shadow-lg shadow-lime-500/20 hover:from-lime-400 hover:to-teal-300 transition-all cursor-pointer"
                                >
                                    <PlusIcon className="w-4 h-4 text-zinc-950 stroke-3" />
                                    <span>Agregar Producto</span>
                                </motion.button>
                            </div>

                            {/* Product List */}
                            <div className="mt-4 max-h-88 overflow-y-auto pr-1 space-y-3 custom-scrollbar">
                                <AnimatePresence mode="popLayout">
                                    {idProducts.length === 0 ? (
                                        <motion.div
                                            initial={{ opacity: 0 }}
                                            animate={{ opacity: 1 }}
                                            className="text-center py-10 px-4 rounded-2xl border border-dashed border-zinc-800 bg-zinc-950/40"
                                        >
                                            <ShoppingBagIcon className="w-10 h-10 mx-auto text-zinc-600 mb-2" />
                                            <p className="text-sm font-semibold text-zinc-300">No hay productos agregados</p>
                                            <p className="text-xs text-zinc-500 mt-1 max-w-xs mx-auto">
                                                Haga clic en &quot;Agregar Producto&quot; para seleccionar ítems a reabastecer.
                                            </p>
                                        </motion.div>
                                    ) : (
                                        idProducts.map((product, i) => (
                                            <motion.div
                                                key={product.productoId}
                                                initial={{ opacity: 0, scale: 0.95, y: 10 }}
                                                animate={{ opacity: 1, scale: 1, y: 0 }}
                                                exit={{ opacity: 0, scale: 0.9, x: -20 }}
                                                transition={{ duration: 0.2 }}
                                                className="group flex items-center gap-3 p-3.5 rounded-2xl bg-zinc-950/70 border border-zinc-800/80 hover:border-lime-500/30 transition-all"
                                            >
                                                <div className="w-12 h-12 rounded-xl bg-zinc-900 shrink-0 relative overflow-hidden border border-zinc-800">
                                                    {product.imagen ? (
                                                        <Image
                                                            src={product.imagen}
                                                            alt={product.nombre}
                                                            fill
                                                            className="object-cover group-hover:scale-105 transition-transform duration-300"
                                                        />
                                                    ) : (
                                                        <div className="w-full h-full flex items-center justify-center text-zinc-600 font-bold text-xs">
                                                            N/A
                                                        </div>
                                                    )}
                                                </div>

                                                <div className="flex-1 min-w-0">
                                                    <h3 className="text-xs font-bold text-zinc-200 truncate">
                                                        {product.nombre}
                                                    </h3>
                                                    <div className="flex items-center gap-2 mt-1">
                                                        <span className="text-[11px] font-semibold text-lime-400 bg-lime-500/10 px-2 py-0.5 rounded-md border border-lime-500/20">
                                                            {product.cantidad} Unidades
                                                        </span>
                                                        <span className="text-[11px] text-zinc-400">
                                                            Costo unit.: {formatPrice(product.precioCompra)}
                                                        </span>
                                                    </div>
                                                </div>

                                                <div className="text-right flex items-center gap-3">
                                                    <div className="text-xs font-extrabold text-zinc-100">
                                                        {formatPrice(product.cantidad * product.precioCompra)}
                                                    </div>
                                                    <button
                                                        type="button"
                                                        onClick={() => deleteProduct(product.productoId, i)}
                                                        className="p-1.5 rounded-lg text-zinc-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
                                                        title="Eliminar producto"
                                                    >
                                                        <TrashIcon className="w-4 h-4" />
                                                    </button>
                                                </div>
                                            </motion.div>
                                        ))
                                    )}
                                </AnimatePresence>
                            </div>
                        </div>

                        {/* Financial Totals Bento Grid */}
                        <div className="pt-4 border-t border-zinc-800 space-y-3">
                            <div className="flex items-center justify-between text-xs text-zinc-400">
                                <span>Subtotal (Sin IGV)</span>
                                <span className="font-semibold text-zinc-200">{formatPrice(montobase)}</span>
                            </div>

                            <div className="flex items-center justify-between text-xs text-zinc-400">
                                <span>IGV (18%)</span>
                                <span className="font-semibold text-zinc-200">{formatPrice(igv)}</span>
                            </div>

                            <div className="p-4 rounded-2xl bg-linear-to-r from-lime-950/60 to-zinc-950 border border-lime-500/30 flex items-center justify-between">
                                <div>
                                    <p className="text-xs font-medium text-lime-400 uppercase tracking-wider">Total a Pagar</p>
                                    <p className="text-2xl font-black tracking-tight text-white mt-0.5">
                                        {formatPrice(total)}
                                    </p>
                                </div>
                                <div className="p-2 rounded-xl bg-lime-500/10 border border-lime-500/20 text-lime-400">
                                    <CheckCircleIcon className="w-6 h-6" />
                                </div>
                            </div>

                            {/* Submit Order Action Button */}
                            <motion.button
                                whileHover={{ scale: 1.01 }}
                                whileTap={{ scale: 0.99 }}
                                type="submit"
                                disabled={loading}
                                className="w-full py-4 px-6 rounded-2xl bg-linear-to-r from-lime-500 via-teal-400 to-lime-400 text-zinc-950 font-black text-sm uppercase tracking-wider shadow-xl shadow-lime-500/20 hover:from-lime-400 hover:to-teal-300 transition-all cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                <SparklesIcon className="w-5 h-5 text-zinc-950" />
                                <span>Registrar Orden de Compra</span>
                            </motion.button>
                        </div>
                    </motion.div>
                </form>
            </main>
        </div>
    );
};

export default FormReabastecer;