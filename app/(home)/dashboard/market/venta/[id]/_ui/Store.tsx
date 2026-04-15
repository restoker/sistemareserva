'use client';

import {
    Description,
    Menu,
    MenuButton,
    Radio,
    RadioGroup,
    Label
} from '@headlessui/react';
import { MagnifyingGlassIcon } from '@heroicons/react/24/outline';
import { useEffect, useState, Fragment, useRef } from 'react';
import ListaOrdenes from './ListaOrdenes';
import { Habitacion, Producto, TipoComprobante, TipoDocumento, TipoPago } from '@/interfaces';
import { addToast, Select, SelectItem, Toast } from '@heroui/react';
import formatPrice from '@/lib/format-price';
import clsx from 'clsx';
import Paginacion from './Paginacion';
import ModalPayOrder from './ModalPayOrder';
import { ventaStore } from '@/store/ventaStore';
import ModalSearchProduct from './ModalSearchProduct';
import Image from 'next/image';

function classNames(...classes: string[]) {
    return classes.filter(Boolean).join(' ')
}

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
    // { id: 'natural', title: 'Natural' },
    { id: 'turista', title: 'Huesped Hotel' },
    { id: 'personal', title: 'Personal hotel' },
]

interface StoreProps {
    productos: Producto[];
    totalPages: number;
    pagination: number;
    habitacionesOcuapdas: Habitacion[];
    lugarId: string;
    tiposComprobantes: TipoComprobante[];
    tiposDePago: TipoPago[],
    tiposDocumentos: TipoDocumento[],
}

const Store = ({ productos, pagination, habitacionesOcuapdas, lugarId, tiposComprobantes, tiposDePago, tiposDocumentos }: StoreProps) => {
    const tipoClienteRef = useRef<HTMLLegendElement>(null);
    const [open, setOpen] = useState(false)
    const [orden, setOrden] = useState<ProductoOrder[]>([]);
    const [tipoCliente, setTipoCliente] = useState<string>('');
    const [igv, setIgv] = useState(0);
    const [montoBase, setMontoBase] = useState(0);
    const [habitacionId, setHabitacionId] = useState<string>('');
    // const [openmodal, setOpenmodal] = useState<boolean>(false)
    // const radioRef = useRef<HTMLDivElement>(null);
    const [total, setTotal] = useState<number>(0);
    const [loading, setLoading] = useState<boolean>(false);
    const [showmodalpay, setShowmodalpay] = useState<boolean>(false);

    const { handleOrden, handleLugarId, handleTipoCliente } = ventaStore()

    // const navigation = useNavigate();
    useEffect(() => {
        if (tipoCliente === '') return;
        // if (orden.length === 0) return;
        const total = orden.reduce((a: number, b: ProductoOrder) => {
            // if (tipoCliente === 'natural') return a + (Number(b.precioVenta) * Number(b.cantidad));
            if (tipoCliente === 'turista') return a + (Number(b.precioTurista) * Number(b.cantidad));
            if (tipoCliente === 'personal') return a + (Number(b.precioPersonal) * Number(b.cantidad));
            return a + (Number(b.precioVenta) * Number(b.cantidad))
        }, 0)
        const totalNumber = Number(total.toFixed(2));
        const montoBaseNumber = Number((totalNumber / 1.18).toFixed(2));
        const newIgv = Number((totalNumber - montoBaseNumber).toFixed(2));
        setMontoBase(montoBaseNumber);
        setIgv(newIgv);
        setTotal(totalNumber);
    }, [orden, tipoCliente])

    const addItemOrden = (item: Producto) => {
        if (orden.length > 0) {
            // verificar si ya se agrego el producto
            const existe = orden.find(product => item.id === product.id);
            // console.log(existe);
            const { precioCompra, activo, createdAt, categoriaId, createdByUserId, lugarVentaId, modifiedByUserId, proveedorId, lugarVenta, ...rest } = item;
            if (!existe) {
                const newRes = { ...rest, cantidad: 0 };
                const producto = newRes as ProductoOrder;
                producto.cantidad = 1;
                const nuevaOrden = [...orden, producto];
                setOrden(nuevaOrden);
                addToast({
                    title: 'Producto Agregado',
                    description: 'El producto se ha agregado al carrito',
                    color: 'success',
                    variant: 'flat',
                    timeout: 1000,
                    shouldShowTimeoutProgress: true,
                })
                // toast.success('Producto agregado 😸', {
                //     position: "top-right",
                //     autoClose: 500,
                //     hideProgressBar: false,
                //     closeOnClick: true,
                //     pauseOnHover: true,
                //     draggable: true,
                //     progress: undefined,
                //     theme: "dark",
                // });
            } else {
                const index = orden.findIndex((product) => item.id === product.id);
                if (existe.cantidad >= item.stock) {
                    addToast({
                        title: 'Error',
                        description: 'No hay stock disponible',
                        timeout: 2000,
                        color: 'danger',
                    })
                    return;
                }
                // existe.cantidad += 1;
                const nuevaOrden = [...orden];
                if (nuevaOrden[index].cantidad + 1 === 9) {

                    // return toast.warning('Alcanzó el máximo número de platos por mesa', {
                    //     position: "top-right",
                    //     autoClose: 3000,
                    //     hideProgressBar: false,
                    //     closeOnClick: true,
                    //     pauseOnHover: true,
                    //     draggable: true,
                    //     progress: undefined,
                    //     theme: "dark",
                    // });
                }
                nuevaOrden[index].cantidad += 1;
                addToast({
                    title: 'Producto Agregado',
                    description: 'El producto se ha agregado al carrito',
                    color: 'success',
                    variant: 'flat',
                    timeout: 1000,
                    shouldShowTimeoutProgress: true,
                })
                setOrden(nuevaOrden);
                // toast.success('Producto agregado 😸', {
                //     position: "top-right",
                //     autoClose: 500,
                //     hideProgressBar: false,
                //     closeOnClick: true,
                //     pauseOnHover: true,
                //     draggable: true,
                //     progress: undefined,
                //     theme: "dark",
                // });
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
                description: 'El producto se ha agregado al carrito',
                color: 'success',
                variant: 'flat',
                timeout: 1000,
                shouldShowTimeoutProgress: true,
            })
        }
    }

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
    }
    // console.log(tipoCliente);
    const handleChangeTipoCliente = (e: React.ChangeEvent<HTMLInputElement>) => {
        setTipoCliente(e.target.value);
    }
    // TODO: make loading while verify user is admin
    const handleOpenSearchProduct = () => {
        setOpen(true);
    }

    return (
        <>
            <ModalPayOrder
                tiposComprobantes={tiposComprobantes}
                total={total}
                openmodal={showmodalpay}
                setOpenmodal={setShowmodalpay}
                orden={orden}
                // setLoading={setLoading}
                setOrden={setOrden}
                habitacionId={habitacionId}
                tiposDePago={tiposDePago}
                tiposDocumentos={tiposDocumentos}
            />
            {/* {tipoCliente.length === 0
                ?
                null
                : */}
            <ModalSearchProduct
                productos={productos}
                open={open}
                setOpen={setOpen}
                addItemOrden={addItemOrden}
                tipoCliente={tipoCliente}
            />
            {/* } */}
            <div className="bg-transparent">
                <div>
                    <header className="relative ">
                        <nav aria-label="Top" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                            {/* <h1>Vender</h1> */}
                            <div className="">
                                <div className="flex h-16 items-center">
                                    {/* <button
                                        type="button"
                                        className="rounded-md bg-white p-2 text-gray-400 lg:hidden"
                                        onClick={() => setMobileMenuOpen(true)}
                                    >
                                        <span className="sr-only">Open menu</span>
                                        <Bars3Icon className="h-6 w-6" aria-hidden="true" />
                                    </button> */}
                                    {/* Logo */}
                                    <div className="ml-4 flex lg:ml-0">
                                        <div>
                                            <span className="sr-only">Tu empresa</span>
                                            <Image
                                                height={0}
                                                width={0}
                                                sizes='100vw'
                                                className="h-8 w-auto"
                                                src="/img/logo.svg"
                                                alt={"Logo"}
                                            />
                                        </div>
                                    </div>
                                    {/* Flyout menus */}
                                    <div className="ml-auto flex items-center">

                                        <div className="ml-4 flow-root lg:ml-6 mt-2">
                                            <Menu
                                                as="div"
                                                className="relative inline-block text-left z-10"
                                                onClick={() => {
                                                    if (tipoCliente.length === 0) {
                                                        addToast({
                                                            title: 'Seleccione el tipo de cliente',
                                                            color: 'warning',
                                                            timeout: 2000,
                                                        });
                                                        return;
                                                    }
                                                    handleOpenSearchProduct()
                                                }}
                                            >
                                                <div>
                                                    <MenuButton className="group inline-flex justify-center text-sm font-medium text-gray-100 hover:text-gray-200">
                                                        <MagnifyingGlassIcon
                                                            className="h-6 w-6 shrink-0 text-gray-50 group-hover:text-green-400"
                                                            aria-hidden="true"
                                                        />
                                                        <span className="ml-2 text-sm font-medium text-gray-50 group-hover:text-green-400">Buscar Producto...</span>
                                                    </MenuButton>
                                                </div>
                                            </Menu>
                                        </div>
                                        {/* user profile section end*/}
                                    </div>
                                </div>
                            </div>
                        </nav>
                    </header>
                </div>
                <div className='mx-4'>
                    {/* Mobile filter dialog */}
                    <main className="w-full">
                        {/* <div className="relative z-20 flex items-baseline justify-between pt-2 pb-6 border-b border-gray-200"> */}
                        <h1 className="text-3xl font-extrabold tracking-tight text-gray-100 mx-auto">Punto de venta: </h1>

                        <fieldset>
                            <legend ref={tipoClienteRef} className="text-xl font-semibold text-gray-900 dark:text-white text-center" tabIndex={-1}>Tipo de cliente</legend>
                            <p className="mt-1  text-gray-600 dark:text-gray-300 text-center">Antes de comensar la venta debe seleccionar el tipo de cliente</p>

                            <div className="mt-6 space-y-6 sm:flex sm:items-center sm:space-y-0 sm:space-x-10 sm:justify-center">
                                {tipoClientes.map((cliente) => (
                                    <div key={cliente.id} className="flex items-center">
                                        <input
                                            value={cliente.id}
                                            // defaultChecked={cliente.id === 'email'}
                                            id={cliente.id}
                                            checked={cliente.id === tipoCliente}
                                            name="tipoCliente"
                                            type="radio"
                                            className="relative size-4 appearance-none rounded-full border border-gray-300 bg-white before:absolute before:inset-1 before:rounded-full before:bg-white not-checked:before:hidden checked:border-lime-600 checked:bg-lime-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime-600 disabled:border-gray-300 disabled:bg-gray-100 disabled:before:bg-gray-400 dark:border-white/80 dark:bg-white/5 dark:checked:border-lime-500 dark:checked:bg-lime-500 dark:focus-visible:outline-lime-500 dark:disabled:border-white/5 dark:disabled:bg-white/10 dark:disabled:before:bg-white/20 forced-colors:appearance-auto forced-colors:before:hidden"
                                            onChange={handleChangeTipoCliente}
                                        />
                                        <label
                                            htmlFor={cliente.id}
                                            className="ml-3 block text-sm/6 font-medium text-gray-900 dark:text-white"
                                        >
                                            {cliente.title}
                                        </label>
                                    </div>
                                ))}
                            </div>
                        </fieldset>
                        <div className='text-center mt-10'>
                            {tipoCliente === 'turista' &&
                                <Select
                                    className="max-w-xs"
                                    label="Habitación"
                                    placeholder="Seleccione la habitación del huesped"
                                    variant='bordered'
                                    classNames={{
                                        label: '!text-gray-400'
                                    }}
                                    onChange={(value) => {
                                        setHabitacionId(value.target.value)
                                    }}
                                >
                                    {habitacionesOcuapdas.map((habitacion) => (
                                        <SelectItem key={habitacion.id}>{habitacion.nombre}</SelectItem>
                                    ))}
                                </Select>
                            }
                        </div>
                        {/* <div className="flex items-center"> */}
                        {/* <Menu as="div" className="relative inline-block text-left">
                                    <div>
                                        <MenuButton className="group inline-flex justify-center text-sm font-medium text-gray-100 hover:text-gray-200">
                                            Ordenar Por
                                            <ChevronDownIcon
                                                className="shrink-0 -mr-1 ml-1 h-5 w-5 text-gray-200 group-hover:text-gray-100"
                                                aria-hidden="true"
                                            />
                                        </MenuButton>
                                    </div>
                                    <Transition
                                        as={Fragment}
                                        enter="transition ease-out duration-100"
                                        enterFrom="transform opacity-0 scale-95"
                                        enterTo="transform opacity-100 scale-100"
                                        leave="transition ease-in duration-75"
                                        leaveFrom="transform opacity-100 scale-100"
                                        leaveTo="transform opacity-0 scale-95"
                                    >
                                        <MenuItems className="origin-top-right absolute right-0 mt-2 w-40 rounded-md shadow-2xl bg-white ring-1 ring-black ring-opacity-5 focus:outline-none">
                                            <div className="py-1">
                                                {sortOptions.map((option) => (
                                                    <MenuItem key={option.name}>
                                                        {({ focus }) => (
                                                            <a
                                                                href={option.href}
                                                                className={classNames(
                                                                    option.current ? 'font-medium text-gray-900' : 'text-gray-500',
                                                                    focus ? 'bg-gray-100' : '',
                                                                    'block px-4 py-2 text-sm'
                                                                )}
                                                            >
                                                                {option.name}
                                                            </a>
                                                        )}
                                                    </MenuItem>
                                                ))}
                                            </div>
                                        </MenuItems>
                                    </Transition>
                                </Menu> */}
                        {/* <button type="button" className="p-2 -m-2 ml-5 sm:ml-7 text-gray-400 hover:text-gray-500">
                                <span className="sr-only">View grid</span>
                                <SwatchIcon className="w-5 h-5" aria-hidden="true" />
                            </button> */}
                        {/* <button
                                    type="button"
                                    className="p-2 -m-2 ml-4 sm:ml-6 text-gray-400 hover:text-gray-500"
                                    onClick={() => setMobileFiltersOpen(true)}
                                >
                                    <span className="sr-only">Filters</span>
                                    <SwatchIcon className="w-5 h-5" aria-hidden="true" />
                                </button> */}
                        {/* </div> */}
                        {/* </div> */}
                        <div className="max-w-7xl mx-auto pt-8 pb-24 px-4 sm:px-5 lg:px-8">
                            <div className="max-w-2xl mx-auto lg:max-w-none">
                                <h1 className="sr-only">Checkout</h1>
                                <div className="lg:grid lg:grid-cols-2 lg:gap-x-12 xl:gap-x-16">
                                    <div className="relative z-0">
                                        <RadioGroup
                                        // value={selectedDeliveryMethod}
                                        // onChange={setSelectedDeliveryMethod}
                                        >
                                            <div className="mt-4 grid grid-cols-1 gap-y-6 sm:grid-cols-3 sm:gap-x-2">
                                                {productos.map((producto) => (
                                                    <Radio
                                                        // ref={radioRef}
                                                        key={producto.id}
                                                        value={producto.id}
                                                        className={({ checked, focus }) =>
                                                            classNames(
                                                                checked ? 'border-transparent' : 'border-gray-300',
                                                                focus ? 'ring-2 ring-lime-400' : '',
                                                                'relative bg-white border rounded-lg shadow-sm py-8 px-1 flex focus:outline-none group cursor-pointer'
                                                            )
                                                        }
                                                    >
                                                        {({ checked, focus }) => (
                                                            <>
                                                                <div
                                                                    className="flex-1 relative bg-gray-50"
                                                                // onDoubleClick={(e) => {
                                                                //     e.preventDefault();
                                                                //     e.stopPropagation();
                                                                //     addItemOrden(producto);
                                                                // }}
                                                                // onClick={(e) => {
                                                                //     e.preventDefault();
                                                                //     e.stopPropagation();
                                                                //     checked ? addItemOrden(producto) : ;
                                                                // }}
                                                                >
                                                                    <div className="flex flex-col relative w-full h-full justify-between">
                                                                        <div className='relative backdrop-blur-lg z-10 rounded-md text-center -top-7'>
                                                                            <Label as="span" className="inline-block text-sm font-medium text-gray-900 rounded-md text-ellipsis line-clamp-2">
                                                                                {producto.nombre}
                                                                            </Label>
                                                                        </div>
                                                                        <div className='flex relative z-10 rounded-md -bottom-7 mt-7 items-center'>
                                                                            <button
                                                                                disabled={producto.stock <= 0 ? true : false}
                                                                                className={clsx(
                                                                                    producto.stock <= 0 ? 'bg-gray-400 hover:cursor-not-allowed' : 'bg-green-500 hover:bg-green-600',
                                                                                    'mt-8 flex-1 items-center text-sm text-gray-100 rounded-md mr-3  py-1',
                                                                                    producto.stock <= 0 && 'opacity-50 cursor-not-allowed'
                                                                                )}
                                                                                onClick={(e) => {
                                                                                    if (tipoCliente === '') {
                                                                                        addToast({
                                                                                            title: 'Seleccione el tipo de cliente',
                                                                                            color: 'warning',
                                                                                            timeout: 2000,
                                                                                        });
                                                                                        return;
                                                                                    };
                                                                                    e.preventDefault();
                                                                                    e.stopPropagation();
                                                                                    addItemOrden(producto);
                                                                                }}
                                                                            >
                                                                                añadir
                                                                            </button>
                                                                            <Description as="span" className="block text-center text-lg font-bold text-black z-10 mt-8 backdrop-blur-lg">
                                                                                {tipoCliente === 'natural' ? formatPrice(producto.precioVenta) : tipoCliente === 'turista' ? formatPrice(producto.precioTurista) : formatPrice(producto.precioPersonal)}
                                                                            </Description>
                                                                        </div>
                                                                        <Image
                                                                            height={0}
                                                                            width={0}
                                                                            sizes='100vw'
                                                                            src={producto.imagen!}
                                                                            alt={producto.id}
                                                                            className='absolute w-full h-full object-contain object-center translate-x-1 group-hover:-translate-x-1 duration-300 opacity-70 group-hover:opacity-100'
                                                                        />
                                                                    </div>
                                                                </div>
                                                                {/* <CheckCircleIcon
                                                                    className="h-6 w-6 text-lime-500 absolute top-0 right-0 z-10 cursor-pointer hover:text-lime-600"
                                                                    aria-hidden="true"
                                                                    onClick={(e) => {
                                                                        e.preventDefault();
                                                                        e.stopPropagation();
                                                                        addItemOrden(producto);
                                                                    }}
                                                                /> */}
                                                                <div
                                                                    className={classNames(
                                                                        focus ? 'border' : 'border-2',
                                                                        checked ? 'border-green-500' : 'border-transparent',
                                                                        'absolute -inset-px rounded-lg pointer-events-none'
                                                                    )}
                                                                    aria-hidden="true"
                                                                />
                                                            </>
                                                        )}
                                                    </Radio>
                                                ))}
                                            </div>
                                        </RadioGroup>

                                        <Paginacion pagination={pagination} />

                                    </div>
                                    {/* Order summary */}
                                    <div className='relative'>
                                        <form className="mt-10 lg:mt-0">
                                            <h2 className="text-lg font-medium dark:text-zinc-100 text-zinc-950">Orden: </h2>
                                            <div className="mt-4 bg-white/80 border border-gray-200 rounded-lg shadow-sm">
                                                <h3 className="sr-only">Items in your cart</h3>
                                                <ul className="divide-y divide-gray-200">
                                                    {orden.map((product: ProductoOrder, i: number) => (
                                                        <Fragment key={product.id}>
                                                            <ListaOrdenes product={product} i={i} setOrden={setOrden} orden={orden} tipoCliente={tipoCliente as 'natural' | 'turista' | 'personal'} />
                                                        </Fragment>
                                                    ))}
                                                </ul>
                                                <dl className="border-t border-gray-200 py-6 px-4 space-y-6 sm:px-6">
                                                    <div className="flex items-center justify-between">
                                                        <dt className="text-sm">Subtotal</dt>
                                                        <dd className="text-sm font-medium text-gray-900">.S/ {montoBase}</dd>
                                                    </div>
                                                    <div className="flex items-center justify-between">
                                                        <dt className="text-sm">I.G.V</dt>
                                                        <dd className="text-sm font-medium text-gray-900">.S/ {igv}</dd>
                                                    </div>
                                                    <div className="flex items-center justify-between border-t border-gray-200 pt-6">
                                                        <dt className="text-base font-medium">Total</dt>
                                                        <dd className="text-base font-medium text-gray-900">.S/ {total}</dd>
                                                    </div>
                                                </dl>
                                                <div className="border-t border-gray-200 py-6 px-4 sm:px-6">
                                                    {/* {(currentMesa?.estado === 'pendiente') && <button
                                                            type="button"
                                                            className="w-full bg-cyan-500 border border-transparent rounded-md shadow-sm py-3 px-4 text-base font-medium text-white hover:bg-cyan-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-50 focus:ring-cyan-500 mt-4"
                                                            onClick={e => {
                                                                e.preventDefault()
                                                                actualizarOrden();
                                                            }}
                                                        >
                                                            Actualizar Orden
                                                        </button>} */}
                                                    <button
                                                        type="button"
                                                        className={clsx(
                                                            "w-full border border-transparent rounded-md shadow-sm py-3 px-4 text-base font-bold text-white mt-4",
                                                            orden.length === 0 ? 'bg-gray-400 cursor-not-allowed' : 'bg-red-500 hover:bg-red-600 cursor-pointer'
                                                        )}
                                                        onClick={pagarOrden}
                                                    >
                                                        Cobrar total
                                                    </button>

                                                </div>
                                            </div>
                                        </form>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </main>
                    {/* <footer aria-labelledby="footer-heading" className="border-t border-gray-900/10">
                        <p>Footer</p>
                    </footer> */}
                </div>
            </div>
        </>
    )
}

export default Store