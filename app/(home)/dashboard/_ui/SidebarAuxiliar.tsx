'use client';

import React, { useState, useMemo, useRef, useEffect } from 'react';
import { Disclosure, DisclosureButton, DisclosurePanel } from '@headlessui/react';
import {
    ChevronRightIcon,
    MagnifyingGlassIcon,
    XMarkIcon,
} from '@heroicons/react/20/solid';
import {
    BuildingOfficeIcon,
    BuildingStorefrontIcon,
    CalendarIcon,
    ChartPieIcon,
    Cog6ToothIcon,
    CpuChipIcon,
    CubeIcon,
    CurrencyDollarIcon,
    DocumentCurrencyDollarIcon,
    PrinterIcon,
    UserGroupIcon,
    ArrowTrendingUpIcon,
    ArrowTrendingDownIcon,
    ShieldCheckIcon,
} from '@heroicons/react/24/outline';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { cn } from '@heroui/react';

export type UserRole = 'superadmin' | 'admin' | 'encargado' | 'recepcionista' | 'saler';

export interface NavSubItem {
    name: string;
    href: string;
    badge?: string;
    roles?: UserRole[];
}

export interface NavItem {
    name: string;
    href?: string;
    icon: React.ComponentType<{ className?: string; 'aria-hidden'?: boolean | 'true' | 'false' }>;
    badge?: string;
    children?: NavSubItem[];
    roles?: UserRole[];
}

export interface NavSection {
    id: string;
    title: string;
    items: NavItem[];
    roles?: UserRole[];
}

/**
 * Verifica si un usuario con un rol determinado tiene permiso para acceder a un recurso.
 * Si no se especifican roles, se asume acceso permitido.
 * El rol 'superadmin' tiene acceso irrestricto a todos los recursos.
 */
export function hasRoleAccess(allowedRoles?: UserRole[], currentRole?: string): boolean {
    if (!allowedRoles || allowedRoles.length === 0) return true;
    if (!currentRole) return false;
    const role = currentRole.trim().toLowerCase();
    if (role === 'superadmin') return true;
    return allowedRoles.some((r) => r.toLowerCase() === role);
}

export const navSections: NavSection[] = [
    {
        id: 'operaciones',
        title: 'Operaciones',
        roles: ['superadmin', 'admin', 'encargado', 'recepcionista', 'saler'],
        items: [
            {
                name: 'Reservas',
                href: '/dashboard/reservas',
                icon: CalendarIcon,
                roles: ['superadmin', 'admin', 'encargado', 'recepcionista'],
            },
            {
                name: 'Recepción',
                href: '/dashboard/recepcion',
                icon: BuildingOfficeIcon,
                roles: ['superadmin', 'admin', 'encargado', 'recepcionista'],
            },
            {
                name: 'Alquileres por cobrar',
                href: '/dashboard/porcobrar',
                icon: BuildingOfficeIcon,
                roles: ['superadmin', 'admin', 'encargado', 'recepcionista'],
            },
            {
                name: 'Clientes',
                icon: UserGroupIcon,
                roles: ['superadmin', 'admin', 'encargado', 'recepcionista', 'saler'],
                children: [
                    { name: 'Lista de clientes', href: '/dashboard/clientes' },
                    { name: 'Filtro', href: '/dashboard/clientes/filtro' },
                ],
            },
            {
                name: 'Comprobantes',
                href: '/dashboard/comprobantes',
                icon: DocumentCurrencyDollarIcon,
                roles: ['superadmin', 'admin', 'encargado'],
            },
        ],
    },
    {
        id: 'comercial',
        title: 'Ventas & Stock',
        roles: ['superadmin', 'admin', 'encargado', 'recepcionista', 'saler'],
        items: [
            {
                name: 'Punto de venta',
                icon: BuildingStorefrontIcon,
                roles: ['superadmin', 'admin', 'encargado', 'recepcionista', 'saler'],
                children: [
                    { name: 'Vender', href: '/dashboard/market/venta' },
                    { name: 'Lista de venta', href: '/dashboard/market' },
                    { name: 'Lugares de venta', href: '/dashboard/market/lugar', roles: ['superadmin', 'admin', 'encargado', 'saler'] },
                    { name: 'Productos', href: '/dashboard/market/products' },
                    { name: 'Reporte por producto', href: '/dashboard/market/reporte', roles: ['superadmin', 'admin', 'encargado', 'saler'] },
                    { name: 'Categorías productos', href: '/dashboard/market/categorias', roles: ['superadmin', 'admin', 'encargado', 'saler'] },
                ],
            },
            {
                name: 'Inventario',
                icon: CubeIcon,
                roles: ['superadmin', 'admin', 'encargado', 'saler'],
                children: [
                    { name: 'Kardex', href: '/dashboard/inventario/kardex' },
                    { name: 'Reabastecer', href: '/dashboard/inventario/reabastecer' },
                    { name: 'Compras a crédito', href: '/dashboard/inventario/compras' },
                    { name: 'Proveedores', href: '/dashboard/inventario/proveedor' },
                    { name: 'Compra por fecha', href: '/dashboard/inventario/reporte' },
                    { name: 'Reporte proveedor', href: '/dashboard/inventario/reporte-proveedor' },
                ],
            },
        ],
    },
    {
        id: 'finanzas',
        title: 'Finanzas & Caja',
        roles: ['superadmin', 'admin', 'encargado', 'recepcionista', 'saler'],
        items: [
            {
                name: 'Caja',
                icon: CurrencyDollarIcon,
                roles: ['superadmin', 'admin', 'encargado', 'recepcionista', 'saler'],
                children: [
                    { name: 'Caja actual', href: '/dashboard/caja' },
                    { name: 'Reporte diario', href: '/dashboard/caja/diario', roles: ['superadmin', 'admin', 'encargado'] },
                    { name: 'Reporte mensual', href: '/dashboard/caja/mensual', roles: ['superadmin', 'admin', 'encargado'] },
                ],
            },
            {
                name: 'Otros Ingresos',
                icon: ArrowTrendingUpIcon,
                roles: ['superadmin', 'admin', 'encargado'],
                children: [
                    { name: 'Lista ingresos', href: '/dashboard/ingresos' },
                    { name: 'Nuevo ingreso', href: '/dashboard/ingresos/new' },
                    { name: 'Reporte ingresos', href: '/dashboard/ingresos/reportes' },
                ],
            },
            {
                name: 'Egresos',
                icon: ArrowTrendingDownIcon,
                roles: ['superadmin', 'admin', 'encargado'],
                children: [
                    { name: 'Lista egresos', href: '/dashboard/egresos' },
                    { name: 'Nuevo egreso', href: '/dashboard/egresos/new' },
                    { name: 'Reporte egresos', href: '/dashboard/egresos/reportes' },
                ],
            },
            {
                name: 'Facturación Electrónica',
                icon: CpuChipIcon,
                roles: ['superadmin', 'admin', 'encargado'],
                children: [
                    { name: 'Documentos electrónicos', href: '/dashboard/facturacion' },
                    { name: 'Nota de débito', href: '/dashboard/facturacion/notadebito' },
                    { name: 'Nota de crédito', href: '/dashboard/facturacion/notacredito' },
                    { name: 'Guia de remisión', href: '/dashboard/facturacion/guiaremision' },
                    { name: 'Comunicaciones de baja', href: '/dashboard/facturacion/bajas' },
                ],
            },
        ],
    },
    {
        id: 'gestion',
        title: 'Configuración & Sistema',
        roles: ['superadmin', 'admin', 'encargado'],
        items: [
            {
                name: 'Configuraciones',
                icon: Cog6ToothIcon,
                roles: ['superadmin', 'admin', 'encargado'],
                children: [
                    { name: 'Habitaciones', href: '/dashboard/habitacion' },
                    { name: 'Categorías habitación', href: '/dashboard/habitacion/categorias' },
                    // { name: 'Tarifas', href: '/dashboard/habitacion/tarifas' },
                    { name: 'Nivel habitación', href: '/dashboard/habitacion/nivel-habitacion' },
                    // { name: 'Tipo venta', href: '/dashboard/habitacion/tipo-venta' },
                    // { name: 'Bancos', href: '/dashboard/habitacion/bancos' },
                    { name: 'Registrar empresa', href: '/dashboard/empresa', roles: ['superadmin', 'admin'] },
                ],
            },
            {
                name: 'Administración',
                icon: ShieldCheckIcon,
                roles: ['superadmin', 'admin'],
                children: [
                    { name: 'Usuarios', href: '/dashboard/administracion/usuarios' },
                ],
            },
            {
                name: 'Impresoras',
                href: '/dashboard/impresoras',
                icon: PrinterIcon,
                roles: ['superadmin', 'admin', 'encargado'],
            },
        ],
    },
];

const allNavHrefs: string[] = navSections.flatMap((section) =>
    section.items.flatMap((item) => {
        const hrefs: string[] = [];
        if (item.href && item.href !== '#') hrefs.push(item.href);
        if (item.children) {
            item.children.forEach((child) => {
                if (child.href && child.href !== '#') hrefs.push(child.href);
            });
        }
        return hrefs;
    })
);

function normalizePath(path?: string): string {
    if (!path || path === '#') return '';
    const clean = path.split('?')[0].split('#')[0];
    return clean.endsWith('/') && clean.length > 1 ? clean.slice(0, -1) : clean;
}

function isPathActive(pathname: string, href?: string, allHrefs: string[] = allNavHrefs): boolean {
    if (!href || href === '#') return false;

    const normPath = normalizePath(pathname);
    const normHref = normalizePath(href);

    if (!normPath || !normHref) return false;

    // 1. Exact match
    if (normPath === normHref) return true;

    // 2. Sub-route prefix match (only when this href is the longest/best match among all navigation hrefs)
    if (normPath.startsWith(normHref + '/')) {
        const hasBetterMatch = allHrefs.some((otherHref) => {
            const normOther = normalizePath(otherHref);
            if (!normOther || normOther === normHref) return false;
            if (normOther.length <= normHref.length) return false;
            return normPath === normOther || normPath.startsWith(normOther + '/');
        });

        return !hasBetterMatch;
    }

    return false;
}

function hasActiveChild(pathname: string, item: NavItem, allHrefs: string[] = allNavHrefs): boolean {
    if (!item.children) return false;
    return item.children.some((child) => isPathActive(pathname, child.href, allHrefs));
}

const SidebarAuxiliar = ({ theme = 'dark' }: { theme?: 'dark' | 'light' }) => {
    const isLight = theme === 'light';
    const pathname = usePathname();
    const [searchQuery, setSearchQuery] = useState('');
    const searchInputRef = useRef<HTMLInputElement>(null);
    const { data: session, status } = useSession();
    const user = session?.user;
    const userRole = user?.role as UserRole | undefined;

    // Atajo de teclado ⌘K / Ctrl+K para enfocar el buscador de módulos
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
                e.preventDefault();
                searchInputRef.current?.focus();
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, []);

    // 1. Filtrar las secciones y módulos según el rol del usuario autenticado
    const roleAuthorizedSections = useMemo(() => {
        if (status === 'loading') return [];
        if (!userRole) return [];

        return navSections
            .map((section) => {
                if (!hasRoleAccess(section.roles, userRole)) return null;

                const authorizedItems = section.items
                    .map((item) => {
                        if (!hasRoleAccess(item.roles, userRole)) return null;

                        if (item.children) {
                            const authorizedChildren = item.children.filter((child) =>
                                hasRoleAccess(child.roles, userRole)
                            );
                            if (authorizedChildren.length === 0) return null;

                            return {
                                ...item,
                                children: authorizedChildren,
                            };
                        }

                        return item;
                    })
                    .filter((item): item is NavItem => item !== null);

                if (authorizedItems.length === 0) return null;

                return {
                    ...section,
                    items: authorizedItems,
                };
            })
            .filter((section): section is NavSection => section !== null);
    }, [userRole, status]);

    // 2. Filtrar los módulos autorizados según el término de búsqueda
    const filteredSections = useMemo(() => {
        const query = searchQuery.trim().toLowerCase();
        if (!query) return roleAuthorizedSections;

        return roleAuthorizedSections
            .map((section) => {
                const searchItems = section.items
                    .map((item) => {
                        const itemMatches = item.name.toLowerCase().includes(query);
                        const matchingChildren = item.children?.filter((child) =>
                            child.name.toLowerCase().includes(query)
                        );

                        if (itemMatches) {
                            return item;
                        }

                        if (matchingChildren && matchingChildren.length > 0) {
                            return {
                                ...item,
                                children: matchingChildren,
                            };
                        }

                        return null;
                    })
                    .filter((item): item is NavItem => item !== null);

                return {
                    ...section,
                    items: searchItems,
                };
            })
            .filter((section) => section.items.length > 0);
    }, [searchQuery, roleAuthorizedSections]);

    return (
        <div className="flex h-full w-full flex-col min-h-0 overflow-hidden bg-transparent">
            {/* Quick Filter Search Bar */}
            <div
                className={cn(
                    'shrink-0 px-3 py-2.5 border-b',
                    isLight ? 'border-zinc-200' : 'border-zinc-800/60'
                )}
            >
                <div className="relative flex items-center">
                    <MagnifyingGlassIcon
                        className={cn(
                            'pointer-events-none absolute left-2.5 size-3.5',
                            isLight ? 'text-zinc-400' : 'text-zinc-400'
                        )}
                    />
                    <input
                        ref={searchInputRef}
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Buscar módulo..."
                        className={cn(
                            'w-full h-8 rounded-md border pl-8 pr-8 text-xs transition-colors focus:outline-none',
                            isLight
                                ? 'border-zinc-200 bg-zinc-50 text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-400 focus:bg-white'
                                : 'border-zinc-800 bg-zinc-900/90 text-zinc-200 placeholder:text-zinc-500 focus:border-zinc-700 focus:bg-zinc-900'
                        )}
                    />
                    {searchQuery ? (
                        <button
                            type="button"
                            onClick={() => setSearchQuery('')}
                            className={cn(
                                'absolute right-2 rounded p-0.5 transition-colors cursor-pointer',
                                isLight
                                    ? 'text-zinc-400 hover:text-zinc-700'
                                    : 'text-zinc-400 hover:text-zinc-200'
                            )}
                            aria-label="Limpiar búsqueda"
                        >
                            <XMarkIcon className="size-3.5" />
                        </button>
                    ) : (
                        <span
                            className={cn(
                                'pointer-events-none absolute right-2 flex items-center rounded border px-1.5 py-0.5 text-[10px] font-medium',
                                isLight
                                    ? 'border-zinc-200 bg-white text-zinc-500'
                                    : 'border-zinc-800 bg-zinc-950 text-zinc-500'
                            )}
                        >
                            ⌘K
                        </span>
                    )}
                </div>
            </div>

            {/* Navigation Menu List */}
            <nav
                className={cn(
                    'flex-1 min-h-0 space-y-4 overflow-y-auto px-2.5 py-3 overscroll-contain [scrollbar-width:thin] [&::-webkit-scrollbar]:w-1 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:rounded-full',
                    isLight
                        ? '[&::-webkit-scrollbar-thumb]:bg-zinc-300 hover:[&::-webkit-scrollbar-thumb]:bg-zinc-400'
                        : '[&::-webkit-scrollbar-thumb]:bg-zinc-800 hover:[&::-webkit-scrollbar-thumb]:bg-zinc-700'
                )}
            >
                {status === 'loading' ? (
                    <div className="space-y-4 px-2 py-3" aria-label="Cargando navegación...">
                        <div className="space-y-2">
                            <div className={cn('h-2 w-14 rounded mb-2', isLight ? 'bg-zinc-200' : 'bg-zinc-800')} />
                            <div className={cn('h-7 w-full rounded-md', isLight ? 'bg-zinc-100' : 'bg-zinc-900/70')} />
                            <div className={cn('h-7 w-full rounded-md', isLight ? 'bg-zinc-100' : 'bg-zinc-900/70')} />
                            <div className={cn('h-7 w-full rounded-md', isLight ? 'bg-zinc-100' : 'bg-zinc-900/70')} />
                        </div>
                        <div className="space-y-2 pt-2">
                            <div className={cn('h-2 w-18 rounded mb-2', isLight ? 'bg-zinc-200' : 'bg-zinc-800')} />
                            <div className={cn('h-7 w-full rounded-md', isLight ? 'bg-zinc-100' : 'bg-zinc-900/70')} />
                            <div className={cn('h-7 w-full rounded-md', isLight ? 'bg-zinc-100' : 'bg-zinc-900/70')} />
                        </div>
                    </div>
                ) : filteredSections.length === 0 ? (
                    <div className="py-10 px-3 text-center flex flex-col items-center justify-center gap-1.5">
                        <p className={cn('text-xs font-medium', isLight ? 'text-zinc-700' : 'text-zinc-300')}>
                            {searchQuery ? 'Sin resultados' : 'Sin módulos asignados'}
                        </p>
                        <p className={cn('text-[11px]', isLight ? 'text-zinc-500' : 'text-zinc-400')}>
                            {searchQuery
                                ? `No hay módulos que coincidan con "${searchQuery}"`
                                : 'No tienes módulos disponibles para tu rol actual'}
                        </p>
                    </div>
                ) : (
                    filteredSections.map((section) => (
                        <div key={section.id} className="space-y-1">
                            {/* Section Category Header */}
                            <div className="px-2 py-1">
                                <h3
                                    className={cn(
                                        'text-[11px] font-medium uppercase tracking-wider select-none',
                                        isLight ? 'text-zinc-500' : 'text-zinc-400'
                                    )}
                                >
                                    {section.title}
                                </h3>
                            </div>

                            {/* Section Items */}
                            <div className="space-y-0.5">
                                {section.items.map((item) => {
                                    const isItemActive = isPathActive(pathname, item.href);
                                    const hasActiveSub = hasActiveChild(pathname, item);
                                    const isExpandedByDefault = hasActiveSub || Boolean(searchQuery);

                                    // Simple Link Item (No Children)
                                    if (!item.children) {
                                        return (
                                            <Link
                                                key={item.name}
                                                href={item.href || '#'}
                                                className={cn(
                                                    'group flex items-center gap-x-2.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors select-none',
                                                    isLight
                                                        ? isItemActive
                                                            ? 'bg-zinc-100 text-zinc-950 font-semibold'
                                                            : 'text-zinc-600 hover:bg-zinc-100/80 hover:text-zinc-900'
                                                        : isItemActive
                                                            ? 'bg-zinc-800 text-white font-medium'
                                                            : 'text-zinc-400 hover:bg-zinc-900 hover:text-zinc-200'
                                                )}
                                            >
                                                <item.icon
                                                    className={cn(
                                                        'size-4 shrink-0 transition-colors',
                                                        isLight
                                                            ? isItemActive
                                                                ? 'text-zinc-900'
                                                                : 'text-zinc-400 group-hover:text-zinc-700'
                                                            : isItemActive
                                                                ? 'text-zinc-100'
                                                                : 'text-zinc-400 group-hover:text-zinc-200'
                                                    )}
                                                    aria-hidden="true"
                                                />
                                                <span className="truncate">{item.name}</span>
                                                {item.badge && (
                                                    <span
                                                        className={cn(
                                                            'ml-auto rounded px-1.5 py-0.5 text-[10px] font-medium',
                                                            isLight
                                                                ? 'bg-zinc-200/80 text-zinc-600'
                                                                : 'bg-zinc-800 text-zinc-400'
                                                        )}
                                                    >
                                                        {item.badge}
                                                    </span>
                                                )}
                                            </Link>
                                        );
                                    }

                                    // Nested Accordion Item (With Children)
                                    return (
                                        <Disclosure
                                            key={item.name}
                                            as="div"
                                            defaultOpen={isExpandedByDefault}
                                            className="space-y-0.5"
                                        >
                                            {({ open }) => (
                                                <>
                                                    <DisclosureButton
                                                        className={cn(
                                                            'group flex w-full items-center gap-x-2.5 rounded-md px-2.5 py-1.5 text-left text-xs font-medium transition-colors select-none cursor-pointer',
                                                            isLight
                                                                ? hasActiveSub
                                                                    ? 'text-zinc-950 font-semibold'
                                                                    : open
                                                                        ? 'text-zinc-900 bg-zinc-100/70'
                                                                        : 'text-zinc-600 hover:bg-zinc-100/80 hover:text-zinc-900'
                                                                : hasActiveSub
                                                                    ? 'text-zinc-100 font-medium'
                                                                    : open
                                                                        ? 'text-zinc-200 bg-zinc-900/50'
                                                                        : 'text-zinc-400 hover:bg-zinc-900 hover:text-zinc-200'
                                                        )}
                                                    >
                                                        <item.icon
                                                            className={cn(
                                                                'size-4 shrink-0 transition-colors',
                                                                isLight
                                                                    ? hasActiveSub
                                                                        ? 'text-zinc-900'
                                                                        : 'text-zinc-400 group-hover:text-zinc-700'
                                                                    : hasActiveSub
                                                                        ? 'text-zinc-100'
                                                                        : 'text-zinc-400 group-hover:text-zinc-200'
                                                            )}
                                                            aria-hidden="true"
                                                        />
                                                        <span className="flex-1 truncate">{item.name}</span>
                                                        <ChevronRightIcon
                                                            className={cn(
                                                                'size-3.5 text-zinc-400 transition-transform duration-150',
                                                                open && (isLight ? 'rotate-90 text-zinc-600' : 'rotate-90 text-zinc-300')
                                                            )}
                                                            aria-hidden="true"
                                                        />
                                                    </DisclosureButton>

                                                    <DisclosurePanel
                                                        as="div"
                                                        className={cn(
                                                            'mt-0.5 ml-4.5 pl-2.5 space-y-0.5 border-l',
                                                            isLight ? 'border-zinc-200' : 'border-zinc-800'
                                                        )}
                                                    >
                                                        {item.children?.map((subItem) => {
                                                            const isSubActive = isPathActive(
                                                                pathname,
                                                                subItem.href
                                                            );
                                                            return (
                                                                <Link
                                                                    key={subItem.name}
                                                                    href={subItem.href}
                                                                    className={cn(
                                                                        'group flex items-center justify-between rounded-md px-2 py-1 text-xs transition-colors select-none',
                                                                        isLight
                                                                            ? isSubActive
                                                                                ? 'bg-zinc-100 text-zinc-950 font-semibold'
                                                                                : 'text-zinc-600 hover:bg-zinc-100/70 hover:text-zinc-900'
                                                                            : isSubActive
                                                                                ? 'bg-zinc-800 text-white font-medium'
                                                                                : 'text-zinc-400 hover:bg-zinc-900/70 hover:text-zinc-200'
                                                                    )}
                                                                >
                                                                    <span className="truncate">
                                                                        {subItem.name}
                                                                    </span>
                                                                    {subItem.badge && (
                                                                        <span
                                                                            className={cn(
                                                                                'rounded px-1 py-0.5 text-[9px]',
                                                                                isLight
                                                                                    ? 'bg-zinc-200/80 text-zinc-600'
                                                                                    : 'bg-zinc-800 text-zinc-400'
                                                                            )}
                                                                        >
                                                                            {subItem.badge}
                                                                        </span>
                                                                    )}
                                                                </Link>
                                                            );
                                                        })}
                                                    </DisclosurePanel>
                                                </>
                                            )}
                                        </Disclosure>
                                    );
                                })}
                            </div>
                        </div>
                    ))
                )}
            </nav>
        </div>
    );
};

export default SidebarAuxiliar;