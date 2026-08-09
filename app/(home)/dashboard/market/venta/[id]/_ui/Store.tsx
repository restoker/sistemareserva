'use client';

import {
    Description,
    Menu,
    MenuButton,
    Radio,
    RadioGroup,
    Label
} from '@headlessui/react';
import {
    MagnifyingGlassIcon,
    ShoppingCartIcon,
    UserIcon,
    BuildingOfficeIcon,
    SparklesIcon,
    CheckCircleIcon,
    TagIcon,
    ExclamationTriangleIcon,
    LockClosedIcon
} from '@heroicons/react/24/outline';
import { useEffect, useState, Fragment, useRef } from 'react';
import ListaOrdenes from './ListaOrdenes';
import { Habitacion, Producto, TipoComprobante, TipoDocumento, TipoPago } from '@/interfaces';
import { addToast, Select, SelectItem } from '@heroui/react';
import formatPrice from '@/lib/format-price';
import clsx from 'clsx';
import Paginacion from './Paginacion';
import ModalPayOrder from './ModalPayOrder';
import { ventaStore } from '@/store/ventaStore';
import ModalSearchProduct from './ModalSearchProduct';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';

export interface ProductoOrder {
    id: string,
    nombre: string,
    precioVenta: number,
    precioPersonal: number,
    precioTurista: number,
    cantidad: number,
    imagen: string,
    stock: number,
}

const tipoClientes = [
    { id: 'turista', title: 'Huésped Hotel', icon: BuildingOfficeIcon, subtitle: 'Tarifa huésped hospedado' },
    { id: 'personal', title: 'Personal Hotel', icon: UserIcon, subtitle: 'Tarifa preferencial colaboradores' },
];

interface StoreProps {
    productos: Producto[];
    totalPages: number;
    pagination: number;
    habitacionesOcuapdas: Habitacion[];
    lugarId: string;
    tiposComprobantes: TipoComprobante[];
    tiposDePago: TipoPago[];
    tiposDocumentos: TipoDocumento[];
}

const Store = ({ productos, pagination, habitacionesOcuapdas, lugarId, tiposComprobantes, tiposDePago, tiposDocumentos }: StoreProps) => {
    const tipoClienteRef = useRef<HTMLLegendElement>(null);
    const [open, setOpen] = useState(false);
    const [orden, setOrden] = useState<ProductoOrder[]>([]);
    const [tipoCliente, setTipoCliente] = useState<string>('');
    const [igv, setIgv] = useState(0);
    const [montoBase, setMontoBase] = useState(0);
    const [habitacionId, setHabitacionId] = useState<string>('');
    const [total, setTotal] = useState<number>(0);
    const [showmodalpay, setShowmodalpay] = useState<boolean>(false);

    const { handleOrden, handleLugarId, handleTipoCliente } = ventaStore();

    useEffect(() => {
        if (tipoCliente === '') return;
        const totalCalculado = orden.reduce((a: number, b: ProductoOrder) => {
            if (tipoCliente === 'turista') return a + (Number(b.precioTurista) * Number(b.cantidad));
            if (tipoCliente === 'personal') return a + (Number(b.precioPersonal) * Number(b.cantidad));
            return a + (Number(b.precioVenta) * Number(b.cantidad));
        }, 0);
        const totalNumber = Number(totalCalculado.toFixed(2));
        const montoBaseNumber = Number((totalNumber / 1.18).toFixed(2));
        const newIgv = Number((totalNumber - montoBaseNumber).toFixed(2));
        setMontoBase(montoBaseNumber);
        setIgv(newIgv);
        setTotal(totalNumber);
    }, [orden, tipoCliente]);

    const addItemOrden = (item: Producto) => {
        if (orden.length > 0) {
            const existe = orden.find(product => item.id === product.id);
            const { precioCompra, activo, createdAt, categoriaId, createdByUserId, lugarVentaId, modifiedByUserId, proveedorId, lugarVenta, ...rest } = item;
            if (!existe) {
                const newRes = { ...rest, cantidad: 0 };
                const producto = newRes as ProductoOrder;
                producto.cantidad = 1;
                const nuevaOrden = [...orden, producto];
                setOrden(nuevaOrden);
                addToast({
                    title: 'Producto Agregado',
                    description: `${item.nombre} añadido al carrito`,
                    color: 'success',
                    variant: 'flat',
                    timeout: 1200,
                    shouldShowTimeoutProgress: true,
                });
            } else {
                const index = orden.findIndex((product) => item.id === product.id);
                if (existe.cantidad >= item.stock) {
                    addToast({
                        title: 'Stock Insuficiente',
                        description: `No hay más stock disponible para ${item.nombre}`,
                        timeout: 2000,
                        color: 'danger',
                    });
                    return;
                }
                const nuevaOrden = [...orden];
                nuevaOrden[index].cantidad += 1;
                addToast({
                    title: 'Cantidad Actualizada',
                    description: `Se incrementó la cantidad de ${item.nombre}`,
                    color: 'success',
                    variant: 'flat',
                    timeout: 1000,
                    shouldShowTimeoutProgress: true,
                });
                setOrden(nuevaOrden);
            }
        } else {
            const { precioCompra, activo, createdAt, categoriaId, createdByUserId, lugarVentaId, modifiedByUserId, proveedorId, lugarVenta, ...rest } = item;
            const newRes = { ...rest, cantidad: 0 };
            const producto = newRes as ProductoOrder;
            producto.cantidad = 1;
            const nuevaOrden = [...orden, producto];
            setOrden(nuevaOrden);
            addToast({
                title: 'Producto Agregado',
                description: `${item.nombre} añadido al carrito`,
                color: 'success',
                variant: 'flat',
                timeout: 1200,
                shouldShowTimeoutProgress: true,
            });
        }
    };

    const pagarOrden = () => {
        if (orden.length === 0) return;
        const orderState = orden.map(item => ({
            id: item.id,
            cantidad: item.cantidad,
        }));
        handleLugarId(lugarId);
        handleTipoCliente(tipoCliente);
        handleOrden(orderState);
        setShowmodalpay(true);
    };

    const handleChangeTipoCliente = (id: string) => {
        setTipoCliente(id);
    };

    const handleOpenSearchProduct = () => {
        setOpen(true);
    };

    const totalItemsOrden = orden.reduce((sum, item) => sum + item.cantidad, 0);

    return (
        <>
            <ModalPayOrder
                tiposComprobantes={tiposComprobantes}
                total={total}
                openmodal={showmodalpay}
                setOpenmodal={setShowmodalpay}
                orden={orden}
                setOrden={setOrden}
                habitacionId={habitacionId}
                tiposDePago={tiposDePago}
                tiposDocumentos={tiposDocumentos}
            />

            <ModalSearchProduct
                productos={productos}
                open={open}
                setOpen={setOpen}
                addItemOrden={addItemOrden}
                tipoCliente={tipoCliente}
            />

            <main className="w-full max-w-full overflow-x-hidden min-h-screen text-zinc-100 pb-20">
                {/* Floating Sticky Top Nav / Header */}
                <header className="sticky top-2 z-40 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 mb-4">
                    <nav className="backdrop-blur-xl bg-zinc-950/90 border border-white/10 rounded-2xl shadow-2xl shadow-black/50 px-4 sm:px-6 py-2.5 flex items-center justify-between transition-all duration-300">
                        {/* Brand & Status */}
                        <div className="flex items-center gap-3">
                            <div className="relative flex items-center justify-center p-1.5 rounded-xl bg-white/5 border border-white/10">
                                <Image
                                    height={24}
                                    width={24}
                                    src="/img/logo.svg"
                                    alt="Logo"
                                    className="h-6 w-auto object-contain"
                                />
                            </div>
                            <div>
                                <div className="flex items-center gap-2">
                                    <span className="inline-block w-2 h-2 rounded-full bg-lime-400 animate-pulse"></span>
                                    <h1 className="text-sm font-bold tracking-tight text-white">Terminal POS</h1>
                                </div>
                            </div>
                        </div>

                        {/* Search & Cart Quick Action (Sticky Search Button) */}

                    </nav>
                </header>

                {/* Main Content Container */}
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    {/* Compact Customer & Tariff Selection Bar */}
                    <div className={clsx(
                        'relative overflow-hidden rounded-2xl p-4 md:p-5 mb-6 backdrop-blur-xl transition-all duration-300 border-2',
                        tipoCliente === ''
                            ? 'bg-gradient-to-r from-amber-950/60 via-zinc-900/90 to-amber-950/60 border-amber-500/70 shadow-2xl shadow-amber-500/15'
                            : 'bg-zinc-900/60 border-white/10'
                    )}>
                        {/* Background Ambient Glow for Unselected State */}
                        {tipoCliente === '' && (
                            <div className="absolute top-0 right-0 -mt-8 -mr-8 w-48 h-48 bg-amber-500/20 rounded-full blur-2xl pointer-events-none animate-pulse"></div>
                        )}

                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
                            <div className="flex items-start gap-3">
                                <div className={clsx(
                                    'p-2.5 rounded-xl border transition-colors shrink-0',
                                    tipoCliente === ''
                                        ? 'bg-amber-500/25 text-amber-300 border-amber-500/60 shadow-lg shadow-amber-500/20 animate-bounce'
                                        : 'bg-lime-500/10 text-lime-400 border-lime-500/20'
                                )}>
                                    {tipoCliente === '' ? (
                                        <ExclamationTriangleIcon className="h-5 w-5" />
                                    ) : (
                                        <SparklesIcon className="h-5 w-5" />
                                    )}
                                </div>
                                <div>
                                    <div className="flex items-center gap-2">
                                        <h2 className="text-base sm:text-lg font-extrabold text-white">Tarifa de Cliente</h2>
                                        {tipoCliente === '' && (
                                            <span className="text-[11px] font-black px-2.5 py-0.5 rounded-full bg-amber-500 text-zinc-950 uppercase tracking-wider animate-pulse shadow-md shadow-amber-500/30">
                                                ⚠️ PASO 1 OBLIGATORIO
                                            </span>
                                        )}
                                    </div>
                                    <p className={clsx('text-xs sm:text-sm mt-0.5 font-semibold', tipoCliente === '' ? 'text-amber-300' : 'text-zinc-400')}>
                                        {tipoCliente === ''
                                            ? 'Seleccione a continuación para activar los precios y habilitar la venta de productos:'
                                            : `Tarifa activa: ${tipoCliente === 'turista' ? 'Huésped Hotel' : 'Personal'}`}
                                    </p>
                                </div>
                            </div>

                            {/* Customer Type Bento Pills */}
                            <div className="flex-1 max-w-xl">
                                <fieldset>
                                    <legend ref={tipoClienteRef} className="sr-only">Tipo de cliente</legend>

                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                        {tipoClientes.map((cliente) => {
                                            const IconComp = cliente.icon;
                                            const isSelected = tipoCliente === cliente.id;
                                            return (
                                                <motion.button
                                                    key={cliente.id}
                                                    type="button"
                                                    whileTap={{ scale: 0.98 }}
                                                    onClick={() => handleChangeTipoCliente(cliente.id)}
                                                    className={clsx(
                                                        'group relative flex items-center gap-3 p-3 rounded-xl text-left transition-all duration-200 border-2 cursor-pointer overflow-hidden',
                                                        isSelected
                                                            ? 'bg-lime-500/20 border-lime-500 shadow-xl shadow-lime-500/15'
                                                            : tipoCliente === ''
                                                                ? 'bg-amber-500/10 hover:bg-amber-500/20 border-amber-400/80 shadow-lg shadow-amber-500/10 animate-pulse'
                                                                : 'bg-zinc-950/50 hover:bg-zinc-900 border-white/10 hover:border-white/20'
                                                    )}
                                                >
                                                    <div className={clsx(
                                                        'p-2 rounded-lg transition-colors duration-150 shrink-0 relative z-10',
                                                        isSelected
                                                            ? 'bg-lime-500 text-zinc-950 font-bold'
                                                            : tipoCliente === ''
                                                                ? 'bg-amber-500 text-zinc-950 font-black'
                                                                : 'bg-white/5 text-zinc-400 group-hover:text-white'
                                                    )}>
                                                        <IconComp className="h-4 w-4" />
                                                    </div>
                                                    <div className="flex-1 min-w-0 relative z-10">
                                                        <div className="flex items-center justify-between">
                                                            <span className={clsx('text-xs sm:text-sm font-extrabold truncate', isSelected ? 'text-lime-400' : tipoCliente === '' ? 'text-amber-200' : 'text-white')}>
                                                                {cliente.title}
                                                            </span>
                                                            {isSelected ? (
                                                                <CheckCircleIcon className="h-5 w-5 text-lime-400 shrink-0 ml-1" />
                                                            ) : tipoCliente === '' && (
                                                                <span className="text-[10px] font-black px-1.5 py-0.5 rounded bg-amber-400 text-zinc-950 uppercase shrink-0">
                                                                    Elegir
                                                                </span>
                                                            )}
                                                        </div>
                                                    </div>
                                                </motion.button>
                                            );
                                        })}
                                    </div>
                                </fieldset>

                                {/* Guest Room Selector (Ultra-Smooth GPU Accelerated) */}
                                <AnimatePresence mode="wait">
                                    {tipoCliente === 'turista' && (
                                        <motion.div
                                            initial={{ opacity: 0, y: -6, scale: 0.98 }}
                                            animate={{ opacity: 1, y: 0, scale: 1 }}
                                            exit={{ opacity: 0, y: -6, scale: 0.98 }}
                                            transition={{ duration: 0.18, ease: 'easeOut' }}
                                            className="mt-3 p-2.5 rounded-xl bg-zinc-950/90 border border-lime-500/30 overflow-hidden"
                                        >
                                            <Select
                                                className="w-full"
                                                label="Habitación del Huésped"
                                                placeholder="Seleccione la habitación..."
                                                variant="bordered"
                                                size="sm"
                                                classNames={{
                                                    label: '!text-zinc-300 font-medium text-xs',
                                                    trigger: 'border-white/20 bg-zinc-900 hover:border-lime-500/50 text-white min-h-9',
                                                    value: 'text-white font-semibold text-xs',
                                                    popoverContent: 'bg-zinc-900 border border-white/10 text-white shadow-2xl'
                                                }}
                                                listboxProps={{
                                                    itemClasses: {
                                                        base: [
                                                            'bg-zinc-900',
                                                            'text-zinc-100',
                                                            'data-[hover=true]:bg-zinc-800',
                                                            'data-[hover=true]:text-lime-400',
                                                            'data-[focus=true]:bg-zinc-800',
                                                            'data-[focus=true]:text-lime-400',
                                                            'data-[selected=true]:bg-lime-500/20',
                                                            'data-[selected=true]:text-lime-400',
                                                        ]
                                                    }
                                                }}
                                                onChange={(value) => {
                                                    setHabitacionId(value.target.value);
                                                }}
                                            >
                                                {habitacionesOcuapdas.map((habitacion) => (
                                                    <SelectItem
                                                        key={habitacion.id}
                                                        textValue={habitacion.nombre ?? undefined}
                                                        className="data-[hover=true]:bg-zinc-800 data-[hover=true]:text-lime-400"
                                                    >
                                                        <div className="flex items-center justify-between text-xs w-full">
                                                            <span className="font-semibold text-inherit">{habitacion.nombre}</span>
                                                            <span className="text-[10px] text-lime-400 font-medium px-2 py-0.5 bg-lime-500/10 rounded-full border border-lime-500/20">Ocupado</span>
                                                        </div>
                                                    </SelectItem>
                                                ))}
                                            </Select>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>
                        </div>
                    </div>

                    {/* Products Grid & Order Summary Container */}
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                        {/* Products Bento Grid Section */}
                        <div className="lg:col-span-7 xl:col-span-8 relative min-h-[400px]">
                            {/* Locked Glass Overlay when no customer type is selected */}
                            <AnimatePresence>
                                {tipoCliente === '' && (
                                    <motion.div
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        exit={{ opacity: 0 }}
                                        transition={{ duration: 0.2 }}
                                        className="absolute inset-0 z-40 rounded-3xl bg-zinc-950/80 backdrop-blur-md border-2 border-amber-500/50 flex flex-col items-center justify-center p-6 text-center shadow-2xl overflow-hidden"
                                    >
                                        <div className="p-4 rounded-2xl bg-amber-500/20 text-amber-300 border-2 border-amber-500/50 shadow-xl shadow-amber-500/20 mb-4 animate-bounce">
                                            <LockClosedIcon className="h-8 w-8" />
                                        </div>
                                        <h3 className="text-lg sm:text-xl font-black text-white mb-2">
                                            Catálogo de Productos Bloqueado
                                        </h3>
                                        <p className="text-xs sm:text-sm text-zinc-300 max-w-md mb-6 leading-relaxed">
                                            Para desbloquear la selección de productos y aplicar el esquema de tarifas correspondiente, primero debe seleccionar el <strong className="text-amber-300">Tipo de Cliente</strong> arriba (&quot;Huésped Hotel&quot; o &quot;Personal&quot;).
                                        </p>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                tipoClienteRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                                            }}
                                            className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 font-black text-xs sm:text-sm transition-all duration-200 shadow-lg shadow-amber-500/30 hover:scale-105 cursor-pointer flex items-center gap-2"
                                        >
                                            <SparklesIcon className="h-4 w-4" />
                                            <span>Seleccionar Tipo de Cliente</span>
                                        </button>
                                    </motion.div>
                                )}
                            </AnimatePresence>

                            {/* Sticky Search & Catalog Toolbar Header */}
                            <div className="sticky top-16 z-20 flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 p-3 rounded-2xl bg-zinc-950/80 border border-white/10 backdrop-blur-xl shadow-xl">
                                <div className="flex items-center gap-2">
                                    <h3 className="text-sm font-bold text-white flex items-center gap-2">
                                        Catálogo de Productos
                                        <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-white/10 text-zinc-300">
                                            {productos.length}
                                        </span>
                                    </h3>
                                    {tipoCliente === '' && (
                                        <span className="text-[10px] text-amber-300 bg-amber-500/20 border border-amber-500/40 px-2 py-0.5 rounded-md font-extrabold animate-pulse">
                                            ⚠️ Requiere selección de cliente
                                        </span>
                                    )}
                                </div>

                                <button
                                    type="button"
                                    onClick={() => {
                                        if (tipoCliente.length === 0) {
                                            addToast({
                                                title: 'Seleccione Tipo de Cliente',
                                                description: 'Elija el tipo de tarifa antes de buscar productos',
                                                color: 'warning',
                                                timeout: 2500,
                                            });
                                            return;
                                        }
                                        handleOpenSearchProduct();
                                    }}
                                    className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-lime-500 hover:bg-lime-400 text-zinc-950 text-xs font-extrabold transition-all duration-200 shadow-md shadow-lime-500/20 cursor-pointer active:scale-95"
                                >
                                    <MagnifyingGlassIcon className="h-4 w-4" />
                                    <span>Buscar (⌘K)</span>
                                </button>
                            </div>

                            {/* Dense Bento Grid */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 grid-flow-dense">
                                {productos.map((producto) => {
                                    const outOfStock = producto.stock <= 0;
                                    const price = tipoCliente === 'turista'
                                        ? producto.precioTurista
                                        : tipoCliente === 'personal'
                                            ? producto.precioPersonal
                                            : producto.precioVenta;

                                    return (
                                        <div
                                            key={producto.id}
                                            className={clsx(
                                                'group relative flex flex-col justify-between overflow-hidden rounded-2xl p-4 transition-all duration-300 border backdrop-blur-md',
                                                outOfStock
                                                    ? 'bg-zinc-900/40 border-white/5 opacity-75'
                                                    : 'bg-zinc-900/70 hover:bg-zinc-900/90 border-white/10 hover:border-lime-500/50 hover:shadow-xl hover:shadow-lime-500/10'
                                            )}
                                        >
                                            {/* Product Top Header: Stock Badge & Title */}
                                            <div>
                                                <div className="flex items-start justify-between gap-2 mb-3">
                                                    <h4 className="text-sm font-bold text-white group-hover:text-lime-400 transition-colors line-clamp-2 leading-snug">
                                                        {producto.nombre}
                                                    </h4>
                                                    <span className={clsx(
                                                        'shrink-0 text-[10px] font-extrabold px-2 py-0.5 rounded-md uppercase tracking-wider border',
                                                        outOfStock
                                                            ? 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                                                            : 'bg-lime-500/10 text-lime-400 border-lime-500/20'
                                                    )}>
                                                        {outOfStock ? 'Agotado' : `${producto.stock} un.`}
                                                    </span>
                                                </div>
                                            </div>

                                            {/* Product Image Stage */}
                                            <div className="relative w-full h-36 my-2 rounded-xl bg-zinc-950/60 border border-white/5 overflow-hidden flex items-center justify-center p-2">
                                                {producto.imagen ? (
                                                    <Image
                                                        height={140}
                                                        width={140}
                                                        src={producto.imagen}
                                                        alt={producto.nombre}
                                                        className="w-full h-full object-contain object-center transition-transform duration-500 group-hover:scale-105"
                                                    />
                                                ) : (
                                                    <div className="flex flex-col items-center justify-center text-zinc-600">
                                                        <TagIcon className="h-8 w-8 mb-1" />
                                                        <span className="text-[10px]">Sin imagen</span>
                                                    </div>
                                                )}
                                            </div>

                                            {/* Footer Price & Add Action */}
                                            <div className="mt-2 pt-3 border-t border-white/10 flex items-center justify-between gap-2">
                                                <div>
                                                    <span className="text-[10px] text-zinc-400 block uppercase font-medium">Precio Unit.</span>
                                                    <span className="text-base font-extrabold text-white tracking-tight">
                                                        {formatPrice(price)}
                                                    </span>
                                                </div>

                                                <button
                                                    disabled={outOfStock}
                                                    onClick={(e) => {
                                                        e.preventDefault();
                                                        e.stopPropagation();
                                                        if (tipoCliente === '') {
                                                            addToast({
                                                                title: 'Seleccione Tipo de Cliente',
                                                                description: 'Debe seleccionar el tipo de cliente antes de agregar ítems',
                                                                color: 'warning',
                                                                timeout: 2000,
                                                            });
                                                            return;
                                                        }
                                                        addItemOrden(producto);
                                                    }}
                                                    className={clsx(
                                                        'px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all duration-200 shadow-md active:scale-95 flex items-center gap-1 cursor-pointer',
                                                        outOfStock
                                                            ? 'bg-zinc-800 text-zinc-500 cursor-not-allowed shadow-none'
                                                            : 'bg-lime-500 hover:bg-lime-400 text-zinc-950 font-extrabold shadow-lime-500/20 hover:shadow-lime-500/30'
                                                    )}
                                                >
                                                    + Añadir
                                                </button>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>

                            {/* Pagination Controls */}
                            <div className="mt-8 flex justify-center">
                                <Paginacion pagination={pagination} />
                            </div>
                        </div>

                        {/* Order Summary Pinned Sidebar Panel */}
                        <div className="lg:col-span-5 xl:col-span-4 sticky top-24">
                            <div className="rounded-3xl bg-zinc-900/80 border border-white/10 backdrop-blur-xl p-6 shadow-2xl relative overflow-hidden">
                                <div className="absolute top-0 right-0 w-32 h-32 bg-lime-500/10 rounded-full blur-2xl pointer-events-none"></div>

                                {/* Order Header */}
                                <div className="flex items-center justify-between pb-4 mb-4 border-b border-white/10">
                                    <div className="flex items-center gap-2">
                                        <ShoppingCartIcon className="h-5 w-5 text-lime-400" />
                                        <h3 className="text-lg font-bold text-white">Resumen de Venta</h3>
                                    </div>
                                    <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-lime-500/10 text-lime-400 border border-lime-500/20">
                                        {orden.length} {orden.length === 1 ? 'producto' : 'productos'}
                                    </span>
                                </div>

                                {/* Order Items List */}
                                <div className="max-h-72 overflow-y-auto pr-1 space-y-2 mb-6 custom-scrollbar">
                                    {orden.length === 0 ? (
                                        <div className="py-12 text-center text-zinc-500">
                                            <ShoppingCartIcon className="h-10 w-10 mx-auto mb-2 opacity-40 text-zinc-400" />
                                            <p className="text-sm font-medium">El carrito de venta está vacío</p>
                                            <p className="text-xs mt-1 text-zinc-600">Haga clic en los productos para agregarlos</p>
                                        </div>
                                    ) : (
                                        <ul className="divide-y divide-white/5">
                                            {orden.map((product: ProductoOrder, i: number) => (
                                                <ListaOrdenes
                                                    key={product.id}
                                                    product={product}
                                                    i={i}
                                                    setOrden={setOrden}
                                                    orden={orden}
                                                    tipoCliente={tipoCliente as 'natural' | 'turista' | 'personal'}
                                                />
                                            ))}
                                        </ul>
                                    )}
                                </div>

                                {/* Price Financial Breakdown */}
                                <div className="space-y-3 pt-4 border-t border-white/10 text-sm">
                                    <div className="flex items-center justify-between text-zinc-400">
                                        <span>Subtotal Base</span>
                                        <span className="font-semibold text-zinc-200">S/ {montoBase.toFixed(2)}</span>
                                    </div>
                                    <div className="flex items-center justify-between text-zinc-400">
                                        <span>I.G.V. (18%)</span>
                                        <span className="font-semibold text-zinc-200">S/ {igv.toFixed(2)}</span>
                                    </div>
                                    <div className="flex items-center justify-between pt-3 border-t border-white/10 text-lg font-black text-white">
                                        <span>Total a Cobrar</span>
                                        <span className="text-xl text-lime-400 tracking-tight">S/ {total.toFixed(2)}</span>
                                    </div>
                                </div>

                                {/* Main Action Checkout Button */}
                                <div className="mt-6">
                                    <button
                                        type="button"
                                        disabled={orden.length === 0}
                                        onClick={pagarOrden}
                                        className={clsx(
                                            'w-full py-4 px-6 rounded-2xl font-extrabold text-base transition-all duration-300 flex items-center justify-center gap-2 shadow-xl',
                                            orden.length === 0
                                                ? 'bg-zinc-800 text-zinc-500 cursor-not-allowed border border-white/5 shadow-none'
                                                : 'bg-gradient-to-r from-lime-500 to-teal-400 text-zinc-950 hover:from-lime-400 hover:to-teal-300 shadow-lime-500/25 hover:shadow-lime-500/40 hover:scale-[1.02] active:scale-[0.98] cursor-pointer'
                                        )}
                                    >
                                        <SparklesIcon className="h-5 w-5" />
                                        <span>Cobrar Total (S/ {total.toFixed(2)})</span>
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </main>
        </>
    );
};

export default Store;