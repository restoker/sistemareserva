'use client';

import {
    MagnifyingGlassIcon,
    ShoppingCartIcon,
    UserIcon,
    BuildingOfficeIcon,
    CheckCircleIcon,
    TagIcon,
    ExclamationTriangleIcon,
    ArrowLeftIcon,
    TrashIcon,
    PlusIcon,
} from '@heroicons/react/24/outline';
import { useEffect, useState, useRef, useMemo } from 'react';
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
import Link from 'next/link';

export interface ProductoOrder {
    id: string;
    nombre: string;
    precioVenta: number;
    precioPersonal: number;
    precioTurista: number;
    cantidad: number;
    imagen: string;
    stock: number;
}

const tipoClientes = [
    {
        id: 'turista',
        title: 'Huésped Hotel',
        icon: BuildingOfficeIcon,
        subtitle: 'Cargo a habitación o cobro en barra',
    },
    {
        id: 'personal',
        title: 'Personal Hotel',
        icon: UserIcon,
        subtitle: 'Tarifa interna para colaboradores',
    },
];

interface StoreProps {
    productos: Producto[];
    totalPages: number;
    pagination: number;
    currentPage?: number;
    habitacionesOcuapdas: Habitacion[];
    lugarId: string;
    lugarNombre?: string;
    tiposComprobantes: TipoComprobante[];
    tiposDePago: TipoPago[];
    tiposDocumentos: TipoDocumento[];
}

const Store = ({
    productos,
    totalPages,
    pagination,
    currentPage = 1,
    habitacionesOcuapdas,
    lugarId,
    lugarNombre = 'Terminal de Venta',
    tiposComprobantes,
    tiposDePago,
    tiposDocumentos,
}: StoreProps) => {
    const tipoClienteRef = useRef<HTMLDivElement>(null);
    const [open, setOpen] = useState(false);
    const [orden, setOrden] = useState<ProductoOrder[]>([]);
    const [tipoCliente, setTipoCliente] = useState<string>('');
    const [igv, setIgv] = useState(0);
    const [montoBase, setMontoBase] = useState(0);
    const [habitacionId, setHabitacionId] = useState<string>('');
    const [total, setTotal] = useState<number>(0);
    const [showmodalpay, setShowmodalpay] = useState<boolean>(false);
    const [filtroCatalogo, setFiltroCatalogo] = useState<'todos' | 'disponibles' | 'en-comanda'>('todos');

    const { handleOrden, handleLugarId, handleTipoCliente } = ventaStore();

    // Keyboard shortcut Cmd+K / Ctrl+K for quick product search
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
                e.preventDefault();
                if (tipoCliente === '') {
                    addToast({
                        title: 'Seleccione tarifa de cliente',
                        description: 'Elija Huésped Hotel o Personal antes de buscar productos',
                        color: 'warning',
                        timeout: 2200,
                    });
                    tipoClienteRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                    return;
                }
                setOpen(true);
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [tipoCliente]);

    useEffect(() => {
        if (orden.length === 0 || tipoCliente === '') {
            setMontoBase(0);
            setIgv(0);
            setTotal(0);
            return;
        }
        const totalCalculado = orden.reduce((a: number, b: ProductoOrder) => {
            if (tipoCliente === 'turista') return a + Number(b.precioTurista) * Number(b.cantidad);
            if (tipoCliente === 'personal') return a + Number(b.precioPersonal) * Number(b.cantidad);
            return a + Number(b.precioVenta) * Number(b.cantidad);
        }, 0);
        const totalNumber = Number(totalCalculado.toFixed(2));
        const montoBaseNumber = Number((totalNumber / 1.18).toFixed(2));
        const newIgv = Number((totalNumber - montoBaseNumber).toFixed(2));
        setMontoBase(montoBaseNumber);
        setIgv(newIgv);
        setTotal(totalNumber);
    }, [orden, tipoCliente]);

    const addItemOrden = (item: Producto) => {
        const existe = orden.find((product) => item.id === product.id);
        const {
            precioCompra: _precioCompra,
            activo: _activo,
            createdAt: _createdAt,
            categoriaId: _categoriaId,
            createdByUserId: _createdByUserId,
            lugarVentaId: _lugarVentaId,
            modifiedByUserId: _modifiedByUserId,
            proveedorId: _proveedorId,
            lugarVenta: _lugarVenta,
            ...rest
        } = item;

        if (!existe) {
            const producto: ProductoOrder = {
                ...(rest as Omit<ProductoOrder, 'cantidad'>),
                cantidad: 1,
            };
            setOrden([...orden, producto]);
            addToast({
                title: 'Producto agregado',
                description: `${item.nombre} añadido a la comanda`,
                color: 'success',
                variant: 'flat',
                timeout: 1200,
                shouldShowTimeoutProgress: true,
            });
        } else {
            const index = orden.findIndex((product) => item.id === product.id);
            if (existe.cantidad >= item.stock) {
                addToast({
                    title: 'Stock insuficiente',
                    description: `No hay más unidades disponibles para ${item.nombre}`,
                    timeout: 2000,
                    color: 'danger',
                });
                return;
            }
            const nuevaOrden = [...orden];
            nuevaOrden[index].cantidad += 1;
            setOrden(nuevaOrden);
            addToast({
                title: 'Cantidad actualizada',
                description: `${item.nombre}: ${nuevaOrden[index].cantidad} un.`,
                color: 'success',
                variant: 'flat',
                timeout: 1000,
                shouldShowTimeoutProgress: true,
            });
        }
    };

    const pagarOrden = () => {
        if (orden.length === 0) return;
        if (tipoCliente === '') {
            addToast({
                title: 'Tarifa requerida',
                description: 'Seleccione una tarifa de cliente antes de cobrar',
                color: 'warning',
            });
            return;
        }
        const orderState = orden.map((item) => ({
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
        if (id !== 'turista') {
            setHabitacionId('');
        }
    };

    const handleOpenSearchProduct = () => {
        if (tipoCliente.length === 0) {
            addToast({
                title: 'Seleccione tarifa de cliente',
                description: 'Elija Huésped Hotel o Personal antes de buscar productos',
                color: 'warning',
                timeout: 2200,
            });
            tipoClienteRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
            return;
        }
        setOpen(true);
    };

    const totalItemsOrden = orden.reduce((sum, item) => sum + item.cantidad, 0);

    const ordenMap = useMemo(() => {
        const map = new Map<string, number>();
        orden.forEach((item) => map.set(item.id, item.cantidad));
        return map;
    }, [orden]);

    const disponiblesCount = useMemo(
        () => productos.filter((p) => p.stock > 0).length,
        [productos]
    );
    const enComandaPageCount = useMemo(
        () => productos.filter((p) => ordenMap.has(p.id)).length,
        [productos, ordenMap]
    );

    const productosFiltrados = useMemo(() => {
        if (filtroCatalogo === 'disponibles') {
            return productos.filter((p) => p.stock > 0);
        }
        if (filtroCatalogo === 'en-comanda') {
            return productos.filter((p) => ordenMap.has(p.id));
        }
        return productos;
    }, [productos, filtroCatalogo, ordenMap]);

    const habitacionSeleccionada = useMemo(
        () => habitacionesOcuapdas.find((h) => h.id === habitacionId),
        [habitacionesOcuapdas, habitacionId]
    );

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

            <div data-ui="pos-terminal" className="w-full min-h-screen text-zinc-100 pb-16">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-4 flex flex-col gap-6">
                    {/* Top Page Title & Context Row */}
                    <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-zinc-800">
                        <div className="flex items-start sm:items-center gap-3">
                            <Link
                                href="/dashboard/market/venta"
                                aria-label="Volver a Puntos de Venta"
                                className="w-9 h-9 rounded-lg bg-zinc-900 border border-zinc-800 hover:border-zinc-700 text-zinc-300 hover:text-zinc-100 flex items-center justify-center transition-colors shrink-0"
                            >
                                <ArrowLeftIcon className="w-4 h-4" />
                            </Link>
                            <div>
                                <div className="flex flex-wrap items-center gap-2">
                                    <h1 className="text-xl sm:text-2xl font-bold text-zinc-100 tracking-tight">
                                        {lugarNombre}
                                    </h1>
                                    <span className="text-xs font-medium tabular-nums text-zinc-400 bg-zinc-900 px-2 py-0.5 rounded border border-zinc-800">
                                        POS-{lugarId.slice(0, 4).toUpperCase()}
                                    </span>
                                    <span className="inline-flex items-center gap-1.5 text-xs font-medium px-2 py-0.5 rounded bg-[#1b2828] text-[#5fc39c]">
                                        <span className="w-1.5 h-1.5 rounded-full bg-[#5fc39c]" />
                                        Terminal activa
                                    </span>
                                </div>
                                <p className="text-xs text-zinc-400 mt-1">
                                    Hotel Sol del Oriente ·{' '}
                                    <span className="tabular-nums font-medium text-zinc-300">
                                        {totalPages}
                                    </span>{' '}
                                    {totalPages === 1 ? 'producto registrado' : 'productos registrados'} en este punto
                                    {' · '}
                                    <span className="tabular-nums font-medium text-zinc-300">
                                        {habitacionesOcuapdas.length}
                                    </span>{' '}
                                    {habitacionesOcuapdas.length === 1
                                        ? 'habitación ocupada'
                                        : 'habitaciones ocupadas'}
                                </p>
                            </div>
                        </div>

                        {/* Primary Toolbar Actions */}
                        <div className="flex items-center gap-2.5 self-start sm:self-auto">
                            <button
                                type="button"
                                onClick={handleOpenSearchProduct}
                                className="h-9 px-3.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 hover:border-zinc-700 text-zinc-200 text-xs font-medium transition-colors flex items-center gap-2.5 cursor-pointer"
                            >
                                <MagnifyingGlassIcon className="h-4 w-4 text-zinc-400" />
                                <span>Buscar producto</span>
                                <kbd className="px-1.5 py-0.5 text-[11px] font-mono text-zinc-400 bg-zinc-950 rounded border border-zinc-800">
                                    ⌘K
                                </kbd>
                            </button>
                        </div>
                    </header>

                    {/* Tariff & Guest Room Control Strip */}
                    <section
                        ref={tipoClienteRef}
                        aria-label="Selección de tarifa y habitación"
                        className="rounded-lg bg-zinc-900 border border-zinc-800 p-4"
                    >
                        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                            {/* Step Label & Explanation */}
                            <div className="flex items-start gap-3 lg:max-w-xs xl:max-w-sm">
                                <div className="w-8 h-8 rounded-md bg-zinc-950 border border-zinc-800 flex items-center justify-center shrink-0 text-zinc-300 mt-0.5">
                                    {tipoCliente === '' ? (
                                        <ExclamationTriangleIcon className="h-4 w-4 text-[#d9a441]" />
                                    ) : (
                                        <CheckCircleIcon className="h-4 w-4 text-[#5fc39c]" />
                                    )}
                                </div>
                                <div>
                                    <div className="flex items-center gap-2">
                                        <h2 className="text-sm font-semibold text-zinc-100">
                                            Tarifa de operación
                                        </h2>
                                        {tipoCliente === '' ? (
                                            <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-[#2a2416] text-[#d9a441]">
                                                Paso 1 requerido
                                            </span>
                                        ) : (
                                            <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-[#1b2828] text-[#5fc39c]">
                                                Activa
                                            </span>
                                        )}
                                    </div>
                                    <p className="text-xs text-zinc-400 mt-0.5 leading-relaxed">
                                        {tipoCliente === ''
                                            ? 'Elija el perfil del comprador para aplicar el tarifario correspondiente.'
                                            : tipoCliente === 'turista'
                                              ? 'Tarifa de huésped aplicada. Puede asignar la cuenta a una habitación ocupada.'
                                              : 'Tarifa preferencial de colaborador aplicada para pago en caja.'}
                                    </p>
                                </div>
                            </div>

                            {/* Tariff Selection Buttons + Room Selector */}
                            <div className="flex-1 flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-3">
                                <div
                                    role="radiogroup"
                                    aria-label="Tipo de cliente"
                                    className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 flex-1 max-w-xl"
                                >
                                    {tipoClientes.map((cliente) => {
                                        const IconComp = cliente.icon;
                                        const isSelected = tipoCliente === cliente.id;
                                        return (
                                            <button
                                                key={cliente.id}
                                                type="button"
                                                role="radio"
                                                aria-checked={isSelected}
                                                onClick={() => handleChangeTipoCliente(cliente.id)}
                                                className={clsx(
                                                    'relative flex items-center gap-3 p-3 rounded-lg text-left transition-colors border cursor-pointer',
                                                    isSelected
                                                        ? 'bg-zinc-950 border-lime-400 text-zinc-100'
                                                        : 'bg-zinc-950/60 hover:bg-zinc-950 border-zinc-800 hover:border-zinc-700 text-zinc-300'
                                                )}
                                            >
                                                <div
                                                    className={clsx(
                                                        'w-8 h-8 rounded-md flex items-center justify-center shrink-0 border transition-colors',
                                                        isSelected
                                                            ? 'bg-zinc-900 border-lime-400/40 text-lime-400'
                                                            : 'bg-zinc-900 border-zinc-800 text-zinc-400'
                                                    )}
                                                >
                                                    <IconComp className="h-4 w-4" />
                                                </div>
                                                <div className="min-w-0 flex-1">
                                                    <div className="flex items-center justify-between gap-2">
                                                        <span
                                                            className={clsx(
                                                                'text-xs font-semibold truncate',
                                                                isSelected ? 'text-zinc-100' : 'text-zinc-200'
                                                            )}
                                                        >
                                                            {cliente.title}
                                                        </span>
                                                        {isSelected && (
                                                            <span className="w-1.5 h-1.5 rounded-full bg-lime-400 shrink-0" />
                                                        )}
                                                    </div>
                                                    <span className="text-[11px] text-zinc-400 block truncate mt-0.5">
                                                        {cliente.subtitle}
                                                    </span>
                                                </div>
                                            </button>
                                        );
                                    })}
                                </div>

                                {/* Occupied Room Selector when Huésped is active */}
                                {tipoCliente === 'turista' && (
                                    <div className="w-full sm:w-64 shrink-0">
                                        <Select
                                            className="w-full"
                                            label="Cargar a habitación (opcional)"
                                            placeholder="Pago directo en barra"
                                            variant="bordered"
                                            size="sm"
                                            selectedKeys={habitacionId ? [habitacionId] : []}
                                            classNames={{
                                                label: '!text-zinc-400 font-medium text-[11px]',
                                                trigger:
                                                    'border-zinc-800 bg-zinc-950 hover:border-zinc-700 text-zinc-100 min-h-12 rounded-lg',
                                                value: 'text-zinc-100 font-medium text-xs',
                                                popoverContent:
                                                    'bg-zinc-900 border border-zinc-800 text-zinc-100',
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
                                                        'data-[selected=true]:bg-zinc-800',
                                                        'data-[selected=true]:text-lime-400',
                                                    ],
                                                },
                                            }}
                                            onChange={(value) => {
                                                setHabitacionId(value.target.value);
                                            }}
                                        >
                                            {habitacionesOcuapdas.map((habitacion) => (
                                                <SelectItem
                                                    key={habitacion.id}
                                                    textValue={`Hab. ${habitacion.numero} - ${habitacion.nombre ?? ''}`}
                                                >
                                                    <div className="flex items-center justify-between text-xs w-full gap-2">
                                                        <span className="font-medium text-inherit truncate tabular-nums">
                                                            Hab. {habitacion.numero}{' '}
                                                            {habitacion.nombre ? `· ${habitacion.nombre}` : ''}
                                                        </span>
                                                        <span className="text-[11px] text-[#5fc39c] font-medium px-1.5 py-0.5 bg-[#1b2828] rounded shrink-0">
                                                            Ocupado
                                                        </span>
                                                    </div>
                                                </SelectItem>
                                            ))}
                                        </Select>
                                    </div>
                                )}
                            </div>
                        </div>
                    </section>

                    {/* Main POS Workspace: Catalog (8 cols) + Order Ledger (4 cols) */}
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                        {/* Left Column: Product Catalog */}
                        <div className="lg:col-span-7 xl:col-span-8 flex flex-col gap-4">
                            {/* Inline Prompt Banner if Tariff is Unselected */}
                            {tipoCliente === '' && (
                                <div className="rounded-lg bg-[#2a2416] border border-[#d9a441]/30 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                    <div className="flex items-center gap-2.5 text-xs text-[#d9a441]">
                                        <ExclamationTriangleIcon className="h-4 w-4 shrink-0" />
                                        <span>
                                            Seleccione una tarifa para habilitar la adición de productos a la comanda.
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-2 shrink-0">
                                        <button
                                            type="button"
                                            onClick={() => handleChangeTipoCliente('turista')}
                                            className="px-2.5 py-1 rounded bg-zinc-950 hover:bg-zinc-900 text-zinc-100 border border-zinc-800 text-xs font-medium transition-colors cursor-pointer"
                                        >
                                            Activar Huésped
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => handleChangeTipoCliente('personal')}
                                            className="px-2.5 py-1 rounded bg-zinc-950 hover:bg-zinc-900 text-zinc-100 border border-zinc-800 text-xs font-medium transition-colors cursor-pointer"
                                        >
                                            Activar Personal
                                        </button>
                                    </div>
                                </div>
                            )}

                            {/* Underline Filter Tabs & Catalog Count Bar (data-terminal move) */}
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-zinc-800">
                                <div className="flex items-center gap-6 overflow-x-auto">
                                    <button
                                        type="button"
                                        onClick={() => setFiltroCatalogo('todos')}
                                        className={clsx(
                                            'pb-2.5 text-xs font-medium border-b-2 transition-colors whitespace-nowrap cursor-pointer tabular-nums',
                                            filtroCatalogo === 'todos'
                                                ? 'border-lime-400 text-zinc-100'
                                                : 'border-transparent text-zinc-400 hover:text-zinc-200'
                                        )}
                                    >
                                        Todos ({productos.length})
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setFiltroCatalogo('disponibles')}
                                        className={clsx(
                                            'pb-2.5 text-xs font-medium border-b-2 transition-colors whitespace-nowrap cursor-pointer tabular-nums',
                                            filtroCatalogo === 'disponibles'
                                                ? 'border-lime-400 text-zinc-100'
                                                : 'border-transparent text-zinc-400 hover:text-zinc-200'
                                        )}
                                    >
                                        Con stock ({disponiblesCount})
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setFiltroCatalogo('en-comanda')}
                                        className={clsx(
                                            'pb-2.5 text-xs font-medium border-b-2 transition-colors whitespace-nowrap cursor-pointer tabular-nums',
                                            filtroCatalogo === 'en-comanda'
                                                ? 'border-lime-400 text-zinc-100'
                                                : 'border-transparent text-zinc-400 hover:text-zinc-200'
                                        )}
                                    >
                                        En comanda ({enComandaPageCount})
                                    </button>
                                </div>

                                <div className="pb-2 text-xs text-zinc-400 tabular-nums hidden sm:block">
                                    Mostrando {productosFiltrados.length} de {totalPages} productos
                                </div>
                            </div>

                            {/* Products Grid */}
                            {productosFiltrados.length === 0 ? (
                                <div className="rounded-lg border border-dashed border-zinc-800 bg-zinc-900/40 p-12 text-center">
                                    <p className="text-sm font-medium text-zinc-300">
                                        No hay productos en esta vista
                                    </p>
                                    <p className="text-xs text-zinc-400 mt-1">
                                        {filtroCatalogo === 'en-comanda'
                                            ? 'Aún no ha agregado productos de esta página a la comanda actual.'
                                            : 'No se encontraron productos disponibles en este filtro.'}
                                    </p>
                                    {filtroCatalogo !== 'todos' && (
                                        <button
                                            type="button"
                                            onClick={() => setFiltroCatalogo('todos')}
                                            className="mt-3 px-3 py-1.5 rounded-md bg-zinc-800 hover:bg-zinc-700 text-xs font-medium text-zinc-200 transition-colors cursor-pointer"
                                        >
                                            Ver todos los productos
                                        </button>
                                    )}
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3.5">
                                    {productosFiltrados.map((producto) => {
                                        const outOfStock = producto.stock <= 0;
                                        const lowStock = producto.stock > 0 && producto.stock <= 5;
                                        const cantidadEnOrden = ordenMap.get(producto.id) ?? 0;

                                        const activePrice =
                                            tipoCliente === 'turista'
                                                ? producto.precioTurista
                                                : tipoCliente === 'personal'
                                                  ? producto.precioPersonal
                                                  : producto.precioTurista;

                                        return (
                                            <article
                                                key={producto.id}
                                                className={clsx(
                                                    'group relative flex flex-col justify-between rounded-lg p-3.5 transition-colors border',
                                                    outOfStock
                                                        ? 'bg-zinc-900/40 border-zinc-800/60 opacity-60'
                                                        : cantidadEnOrden > 0
                                                          ? 'bg-zinc-900 border-lime-400/60'
                                                          : 'bg-zinc-900 hover:bg-zinc-900/90 border-zinc-800 hover:border-zinc-700'
                                                )}
                                            >
                                                {/* Product Top Header: Title & Stock Status */}
                                                <div className="flex items-start justify-between gap-2 mb-2.5">
                                                    <h3 className="text-sm font-semibold text-zinc-100 leading-snug line-clamp-2">
                                                        {producto.nombre}
                                                    </h3>
                                                    <span
                                                        className={clsx(
                                                            'shrink-0 text-[11px] font-medium px-2 py-0.5 rounded tabular-nums',
                                                            outOfStock
                                                                ? 'bg-[#2c1a20] text-[#e5566f]'
                                                                : lowStock
                                                                  ? 'bg-[#2a2416] text-[#d9a441]'
                                                                  : 'bg-[#1b2828] text-[#5fc39c]'
                                                        )}
                                                    >
                                                        {outOfStock ? 'Agotado' : `${producto.stock} un.`}
                                                    </span>
                                                </div>

                                                {/* Product Image Frame */}
                                                <div className="relative w-full h-32 my-1 rounded-md bg-zinc-950 border border-zinc-800/80 overflow-hidden flex items-center justify-center p-2">
                                                    {producto.imagen ? (
                                                        <Image
                                                            height={120}
                                                            width={120}
                                                            src={producto.imagen}
                                                            alt={producto.nombre}
                                                            className="w-full h-full object-contain object-center"
                                                        />
                                                    ) : (
                                                        <div className="flex flex-col items-center justify-center text-zinc-600">
                                                            <TagIcon className="h-6 w-6 mb-1" />
                                                            <span className="text-[11px]">Sin imagen</span>
                                                        </div>
                                                    )}

                                                    {cantidadEnOrden > 0 && (
                                                        <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded bg-zinc-900/95 border border-lime-400/50 text-[11px] font-semibold text-lime-400 tabular-nums">
                                                            En orden: {cantidadEnOrden}
                                                        </span>
                                                    )}
                                                </div>

                                                {/* Footer Price & Add Action */}
                                                <div className="mt-2.5 pt-2.5 border-t border-zinc-800/80 flex items-end justify-between gap-2">
                                                    <div className="min-w-0">
                                                        {tipoCliente === '' ? (
                                                            <>
                                                                <span className="text-[11px] text-zinc-400 block">
                                                                    Tarifa Huésped / Personal
                                                                </span>
                                                                <div className="flex items-baseline gap-1.5 tabular-nums mt-0.5">
                                                                    <span className="text-sm font-bold text-zinc-100">
                                                                        {formatPrice(producto.precioTurista)}
                                                                    </span>
                                                                    <span className="text-xs text-zinc-400">
                                                                        / {formatPrice(producto.precioPersonal)}
                                                                    </span>
                                                                </div>
                                                            </>
                                                        ) : (
                                                            <>
                                                                <span className="text-[11px] text-zinc-400 block">
                                                                    {tipoCliente === 'turista'
                                                                        ? 'Precio huésped'
                                                                        : 'Precio personal'}
                                                                </span>
                                                                <span className="text-base font-bold text-zinc-100 tracking-tight tabular-nums block mt-0.5">
                                                                    {formatPrice(activePrice)}
                                                                </span>
                                                            </>
                                                        )}
                                                    </div>

                                                    <button
                                                        type="button"
                                                        disabled={outOfStock}
                                                        onClick={(e) => {
                                                            e.preventDefault();
                                                            e.stopPropagation();
                                                            if (tipoCliente === '') {
                                                                addToast({
                                                                    title: 'Seleccione tarifa de cliente',
                                                                    description:
                                                                        'Elija Huésped Hotel o Personal arriba antes de agregar productos',
                                                                    color: 'warning',
                                                                    timeout: 2000,
                                                                });
                                                                tipoClienteRef.current?.scrollIntoView({
                                                                    behavior: 'smooth',
                                                                    block: 'center',
                                                                });
                                                                return;
                                                            }
                                                            addItemOrden(producto);
                                                        }}
                                                        className={clsx(
                                                            'h-8 px-3 rounded-md text-xs font-semibold transition-colors flex items-center gap-1 shrink-0 cursor-pointer',
                                                            outOfStock
                                                                ? 'bg-zinc-800 text-zinc-500 cursor-not-allowed'
                                                                : tipoCliente === ''
                                                                  ? 'bg-zinc-800 hover:bg-zinc-700 text-zinc-200'
                                                                  : 'bg-lime-400 hover:bg-lime-300 text-zinc-950'
                                                        )}
                                                    >
                                                        <PlusIcon className="w-3.5 h-3.5" />
                                                        <span>{cantidadEnOrden > 0 ? 'Sumar' : 'Agregar'}</span>
                                                    </button>
                                                </div>
                                            </article>
                                        );
                                    })}
                                </div>
                            )}

                            {/* Pagination Controls */}
                            <Paginacion pagination={pagination} currentPage={currentPage} />
                        </div>

                        {/* Right Column: Pinned Order Summary Ledger */}
                        <aside className="lg:col-span-5 xl:col-span-4 sticky top-6">
                            <div className="rounded-lg bg-zinc-900 border border-zinc-800 p-5">
                                {/* Order Header */}
                                <div className="flex items-center justify-between pb-3.5 border-b border-zinc-800">
                                    <div className="flex items-center gap-2">
                                        <ShoppingCartIcon className="h-4 w-4 text-zinc-400" />
                                        <h2 className="text-base font-semibold text-zinc-100">
                                            Comanda actual
                                        </h2>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <span className="text-xs font-medium px-2 py-0.5 rounded bg-zinc-950 text-zinc-300 border border-zinc-800 tabular-nums">
                                            {totalItemsOrden} {totalItemsOrden === 1 ? 'un.' : 'un.'}
                                        </span>
                                        {orden.length > 0 && (
                                            <button
                                                type="button"
                                                onClick={() => setOrden([])}
                                                aria-label="Vaciar comanda"
                                                className="text-xs text-zinc-400 hover:text-[#e5566f] transition-colors flex items-center gap-1 cursor-pointer"
                                            >
                                                <TrashIcon className="w-3.5 h-3.5" />
                                                <span>Vaciar</span>
                                            </button>
                                        )}
                                    </div>
                                </div>

                                {/* Billing Context Summary Row */}
                                <div className="py-2.5 px-3 my-3 rounded-md bg-zinc-950 border border-zinc-800 flex items-center justify-between text-xs">
                                    <span className="text-zinc-400">Modalidad:</span>
                                    <span className="font-medium text-zinc-200 truncate ml-2">
                                        {tipoCliente === ''
                                            ? 'Sin tarifa seleccionada'
                                            : tipoCliente === 'turista'
                                              ? habitacionSeleccionada
                                                  ? `Huésped · Hab. ${habitacionSeleccionada.numero}`
                                                  : 'Huésped · Pago directo'
                                              : 'Personal del hotel'}
                                    </span>
                                </div>

                                {/* Order Items List */}
                                {orden.length === 0 ? (
                                    <div className="py-10 px-4 my-2 rounded-lg border border-dashed border-zinc-800 text-center">
                                        <p className="text-xs font-medium text-zinc-300">
                                            Comanda sin productos registrados
                                        </p>
                                        <p className="text-xs mt-1 text-zinc-400">
                                            Seleccione una tarifa y agregue ítems desde el catálogo para calcular el importe.
                                        </p>
                                    </div>
                                ) : (
                                    <div className="my-2">
                                        <div className="flex items-center justify-between px-2 pb-1.5 text-[11px] text-zinc-400 border-b border-zinc-800">
                                            <span>Producto</span>
                                            <div className="flex items-center gap-6">
                                                <span>Cant.</span>
                                                <span className="w-16 text-right pr-6">Importe</span>
                                            </div>
                                        </div>
                                        <ul className="max-h-72 overflow-y-auto divide-y divide-zinc-800/80 pr-0.5">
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
                                    </div>
                                )}

                                {/* Financial Breakdown */}
                                <div className="space-y-2 pt-4 mt-2 border-t border-zinc-800 text-xs">
                                    <div className="flex items-center justify-between text-zinc-400">
                                        <span>Op. Gravada (Subtotal)</span>
                                        <span className="font-medium text-zinc-200 tabular-nums">
                                            S/ {montoBase.toFixed(2)}
                                        </span>
                                    </div>
                                    <div className="flex items-center justify-between text-zinc-400">
                                        <span>I.G.V. (18%)</span>
                                        <span className="font-medium text-zinc-200 tabular-nums">
                                            S/ {igv.toFixed(2)}
                                        </span>
                                    </div>
                                    <div className="flex items-center justify-between pt-3 border-t border-zinc-800 text-sm font-semibold text-zinc-100">
                                        <span>Total a cobrar</span>
                                        <span className="text-xl font-bold text-zinc-100 tracking-tight tabular-nums">
                                            S/ {total.toFixed(2)}
                                        </span>
                                    </div>
                                </div>

                                {/* Primary Action Checkout Button */}
                                <div className="mt-5">
                                    <button
                                        type="button"
                                        disabled={orden.length === 0}
                                        onClick={pagarOrden}
                                        className={clsx(
                                            'w-full h-10 px-5 rounded-md font-semibold text-xs transition-colors flex items-center justify-center gap-2 tabular-nums',
                                            orden.length === 0
                                                ? 'bg-zinc-800 text-zinc-500 cursor-not-allowed'
                                                : 'bg-lime-400 hover:bg-lime-300 text-zinc-950 cursor-pointer'
                                        )}
                                    >
                                        <span>
                                            {habitacionSeleccionada
                                                ? `Cargar a Hab. ${habitacionSeleccionada.numero} (S/ ${total.toFixed(2)})`
                                                : `Liquidar comanda (S/ ${total.toFixed(2)})`}
                                        </span>
                                    </button>
                                </div>
                            </div>
                        </aside>
                    </div>
                </div>
            </div>
        </>
    );
};

export default Store;
