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
                    { name: 'Reporte proveedor', href: '/dashboard/inventario/proveedores' },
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
                    { name: 'Nota de débito', href: '/dashboard/facturacion/nota-debito' },
                    { name: 'Nota de crédito', href: '/dashboard/facturacion/nota-credito' },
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
                    { name: 'Categorías', href: '/dashboard/habitacion/categorias' },
                    { name: 'Tarifas', href: '/dashboard/habitacion/tarifas' },
                    { name: 'Nivel habitación', href: '/dashboard/habitacion/nivel-habitacion' },
                    { name: 'Tipo venta', href: '/dashboard/habitacion/tipo-venta' },
                    { name: 'Bancos', href: '/dashboard/habitacion/bancos' },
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

const SidebarAuxiliar = () => {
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
        <div className="flex h-full w-full flex-col overflow-hidden bg-transparent">
            {/* Quick Filter Search Bar */}
            <div className="px-3 pb-3">
                <div className="relative flex items-center">
                    <MagnifyingGlassIcon className="pointer-events-none absolute left-3 size-4 text-zinc-400" />
                    <input
                        ref={searchInputRef}
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Buscar módulo..."
                        className="w-full rounded-lg border border-white/10 bg-zinc-900/60 py-1.5 pr-8 pl-9 text-xs text-zinc-200 placeholder-zinc-500 backdrop-blur-sm transition-all focus:border-amber-400/50 focus:bg-zinc-900/90 focus:text-white focus:outline-none focus:ring-2 focus:ring-amber-400/20"
                    />
                    {searchQuery ? (
                        <button
                            type="button"
                            onClick={() => setSearchQuery('')}
                            className="absolute right-2.5 rounded-full p-0.5 text-zinc-400 transition-colors hover:bg-white/10 hover:text-white"
                            aria-label="Limpiar búsqueda"
                        >
                            <XMarkIcon className="size-3.5" />
                        </button>
                    ) : (
                        <span className="pointer-events-none absolute right-2.5 flex items-center rounded border border-white/10 bg-white/5 px-1.5 py-0.5 text-[9px] font-medium text-zinc-500">
                            ⌘K
                        </span>
                    )}
                </div>
            </div>

            {/* Navigation Menu List */}
            <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-1 scrollbar-thin scrollbar-track-transparent scrollbar-thumb-zinc-700/60 hover:scrollbar-thumb-zinc-600">
                {status === 'loading' ? (
                    <div className="space-y-4 px-2 py-2 animate-pulse" aria-label="Cargando navegación...">
                        <div className="space-y-2">
                            <div className="h-2.5 w-16 rounded bg-zinc-700/50 mb-2" />
                            <div className="h-8 w-full rounded-lg bg-zinc-800/60" />
                            <div className="h-8 w-full rounded-lg bg-zinc-800/60" />
                            <div className="h-8 w-full rounded-lg bg-zinc-800/60" />
                        </div>
                        <div className="space-y-2 pt-2">
                            <div className="h-2.5 w-20 rounded bg-zinc-700/50 mb-2" />
                            <div className="h-8 w-full rounded-lg bg-zinc-800/60" />
                            <div className="h-8 w-full rounded-lg bg-zinc-800/60" />
                        </div>
                    </div>
                ) : filteredSections.length === 0 ? (
                    <div className="py-8 text-center px-3">
                        <p className="text-xs text-zinc-500">
                            {searchQuery
                                ? 'No se encontraron módulos coincidentes'
                                : 'No tienes módulos asignados para tu rol'}
                        </p>
                    </div>
                ) : (
                    filteredSections.map((section) => (
                        <div key={section.id} className="space-y-1">
                            {/* Section Category Header */}
                            <div className="px-2.5 py-1">
                                <h3 className="text-[10px] font-bold uppercase tracking-[0.14em] text-zinc-400/80 select-none">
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
                                                className={`group relative flex items-center gap-x-2.5 rounded-lg px-2.5 py-2 text-xs font-medium transition-all duration-150 select-none active:scale-[0.99] ${isItemActive
                                                    ? 'border border-amber-500/20 bg-amber-500/10 text-amber-300 font-semibold shadow-xs'
                                                    : 'text-zinc-300 hover:bg-white/6 hover:text-white'
                                                    }`}
                                            >
                                                {/* Left Accent Glow Pill for Active Route */}
                                                {isItemActive && (
                                                    <span className="absolute left-0 top-1/2 h-4 w-1 -translate-y-1/2 rounded-r-full bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.6)]" />
                                                )}
                                                <item.icon
                                                    className={`size-4.5 shrink-0 transition-colors ${isItemActive
                                                        ? 'text-amber-400'
                                                        : 'text-zinc-400 group-hover:text-zinc-200'
                                                        }`}
                                                    aria-hidden="true"
                                                />
                                                <span className="truncate">{item.name}</span>
                                                {item.badge && (
                                                    <span className="ml-auto rounded-md border border-white/10 bg-white/5 px-1.5 py-0.5 text-[10px] font-semibold text-zinc-400">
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
                                                        className={`group relative flex w-full items-center gap-x-2.5 rounded-lg px-2.5 py-2 text-left text-xs font-medium transition-all duration-150 select-none active:scale-[0.99] ${hasActiveSub
                                                            ? 'border border-amber-500/15 bg-white/4 text-amber-200'
                                                            : open
                                                                ? 'bg-white/3 text-zinc-200'
                                                                : 'text-zinc-300 hover:bg-white/5 hover:text-white'
                                                            }`}
                                                    >
                                                        {hasActiveSub && (
                                                            <span className="absolute left-0 top-1/2 h-4 w-1 -translate-y-1/2 rounded-r-full bg-amber-400/80" />
                                                        )}
                                                        <item.icon
                                                            className={`size-4.5 shrink-0 transition-colors ${hasActiveSub
                                                                ? 'text-amber-400'
                                                                : 'text-zinc-400 group-hover:text-zinc-200'
                                                                }`}
                                                            aria-hidden="true"
                                                        />
                                                        <span className="flex-1 truncate">{item.name}</span>
                                                        <span className="flex items-center gap-1.5">
                                                            {item.children && (
                                                                <span className="text-[10px] text-zinc-400/80">
                                                                    {item.children.length}
                                                                </span>
                                                            )}
                                                            <ChevronRightIcon
                                                                className={`size-4 text-zinc-400 transition-transform duration-200 ease-out group-hover:text-zinc-200 ${open ? 'rotate-90 text-zinc-300' : ''
                                                                    }`}
                                                                aria-hidden="true"
                                                            />
                                                        </span>
                                                    </DisclosureButton>

                                                    <DisclosurePanel
                                                        as="div"
                                                        className="relative mt-0.5 ml-4.5 space-y-0.5 border-l border-zinc-700/50 pl-2.5 py-0.5"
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
                                                                    className={`group flex items-center justify-between rounded-md px-2.5 py-1.5 text-[12.5px] transition-all duration-150 select-none ${isSubActive
                                                                        ? 'border border-amber-500/20 bg-amber-500/10 font-semibold text-amber-300 shadow-xs'
                                                                        : 'text-zinc-400 hover:bg-white/4 hover:text-zinc-100'
                                                                        }`}
                                                                >
                                                                    <div className="flex items-center gap-2 truncate">
                                                                        <span
                                                                            className={`size-1.5 rounded-full transition-all ${isSubActive
                                                                                ? 'scale-110 bg-amber-400 shadow-[0_0_6px_rgba(251,191,36,0.8)]'
                                                                                : 'bg-zinc-600 group-hover:bg-zinc-400'
                                                                                }`}
                                                                        />
                                                                        <span className="truncate">
                                                                            {subItem.name}
                                                                        </span>
                                                                    </div>
                                                                    {subItem.badge && (
                                                                        <span className="rounded bg-white/10 px-1 py-0.2 text-[9px] text-zinc-400">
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