'use client';

import { Disclosure, DisclosureButton, DisclosurePanel } from '@headlessui/react'
import { ChevronRightIcon } from '@heroicons/react/20/solid'
import {
    BugAntIcon,
    BuildingOfficeIcon,
    BuildingStorefrontIcon,
    CalendarIcon,
    ChartPieIcon,
    Cog6ToothIcon,
    CpuChipIcon,
    CubeIcon,
    CurrencyDollarIcon,
    DocumentCurrencyDollarIcon,
    // HomeIcon,
    RectangleStackIcon,
    UserGroupIcon,
} from '@heroicons/react/24/outline'
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const navigation = [
    { name: 'Reservas', href: "/dashboard/reservas", icon: CalendarIcon, current: false },
    { name: 'Recepción', href: "/dashboard/recepcion", icon: BuildingOfficeIcon, current: false },
    // { name: 'Comprobante de pago', href: "/dashboard/comprobantes", icon: HomeIcon, current: false },
    {
        name: 'Punto de venta',
        icon: BuildingStorefrontIcon,
        current: false,
        href: "/dashboard/punto_de_venta",
        children: [
            { name: 'Vender', href: '/dashboard/market/venta' },
            { name: 'Lista de venta', href: '/dashboard/market' },
            // { name: 'Venta a crédito', href: '#' },
            { name: 'Lugares de venta', href: '/dashboard/market/lugar' },
            { name: 'Productos', href: '/dashboard/market/products' },
            { name: 'Reporte por producto', href: '#' },
            { name: 'Categorías productos', href: '/dashboard/market/categorias' },
            // { name: 'Proveedor producto', href: '#' },
        ],
    },
    {
        name: 'Inventario',
        icon: CubeIcon,
        current: false,
        children: [
            { name: 'Kardex', href: '/dashboard/inventario/kardex' },
            { name: 'Reabastecer', href: '/dashboard/inventario/reabastecer' },
            { name: 'Compras a crédito', href: '/dashboard/inventario/compras' },
            { name: 'Proveedores', href: '/dashboard/inventario/proveedor' },
            { name: 'Compra por fecha', href: '/dashboard/inventario/reporte' },
            { name: 'Reporte proveedor', href: '#' },
        ],
    },
    {
        name: 'Caja',
        icon: CurrencyDollarIcon,
        current: false,
        children: [
            { name: 'Caja actual', href: '/dashboard/caja' },
            { name: 'Reporte diario', href: '/dashboard/caja/diario' },
            { name: 'Reporte mensual', href: '/dashboard/caja/mensual' },
        ]
    },
    {
        name: 'Otros Ingresos',
        icon: DocumentCurrencyDollarIcon,
        current: false,
        children: [
            { name: 'Lista ingresos', href: '/dashboard/ingresos' },
            { name: 'Nuevo ingreso', href: '/dashboard/ingresos/new' },
            { name: 'Reporte', href: '/dashboard/ingresos/reportes' },
        ],
    },
    {
        name: 'Egresos',
        icon: BugAntIcon,
        current: false,
        children: [
            { name: 'Lista egresos', href: '/dashboard/egresos' },
            { name: 'Nuevo egreso', href: '/dashboard/egresos/new' },
            { name: 'Reporte', href: '/dashboard/egresos/reportes' },
        ],
    },
    {
        name: 'Facturación electrónica',
        icon: CpuChipIcon,
        current: false,
        children: [
            { name: 'Documentos electrónicos', href: '#' },
            { name: 'Nota de débito', href: '#' },
            { name: 'Nota de crédito', href: '#' },
            { name: 'Comunicaciones de baja', href: '#' },
        ],
    },
    {
        name: 'Configuraciones',
        icon: Cog6ToothIcon,
        current: false,
        children: [
            { name: 'Habitaciones', href: '/dashboard/habitacion' },
            { name: 'Categorias', href: '/dashboard/habitacion/categorias' },
            { name: 'Tarifas', href: '/dashboard/habitacion/tarifas' },
            { name: 'Nivel habitacion', href: '/dashboard/habitacion/nivel-habitacion' },
            { name: 'Tipo venta', href: '/dashboard/habitacion/tipo-venta' },
            { name: 'Bancos', href: '/dashboard/habitacion/bancos' },
            { name: 'Registrar empresa', href: '/dashboard/empresa' },
        ],
    },
    { name: 'Clientes', href: '/dashboard/clientes', icon: UserGroupIcon, current: false },
    { name: 'Reportes', href: '#', icon: RectangleStackIcon, current: false },
    { name: 'Impresoras', href: '/dashboard/impresoras', icon: RectangleStackIcon, current: false },
    {
        name: 'Administración',
        icon: ChartPieIcon,
        current: false,
        children: [
            { name: 'Usuarios', href: '/dashboard/administracion/usuarios' },
        ],
    },
];

function classNames(...classes: string[]) {
    return classes.filter(Boolean).join(' ')
}

const SidebarAuxiliar = () => {
    const pathname = usePathname();
    return (
        <div className="relative flex grow flex-col gap-y-5 overflow-y-auto bg-zinc-800 px-6 before:pointer-events-none before:absolute before:inset-0">
            <nav className="relative flex flex-1 flex-col">
                <ul role="list" className="flex flex-1 flex-col gap-y-7">
                    <li>
                        <ul role="list" className="-mx-2 space-y-1">
                            {navigation.map((item) => (
                                <li key={item.name}>
                                    {!item.children ? (
                                        <Link
                                            href={item.href}
                                            className={classNames(
                                                pathname === item.href ? 'bg-white/5 text-white' : 'hover:bg-white/5 hover:text-white',
                                                'group flex gap-x-3 rounded-md p-2 text-sm/6 font-semibold text-gray-400',
                                            )}
                                        >
                                            <item.icon aria-hidden="true" className="size-6 shrink-0 text-current" />
                                            {item.name}
                                        </Link>
                                    ) : (
                                        <Disclosure as="div">
                                            <DisclosureButton
                                                className={classNames(
                                                    pathname === item.href ? 'bg-white/5 text-white' : 'hover:bg-white/5 hover:text-white',
                                                    'group flex w-full items-center gap-x-3 rounded-md p-2 text-left text-sm/6 font-semibold text-gray-400',
                                                )}
                                            >
                                                <item.icon aria-hidden="true" className="size-6 shrink-0 text-current" />
                                                {item.name}
                                                <ChevronRightIcon
                                                    aria-hidden="true"
                                                    className="ml-auto size-5 shrink-0 text-gray-400 group-data-open:rotate-90"
                                                />
                                            </DisclosureButton>
                                            <DisclosurePanel as="ul" className="mt-1 px-2">
                                                {item.children.map((subItem) => (
                                                    <li key={subItem.name}>
                                                        {/* 44px */}
                                                        <Link
                                                            href={subItem.href}
                                                            className={classNames(
                                                                pathname === subItem.href ? 'bg-white/5 text-white' : 'hover:bg-white/5 hover:text-white',
                                                                'block rounded-md py-2 pr-2 pl-9 text-sm/6 text-gray-400',
                                                            )}
                                                        >
                                                            {subItem.name}
                                                        </Link>
                                                    </li>
                                                ))}
                                            </DisclosurePanel>
                                        </Disclosure>
                                    )}
                                </li>
                            ))}
                        </ul>
                    </li>
                </ul>
            </nav>
        </div>
    )
}

export default SidebarAuxiliar