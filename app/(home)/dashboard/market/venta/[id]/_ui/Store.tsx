'use client';

import {
    Description,
    Dialog,
    DialogPanel,
    Disclosure,
    DisclosureButton,
    DisclosurePanel,
    Label,
    Menu,
    MenuButton,
    Radio,
    RadioGroup,
    Transition,
    TransitionChild,
} from '@headlessui/react';
import { Bars3Icon, ChevronDownIcon, UserCircleIcon, XMarkIcon } from '@heroicons/react/24/outline';
import { useEffect, useRef, useState, Fragment } from 'react';
import ListaOrdenes from './ListaOrdenes';
import { Producto } from '@/interfaces';

const filters = [
    {
        id: 'color',
        name: 'Color',
        options: [
            { value: 'white', label: 'White', checked: false },
            { value: 'beige', label: 'Beige', checked: false },
            { value: 'blue', label: 'Blue', checked: true },
            { value: 'brown', label: 'Brown', checked: false },
            { value: 'green', label: 'Green', checked: false },
            { value: 'purple', label: 'Purple', checked: false },
        ],
    },
    {
        id: 'category',
        name: 'Category',
        options: [
            { value: 'new-arrivals', label: 'New Arrivals', checked: false },
            { value: 'sale', label: 'Sale', checked: false },
            { value: 'travel', label: 'Travel', checked: true },
            { value: 'organization', label: 'Organization', checked: false },
            { value: 'accessories', label: 'Accessories', checked: false },
        ],
    },
    {
        id: 'size',
        name: 'Size',
        options: [
            { value: '2l', label: '2L', checked: false },
            { value: '6l', label: '6L', checked: false },
            { value: '12l', label: '12L', checked: false },
            { value: '18l', label: '18L', checked: false },
            { value: '20l', label: '20L', checked: false },
            { value: '40l', label: '40L', checked: true },
        ],
    },
];

function classNames(...classes: string[]) {
    return classes.filter(Boolean).join(' ')
}

export interface ProductoOrder {
    id: string,
    nombre: string,
    precioVenta: number,
    cantidad: number,
    imagen: string
}

const Store = ({ productos }: { productos: Producto[] }) => {
    const [orden, setOrden] = useState<ProductoOrder[]>([]);
    // const radioRef = useRef<HTMLDivElement>(null);

    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [total, setTotal] = useState<number>(0);
    const [loading, setLoading] = useState<boolean>(false);
    const [showmodalpay, setShowmodalpay] = useState<boolean>(false);

    // const navigation = useNavigate();
    useEffect(() => {
        // if (orden.length === 0) return;
        const total = orden.reduce((a: number, b: ProductoOrder) => {
            return a + (Number(b.precioVenta) * Number(b.cantidad))
        }, 0)
        const totalNumber = Number(total.toFixed(2));
        setTotal(totalNumber);
    }, [orden])

    const addItemOrden = (item: Producto) => {
        if (orden.length > 0) {
            // verificar si ya se agrego el producto
            const existe = orden.find(product => item.id === product.id);
            // console.log(existe);
            if (!existe) {
                const { precioCompra, activo, createdAt, categoriaId, createdByUserId, lugarVentaId, modifiedByUserId, proveedorId, stock, lugarVenta, ...rest } = item;
                const producto = rest as ProductoOrder;
                producto.cantidad = 1;
                const nuevaOrden = [...orden, producto];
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
            } else {
                const index = orden.findIndex((product) => item.id === product.id);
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
            const { precioCompra, activo, createdAt, categoriaId, createdByUserId, lugarVentaId, modifiedByUserId, proveedorId, stock, lugarVenta, ...rest } = item;
            const producto = rest as ProductoOrder;
            producto.cantidad = 1;
            const nuevaOrden = [...orden, producto];
            setOrden(nuevaOrden);
        }

    }

    const pagarOrden = () => {
        if (orden.length === 0) return;
        setShowmodalpay(true);
    }

    // TODO: make loading while verify user is admin

    return (
        <>
            {/* <ModalPayOrder total={total} openmodal={showmodalpay} setOpenmodal={setShowmodalpay} orden={orden} setLoading={setLoading} setOrden={setOrden} /> */}
            <div className="bg-transparent">
                <div>
                    <header className="relative ">
                        <nav aria-label="Top" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                            {/* <h1>Vender</h1> */}
                            <div className="border-b border-gray-200">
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
                                            <span className="sr-only">Your Company</span>
                                            <img
                                                className="h-8 w-auto"
                                                src="/img/logo.svg"
                                                alt=""
                                            />
                                        </div>
                                    </div>
                                    {/* Flyout menus */}
                                    <div className="ml-auto flex items-center">

                                        <div className="ml-4 flow-root lg:ml-6 mt-2">
                                            <Menu as="div" className="relative inline-block text-left z-50">
                                                <div>
                                                    <MenuButton className="group inline-flex justify-center text-sm font-medium text-gray-100 hover:text-gray-200">
                                                        <UserCircleIcon
                                                            className="h-6 w-6 shrink-0 text-gray-50 group-hover:text-green-400"
                                                            aria-hidden="true"
                                                        />
                                                        {/* <span className="ml-2 text-sm font-medium text-gray-50 group-hover:text-green-400">{user.nombre}</span> */}
                                                        <span className="sr-only">user name and profile</span>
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
                                    <div className="">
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
                                                                    <div className="flex flex-col relative w-full h-full">
                                                                        <div className='relative backdrop-blur-lg z-10 rounded-md text-center -top-7'>
                                                                            <Label as="span" className="inline-block text-sm font-medium text-gray-900 rounded-md">
                                                                                {producto.nombre}
                                                                            </Label>
                                                                        </div>
                                                                        <div className='flex relative z-10 rounded-md -bottom-7 mt-7 items-center'>
                                                                            <button
                                                                                className="mt-8 flex-1 items-center text-sm text-gray-100 bg-green-500 rounded-md mr-3 hover:bg-green-600 py-1"
                                                                                onClick={(e) => {
                                                                                    e.preventDefault();
                                                                                    e.stopPropagation();
                                                                                    addItemOrden(producto);
                                                                                }}
                                                                            >
                                                                                añadir
                                                                            </button>
                                                                            <Description as="span" className="block text-center text-lg font-bold text-black z-10 mt-8 backdrop-blur-lg">
                                                                                .S/ {producto.precioVenta}
                                                                            </Description>
                                                                        </div>
                                                                        <img
                                                                            src={producto.imagen!}
                                                                            alt={producto.id}
                                                                            className='absolute w-full h-full object-contain object-center translate-x-1 group-hover:-translate-x-1 duration-300 opacity-70 group-hover:opacity-100'
                                                                        />
                                                                    </div>
                                                                </div>
                                                                {/* <CheckCircleIcon
                                                                        className="h-6 w-6 text-blue-500 absolute top-0 right-0 z-10 cursor-pointer hover:text-blue-600"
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
                                    </div>
                                    {/* Order summary */}
                                    <div className='relative'>
                                        <form className="mt-10 lg:mt-0">
                                            <h2 className="text-lg font-medium text-gray-900">Orden: </h2>
                                            <div className="mt-4 bg-white/80 border border-gray-200 rounded-lg shadow-sm">
                                                <h3 className="sr-only">Items in your cart</h3>
                                                <ul className="divide-y divide-gray-200">
                                                    {orden.map((product: ProductoOrder, i: number) => (
                                                        <Fragment key={product.id}>
                                                            <ListaOrdenes product={product} i={i} setOrden={setOrden} orden={orden} />
                                                        </Fragment>
                                                    ))}
                                                </ul>
                                                <dl className="border-t border-gray-200 py-6 px-4 space-y-6 sm:px-6">
                                                    <div className="flex items-center justify-between">
                                                        <dt className="text-sm">Subtotal</dt>
                                                        <dd className="text-sm font-medium text-gray-900">.S/ {total}</dd>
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
                                                        className="w-full bg-red-500 border border-transparent rounded-md shadow-sm py-3 px-4 text-base font-medium text-white hover:bg-red-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-50 focus:ring-red-400 mt-4"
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