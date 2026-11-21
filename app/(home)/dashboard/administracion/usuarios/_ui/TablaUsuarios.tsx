'use client';

import React, { useMemo, useState, useEffect } from 'react';
import Link from 'next/link';
import { Menu, MenuButton, MenuItem, MenuItems } from '@headlessui/react';
import { cn } from '@heroui/react';
import { Usuario } from '@/interfaces';
import ModalDesactivarUsuario from './ModalDesactivarUsuario';
import ModalActivarUsuario from './ModalActivarUsuario';
import {
    MagnifyingGlassIcon,
    EllipsisVerticalIcon,
    PencilSquareIcon,
    UserMinusIcon,
    UserPlusIcon,
    XMarkIcon,
    ChevronDownIcon,
    ChevronLeftIcon,
    ChevronRightIcon,
    ChevronUpIcon,
    CheckCircleIcon,
    UserGroupIcon,
} from '@heroicons/react/24/outline';

type StatusFilter = 'all' | 'active' | 'inactive';
type SortColumn = 'name' | 'role' | 'email' | 'status';
type SortDirection = 'asc' | 'desc';

const ROLE_LABELS: Record<string, string> = {
    superadmin: 'Superadmin',
    admin: 'Administrador',
    encargado: 'Encargado',
    recepcionista: 'Recepcionista',
    saler: 'Ventas',
};

const AVATAR_TINTS = [
    'bg-sky-50 text-sky-900 border-sky-200',
    'bg-emerald-50 text-emerald-900 border-emerald-200',
    'bg-amber-50 text-amber-900 border-amber-200',
    'bg-rose-50 text-rose-900 border-rose-200',
    'bg-teal-50 text-teal-900 border-teal-200',
    'bg-zinc-100 text-zinc-800 border-zinc-200',
];

function getInitials(name?: string | null, lastname?: string | null, username?: string | null): string {
    const first = (name || '').trim().charAt(0);
    const second = (lastname || '').trim().charAt(0);
    if (first || second) return `${first}${second}`.toUpperCase();
    return (username || 'U').trim().slice(0, 2).toUpperCase();
}

function getAvatarTint(seed: string): string {
    let hash = 0;
    for (let i = 0; i < seed.length; i++) {
        hash = (hash * 31 + seed.charCodeAt(i)) | 0;
    }
    return AVATAR_TINTS[Math.abs(hash) % AVATAR_TINTS.length];
}

function getRoleLabel(role: Usuario['role']): string {
    if (!role) return 'Sin rol';
    return ROLE_LABELS[role] ?? role;
}

const TablaUsuarios = ({ users }: { users: Usuario[] }) => {
    const [openDeactivate, setOpenDeactivate] = useState(false);
    const [openActivate, setOpenActivate] = useState(false);
    const [currentUserId, setCurrentUserId] = useState('');
    const [currentUserName, setCurrentUserName] = useState('');

    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
    const [roleFilter, setRoleFilter] = useState<string>('all');
    const [sortColumn, setSortColumn] = useState<SortColumn>('name');
    const [sortDirection, setSortDirection] = useState<SortDirection>('asc');
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [page, setPage] = useState(1);

    // Metrics
    const totalCount = users.length;
    const activeCount = useMemo(() => users.filter((u) => Boolean(u.is_active)).length, [users]);
    const inactiveCount = totalCount - activeCount;
    const activeRate = totalCount > 0 ? Math.round((activeCount / totalCount) * 100) : 0;

    // Available roles present in data
    const availableRoles = useMemo(() => {
        const set = new Set<string>();
        users.forEach((u) => {
            if (u.role) set.add(u.role);
        });
        return Array.from(set).sort((a, b) => getRoleLabel(a as Usuario['role']).localeCompare(getRoleLabel(b as Usuario['role']), 'es'));
    }, [users]);

    const hasActiveFilters =
        searchQuery.trim().length > 0 || statusFilter !== 'all' || roleFilter !== 'all';

    const resetFilters = () => {
        setSearchQuery('');
        setStatusFilter('all');
        setRoleFilter('all');
        setPage(1);
    };

    const handleSort = (column: SortColumn) => {
        if (sortColumn === column) {
            setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
        } else {
            setSortColumn(column);
            setSortDirection('asc');
        }
    };

    const filteredAndSortedUsers = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();

        const filtered = users.filter((u) => {
            if (statusFilter === 'active' && !u.is_active) return false;
            if (statusFilter === 'inactive' && u.is_active) return false;
            if (roleFilter !== 'all' && u.role !== roleFilter) return false;

            if (!q) return true;
            const fullName = `${u.name || ''} ${u.lastname || ''}`.toLowerCase();
            const username = (u.username || '').toLowerCase();
            const email = (u.email || '').toLowerCase();
            const roleLabel = getRoleLabel(u.role).toLowerCase();

            return (
                fullName.includes(q) ||
                username.includes(q) ||
                email.includes(q) ||
                roleLabel.includes(q)
            );
        });

        filtered.sort((a, b) => {
            let cmp = 0;
            if (sortColumn === 'name') {
                const nameA = `${a.name || ''} ${a.lastname || ''}`.trim();
                const nameB = `${b.name || ''} ${b.lastname || ''}`.trim();
                cmp = nameA.localeCompare(nameB, 'es', { sensitivity: 'base' });
            } else if (sortColumn === 'role') {
                cmp = getRoleLabel(a.role).localeCompare(getRoleLabel(b.role), 'es', { sensitivity: 'base' });
            } else if (sortColumn === 'email') {
                cmp = (a.email || '').localeCompare(b.email || '', 'es', { sensitivity: 'base' });
            } else if (sortColumn === 'status') {
                cmp = Number(Boolean(b.is_active)) - Number(Boolean(a.is_active));
            }
            return sortDirection === 'asc' ? cmp : -cmp;
        });

        return filtered;
    }, [users, searchQuery, statusFilter, roleFilter, sortColumn, sortDirection]);

    const totalPages = Math.ceil(filteredAndSortedUsers.length / rowsPerPage) || 1;

    useEffect(() => {
        if (page > totalPages) {
            setPage(1);
        }
    }, [page, totalPages]);

    const paginatedUsers = useMemo(() => {
        const start = (page - 1) * rowsPerPage;
        return filteredAndSortedUsers.slice(start, start + rowsPerPage);
    }, [filteredAndSortedUsers, page, rowsPerPage]);

    const openStatusModal = (user: Usuario, activate: boolean) => {
        const fullName = `${user.name || ''} ${user.lastname || ''}`.trim() || user.username;
        setCurrentUserId(user.id);
        setCurrentUserName(fullName);
        if (activate) {
            setOpenActivate(true);
        } else {
            setOpenDeactivate(true);
        }
    };

    const renderSortIndicator = (col: SortColumn) => {
        if (sortColumn !== col) return null;
        return sortDirection === 'asc' ? (
            <ChevronUpIcon className="size-3.5 text-zinc-900 shrink-0" aria-hidden="true" />
        ) : (
            <ChevronDownIcon className="size-3.5 text-zinc-900 shrink-0" aria-hidden="true" />
        );
    };

    return (
        <div className="light-form space-y-5">
            <ModalActivarUsuario
                open={openActivate}
                setOpen={setOpenActivate}
                id={currentUserId}
                setcurrentUserId={setCurrentUserId}
                userName={currentUserName}
            />
            <ModalDesactivarUsuario
                open={openDeactivate}
                setOpen={setOpenDeactivate}
                id={currentUserId}
                setcurrentUserId={setCurrentUserId}
                userName={currentUserName}
            />

            {/* 1. Divided Summary Strip (Interactive Status Filter Tabs) */}
            <div className="grid grid-cols-3 gap-px bg-zinc-200 border border-zinc-200 rounded-lg overflow-hidden">
                <button
                    type="button"
                    aria-pressed={statusFilter === 'all'}
                    onClick={() => {
                        setStatusFilter('all');
                        setPage(1);
                    }}
                    className={cn(
                        'p-4 sm:p-5 text-left border-b-2 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-zinc-900',
                        statusFilter === 'all'
                            ? 'bg-white border-b-zinc-950'
                            : 'bg-zinc-50/70 hover:bg-white border-b-transparent'
                    )}
                >
                    <span
                        className={cn(
                            'text-xs font-medium block',
                            statusFilter === 'all' ? 'text-zinc-950' : 'text-zinc-600'
                        )}
                    >
                        Total usuarios
                    </span>
                    <span className="mt-1.5 text-2xl sm:text-3xl font-semibold text-zinc-950 tracking-tight tabular-nums block">
                        {totalCount}
                    </span>
                    <span className="mt-1 text-xs text-zinc-600 tabular-nums block">
                        {availableRoles.length} {availableRoles.length === 1 ? 'rol asignado' : 'roles asignados'}
                    </span>
                </button>

                <button
                    type="button"
                    aria-pressed={statusFilter === 'active'}
                    onClick={() => {
                        setStatusFilter(statusFilter === 'active' ? 'all' : 'active');
                        setPage(1);
                    }}
                    className={cn(
                        'p-4 sm:p-5 text-left border-b-2 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-zinc-900',
                        statusFilter === 'active'
                            ? 'bg-white border-b-zinc-950'
                            : 'bg-zinc-50/70 hover:bg-white border-b-transparent'
                    )}
                >
                    <span
                        className={cn(
                            'text-xs font-medium block',
                            statusFilter === 'active' ? 'text-zinc-950' : 'text-zinc-600'
                        )}
                    >
                        Cuentas activas
                    </span>
                    <span className="mt-1.5 text-xl sm:text-2xl font-semibold text-zinc-950 tracking-tight tabular-nums block">
                        {activeCount}
                    </span>
                    <span className="mt-1 text-xs text-zinc-600 tabular-nums block">
                        {activeRate}% con acceso habilitado
                    </span>
                </button>

                <button
                    type="button"
                    aria-pressed={statusFilter === 'inactive'}
                    onClick={() => {
                        setStatusFilter(statusFilter === 'inactive' ? 'all' : 'inactive');
                        setPage(1);
                    }}
                    className={cn(
                        'p-4 sm:p-5 text-left border-b-2 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-zinc-900',
                        statusFilter === 'inactive'
                            ? 'bg-white border-b-zinc-950'
                            : 'bg-zinc-50/70 hover:bg-white border-b-transparent'
                    )}
                >
                    <span
                        className={cn(
                            'text-xs font-medium block',
                            statusFilter === 'inactive' ? 'text-zinc-950' : 'text-zinc-600'
                        )}
                    >
                        Cuentas inactivas
                    </span>
                    <span className="mt-1.5 text-xl sm:text-2xl font-semibold text-zinc-950 tracking-tight tabular-nums block">
                        {inactiveCount}
                    </span>
                    <span className="mt-1 text-xs text-zinc-600 block">
                        {inactiveCount === 0 ? 'Sin accesos suspendidos' : 'Acceso deshabilitado'}
                    </span>
                </button>
            </div>

            {/* 2. Search & Role Filter Toolbar */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                <div className="relative flex-1 max-w-md">
                    <MagnifyingGlassIcon
                        className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 size-4 text-zinc-500"
                        aria-hidden="true"
                    />
                    <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => {
                            setSearchQuery(e.target.value);
                            setPage(1);
                        }}
                        aria-label="Buscar usuarios por nombre, usuario, correo o rol"
                        placeholder="Buscar nombre, usuario, correo o rol..."
                        className="w-full h-9 pl-9 pr-8 bg-white border border-zinc-300 hover:border-zinc-400 focus:border-zinc-900 focus:ring-1 focus:ring-zinc-900 rounded-md text-sm text-zinc-950 placeholder:text-zinc-500 focus:outline-none transition-colors"
                    />
                    {searchQuery && (
                        <button
                            type="button"
                            onClick={() => {
                                setSearchQuery('');
                                setPage(1);
                            }}
                            aria-label="Limpiar búsqueda"
                            className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 rounded text-zinc-500 hover:text-zinc-950 cursor-pointer"
                        >
                            <XMarkIcon className="size-4" aria-hidden="true" />
                        </button>
                    )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    {availableRoles.length > 0 && (
                        <Menu as="div" className="relative inline-block text-left">
                            <MenuButton
                                className={cn(
                                    'h-9 border bg-white hover:bg-zinc-50 font-medium text-xs rounded-md px-3 transition-colors inline-flex items-center gap-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 cursor-pointer',
                                    roleFilter !== 'all'
                                        ? 'border-zinc-900 text-zinc-950'
                                        : 'border-zinc-300 hover:border-zinc-400 text-zinc-800 hover:text-zinc-950'
                                )}
                                aria-label="Filtrar por rol"
                            >
                                <span>
                                    {roleFilter === 'all'
                                        ? 'Todos los roles'
                                        : getRoleLabel(roleFilter as Usuario['role'])}
                                </span>
                                <ChevronDownIcon className="size-3.5 text-zinc-500 shrink-0" aria-hidden="true" />
                            </MenuButton>

                            <MenuItems
                                transition
                                anchor={{ to: 'bottom end', gap: 4 }}
                                className="z-50 min-w-[180px] rounded-lg bg-white border border-zinc-200 p-1 shadow-lg transition duration-100 ease-out data-closed:scale-95 data-closed:opacity-0 focus:outline-none" // taste-skill-ignore
                            >
                                <MenuItem>
                                    {({ focus }) => (
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setRoleFilter('all');
                                                setPage(1);
                                            }}
                                            className={cn(
                                                'w-full text-left flex items-center justify-between px-2.5 py-2 rounded-md text-xs transition-colors cursor-pointer',
                                                focus ? 'bg-zinc-100 text-zinc-950' : 'text-zinc-700',
                                                roleFilter === 'all' && 'font-semibold text-zinc-950'
                                            )}
                                        >
                                            <span>Todos los roles</span>
                                            {roleFilter === 'all' && (
                                                <CheckCircleIcon className="size-4 text-zinc-950 shrink-0" aria-hidden="true" />
                                            )}
                                        </button>
                                    )}
                                </MenuItem>
                                {availableRoles.map((role) => (
                                    <MenuItem key={role}>
                                        {({ focus }) => (
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setRoleFilter(role);
                                                    setPage(1);
                                                }}
                                                className={cn(
                                                    'w-full text-left flex items-center justify-between px-2.5 py-2 rounded-md text-xs transition-colors cursor-pointer',
                                                    focus ? 'bg-zinc-100 text-zinc-950' : 'text-zinc-700',
                                                    roleFilter === role && 'font-semibold text-zinc-950'
                                                )}
                                            >
                                                <span>{getRoleLabel(role as Usuario['role'])}</span>
                                                {roleFilter === role && (
                                                    <CheckCircleIcon className="size-4 text-zinc-950 shrink-0" aria-hidden="true" />
                                                )}
                                            </button>
                                        )}
                                    </MenuItem>
                                ))}
                            </MenuItems>
                        </Menu>
                    )}

                    {hasActiveFilters && (
                        <button
                            type="button"
                            onClick={resetFilters}
                            className="h-9 px-3 rounded-md border border-zinc-300 bg-white hover:bg-zinc-50 hover:border-zinc-400 text-zinc-800 hover:text-zinc-950 text-xs font-medium transition-colors cursor-pointer"
                        >
                            Restablecer
                        </button>
                    )}

                    <span className="px-1 text-xs text-zinc-600 tabular-nums">
                        {filteredAndSortedUsers.length} de {totalCount}
                    </span>
                </div>
            </div>

            {/* 3. Users Table & Mobile List */}
            <section className="rounded-lg border border-zinc-200 bg-white overflow-hidden">
                {paginatedUsers.length === 0 ? (
                    <div className="py-14 px-6 text-center space-y-2">
                        <UserGroupIcon className="size-6 text-zinc-400 mx-auto" aria-hidden="true" />
                        <p className="text-sm font-semibold text-zinc-950">
                            {users.length === 0
                                ? 'No hay usuarios registrados'
                                : 'No se encontraron usuarios'}
                        </p>
                        <p className="text-xs text-zinc-600 max-w-sm mx-auto">
                            {users.length === 0
                                ? 'Registra el primer usuario para otorgar acceso al panel del hotel.'
                                : 'Ninguna cuenta coincide con la búsqueda o los filtros activos.'}
                        </p>
                        {hasActiveFilters && (
                            <button
                                type="button"
                                onClick={resetFilters}
                                className="mt-2 inline-flex h-8 items-center px-3 rounded-md border border-zinc-300 bg-white hover:bg-zinc-50 text-zinc-900 text-xs font-medium transition-colors cursor-pointer"
                            >
                                Restablecer filtros
                            </button>
                        )}
                    </div>
                ) : (
                    <>
                        {/* Mobile Compact List (< md) */}
                        <ul className="divide-y divide-zinc-200 md:hidden">
                            {paginatedUsers.map((user) => {
                                const fullName = `${user.name || ''} ${user.lastname || ''}`.trim() || user.username;
                                const isActive = Boolean(user.is_active);
                                const initials = getInitials(user.name, user.lastname, user.username);
                                const tint = getAvatarTint(user.id || user.username);

                                return (
                                    <li key={user.id} className="p-4 flex items-center justify-between gap-3">
                                        <div className="flex items-center gap-3 min-w-0">
                                            {user.image ? (
                                                <img
                                                    src={user.image}
                                                    alt={fullName}
                                                    className="size-10 rounded-full object-cover border border-zinc-200 shrink-0"
                                                />
                                            ) : (
                                                <span
                                                    aria-hidden="true"
                                                    className={cn(
                                                        'size-10 rounded-full border flex items-center justify-center text-xs font-semibold shrink-0 select-none',
                                                        tint
                                                    )}
                                                >
                                                    {initials}
                                                </span>
                                            )}

                                            <div className="min-w-0">
                                                <div className="flex items-center gap-2">
                                                    <span className="text-sm font-medium text-zinc-950 truncate">
                                                        {fullName}
                                                    </span>
                                                    <span
                                                        className={cn(
                                                            'inline-flex flex-none whitespace-nowrap items-center gap-1 px-2 py-0.5 rounded text-xs font-medium border',
                                                            isActive
                                                                ? 'bg-emerald-50 text-emerald-950 border-emerald-200'
                                                                : 'bg-rose-50 text-rose-950 border-rose-200'
                                                        )}
                                                    >
                                                        {isActive ? 'Activo' : 'Inactivo'}
                                                    </span>
                                                </div>
                                                <p className="text-xs text-zinc-600 truncate mt-0.5">
                                                    @{user.username} · {getRoleLabel(user.role)}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-1.5 shrink-0">
                                            <Link
                                                href={`/dashboard/administracion/usuarios/${user.id}`}
                                                className="inline-flex h-8 items-center px-2.5 rounded-md border border-zinc-300 bg-white hover:bg-zinc-50 text-xs font-medium text-zinc-900 transition-colors"
                                            >
                                                Editar
                                            </Link>
                                            <Menu as="div" className="relative">
                                                <MenuButton
                                                    aria-label={`Más opciones para ${fullName}`}
                                                    className="size-8 rounded-md border border-zinc-300 bg-white hover:bg-zinc-50 text-zinc-600 hover:text-zinc-950 inline-flex items-center justify-center cursor-pointer"
                                                >
                                                    <EllipsisVerticalIcon className="size-4" aria-hidden="true" />
                                                </MenuButton>
                                                <MenuItems
                                                    transition
                                                    anchor={{ to: 'bottom end', gap: 4 }}
                                                    className="z-50 min-w-[170px] rounded-lg bg-white border border-zinc-200 p-1 shadow-lg focus:outline-none" // taste-skill-ignore
                                                >
                                                    {isActive ? (
                                                        <MenuItem>
                                                            <button
                                                                type="button"
                                                                onClick={() => openStatusModal(user, false)}
                                                                className="w-full text-left flex items-center gap-2 px-2.5 py-2 rounded-md text-xs text-rose-700 data-focus:bg-rose-50 cursor-pointer"
                                                            >
                                                                <UserMinusIcon className="size-4" aria-hidden="true" />
                                                                Desactivar cuenta
                                                            </button>
                                                        </MenuItem>
                                                    ) : (
                                                        <MenuItem>
                                                            <button
                                                                type="button"
                                                                onClick={() => openStatusModal(user, true)}
                                                                className="w-full text-left flex items-center gap-2 px-2.5 py-2 rounded-md text-xs text-emerald-800 data-focus:bg-emerald-50 cursor-pointer"
                                                            >
                                                                <UserPlusIcon className="size-4" aria-hidden="true" />
                                                                Activar cuenta
                                                            </button>
                                                        </MenuItem>
                                                    )}
                                                </MenuItems>
                                            </Menu>
                                        </div>
                                    </li>
                                );
                            })}
                        </ul>

                        {/* Desktop Table (>= md) */}
                        <div className="hidden md:block overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="border-b border-zinc-200 text-xs font-medium text-zinc-600">
                                        <th className="py-3 px-4 font-medium">
                                            <button
                                                type="button"
                                                onClick={() => handleSort('name')}
                                                className="inline-flex items-center gap-1 hover:text-zinc-950 transition-colors cursor-pointer"
                                            >
                                                <span>Personal</span>
                                                {renderSortIndicator('name')}
                                            </button>
                                        </th>
                                        <th className="py-3 px-4 font-medium">
                                            <button
                                                type="button"
                                                onClick={() => handleSort('role')}
                                                className="inline-flex items-center gap-1 hover:text-zinc-950 transition-colors cursor-pointer"
                                            >
                                                <span>Rol</span>
                                                {renderSortIndicator('role')}
                                            </button>
                                        </th>
                                        <th className="py-3 px-4 font-medium">
                                            <button
                                                type="button"
                                                onClick={() => handleSort('email')}
                                                className="inline-flex items-center gap-1 hover:text-zinc-950 transition-colors cursor-pointer"
                                            >
                                                <span>Correo electrónico</span>
                                                {renderSortIndicator('email')}
                                            </button>
                                        </th>
                                        <th className="py-3 px-4 font-medium">
                                            <button
                                                type="button"
                                                onClick={() => handleSort('status')}
                                                className="inline-flex items-center gap-1 hover:text-zinc-950 transition-colors cursor-pointer"
                                            >
                                                <span>Estado</span>
                                                {renderSortIndicator('status')}
                                            </button>
                                        </th>
                                        <th className="py-3 px-4 font-medium text-right">Acciones</th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-zinc-100 text-sm">
                                    {paginatedUsers.map((user) => {
                                        const fullName = `${user.name || ''} ${user.lastname || ''}`.trim() || user.username;
                                        const isActive = Boolean(user.is_active);
                                        const initials = getInitials(user.name, user.lastname, user.username);
                                        const tint = getAvatarTint(user.id || user.username);

                                        return (
                                            <tr key={user.id} className="hover:bg-zinc-50/80 transition-colors">
                                                {/* Personal: Avatar + Full Name + @username */}
                                                <td className="py-3.5 px-4">
                                                    <div className="flex items-center gap-3 min-w-0">
                                                        {user.image ? (
                                                            <img
                                                                src={user.image}
                                                                alt={fullName}
                                                                className="size-9 rounded-full object-cover border border-zinc-200 shrink-0"
                                                            />
                                                        ) : (
                                                            <span
                                                                aria-hidden="true"
                                                                className={cn(
                                                                    'size-9 rounded-full border flex items-center justify-center text-xs font-semibold shrink-0 select-none',
                                                                    tint
                                                                )}
                                                            >
                                                                {initials}
                                                            </span>
                                                        )}
                                                        <div className="min-w-0">
                                                            <div className="font-medium text-zinc-950 truncate">
                                                                {fullName}
                                                            </div>
                                                            <div className="text-xs text-zinc-600 truncate">
                                                                @{user.username}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </td>

                                                {/* Role */}
                                                <td className="py-3.5 px-4">
                                                    <span className="inline-flex flex-none whitespace-nowrap items-center px-2 py-0.5 rounded text-xs font-medium bg-zinc-100 text-zinc-800 border border-zinc-200">
                                                        {getRoleLabel(user.role)}
                                                    </span>
                                                </td>

                                                {/* Email */}
                                                <td className="py-3.5 px-4 text-zinc-700">
                                                    <span className="truncate block max-w-[260px]">
                                                        {user.email || '-'}
                                                    </span>
                                                </td>

                                                {/* Status */}
                                                <td className="py-3.5 px-4">
                                                    <span
                                                        className={cn(
                                                            'inline-flex flex-none whitespace-nowrap items-center gap-1.5 px-2 py-0.5 rounded text-xs font-medium border',
                                                            isActive
                                                                ? 'bg-emerald-50 text-emerald-950 border-emerald-200'
                                                                : 'bg-rose-50 text-rose-950 border-rose-200'
                                                        )}
                                                    >
                                                        <span
                                                            className={cn(
                                                                'size-1.5 rounded-full shrink-0',
                                                                isActive ? 'bg-emerald-600' : 'bg-rose-600'
                                                            )}
                                                            aria-hidden="true"
                                                        />
                                                        <span>{isActive ? 'Activo' : 'Inactivo'}</span>
                                                    </span>
                                                </td>

                                                {/* Actions */}
                                                <td className="py-3.5 px-4 text-right">
                                                    <div className="flex items-center justify-end gap-1.5">
                                                        <Link
                                                            href={`/dashboard/administracion/usuarios/${user.id}`}
                                                            className="inline-flex h-8 items-center gap-1.5 px-2.5 rounded-md border border-zinc-300 bg-white hover:bg-zinc-50 hover:border-zinc-400 text-xs font-medium text-zinc-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 transition-colors"
                                                        >
                                                            <PencilSquareIcon className="size-3.5 text-zinc-500" aria-hidden="true" />
                                                            <span>Editar</span>
                                                        </Link>

                                                        <Menu as="div" className="relative">
                                                            <MenuButton
                                                                aria-label={`Más opciones para ${fullName}`}
                                                                className="size-8 rounded-md border border-zinc-300 bg-white hover:bg-zinc-50 hover:border-zinc-400 text-zinc-600 hover:text-zinc-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 inline-flex items-center justify-center transition-colors cursor-pointer"
                                                            >
                                                                <EllipsisVerticalIcon className="size-4" aria-hidden="true" />
                                                            </MenuButton>

                                                            <MenuItems
                                                                transition
                                                                anchor={{ to: 'bottom end', gap: 4 }}
                                                                className="z-50 min-w-[180px] rounded-lg bg-white border border-zinc-200 p-1 shadow-lg transition duration-100 ease-out data-closed:scale-95 data-closed:opacity-0 focus:outline-none" // taste-skill-ignore
                                                            >
                                                                <MenuItem>
                                                                    <Link
                                                                        href={`/dashboard/administracion/usuarios/${user.id}`}
                                                                        className="flex items-center gap-2 rounded-md px-2.5 py-2 text-xs text-zinc-700 data-focus:bg-zinc-100 data-focus:text-zinc-950 transition-colors"
                                                                    >
                                                                        <PencilSquareIcon className="size-3.5 text-zinc-500" aria-hidden="true" />
                                                                        Editar datos
                                                                    </Link>
                                                                </MenuItem>
                                                                {isActive ? (
                                                                    <MenuItem>
                                                                        <button
                                                                            type="button"
                                                                            onClick={() => openStatusModal(user, false)}
                                                                            className="w-full text-left flex items-center gap-2 rounded-md px-2.5 py-2 text-xs text-rose-700 data-focus:bg-rose-50 data-focus:text-rose-900 transition-colors cursor-pointer"
                                                                        >
                                                                            <UserMinusIcon className="size-3.5" aria-hidden="true" />
                                                                            Desactivar cuenta
                                                                        </button>
                                                                    </MenuItem>
                                                                ) : (
                                                                    <MenuItem>
                                                                        <button
                                                                            type="button"
                                                                            onClick={() => openStatusModal(user, true)}
                                                                            className="w-full text-left flex items-center gap-2 rounded-md px-2.5 py-2 text-xs text-emerald-800 data-focus:bg-emerald-50 data-focus:text-emerald-950 transition-colors cursor-pointer"
                                                                        >
                                                                            <UserPlusIcon className="size-3.5" aria-hidden="true" />
                                                                            Activar cuenta
                                                                        </button>
                                                                    </MenuItem>
                                                                )}
                                                            </MenuItems>
                                                        </Menu>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </>
                )}

                {/* 4. Clean Single Pagination Footer */}
                {filteredAndSortedUsers.length > 0 && (
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-4 py-3 bg-zinc-50/70 border-t border-zinc-200 text-xs text-zinc-600">
                        <div className="flex items-center gap-2">
                            <label htmlFor="usuarios-rows" className="text-zinc-600">
                                Filas
                            </label>
                            <select
                                id="usuarios-rows"
                                value={rowsPerPage}
                                onChange={(e) => {
                                    setRowsPerPage(Number(e.target.value));
                                    setPage(1);
                                }}
                                className="h-8 bg-white border border-zinc-300 rounded-md px-2 text-zinc-900 text-xs focus:outline-none focus:border-zinc-900 cursor-pointer tabular-nums"
                            >
                                <option value={5}>5</option>
                                <option value={10}>10</option>
                                <option value={15}>15</option>
                                <option value={25}>25</option>
                            </select>
                            <span className="tabular-nums ml-2">
                                {(page - 1) * rowsPerPage + 1}-
                                {Math.min(page * rowsPerPage, filteredAndSortedUsers.length)} de{' '}
                                {filteredAndSortedUsers.length}
                            </span>
                        </div>

                        {totalPages > 1 && (
                            <div className="flex items-center gap-1.5">
                                <button
                                    type="button"
                                    disabled={page === 1}
                                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                                    className="size-8 rounded-md border border-zinc-300 bg-white text-zinc-700 hover:bg-zinc-50 hover:text-zinc-950 disabled:opacity-40 disabled:cursor-not-allowed transition-colors inline-flex items-center justify-center cursor-pointer"
                                    aria-label="Página anterior"
                                >
                                    <ChevronLeftIcon className="size-4" aria-hidden="true" />
                                </button>

                                <span className="px-2 text-xs tabular-nums text-zinc-800 font-medium">
                                    {page} / {totalPages}
                                </span>

                                <button
                                    type="button"
                                    disabled={page === totalPages}
                                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                                    className="size-8 rounded-md border border-zinc-300 bg-white text-zinc-700 hover:bg-zinc-50 hover:text-zinc-950 disabled:opacity-40 disabled:cursor-not-allowed transition-colors inline-flex items-center justify-center cursor-pointer"
                                    aria-label="Página siguiente"
                                >
                                    <ChevronRightIcon className="size-4" aria-hidden="true" />
                                </button>
                            </div>
                        )}
                    </div>
                )}
            </section>
        </div>
    );
};

export default TablaUsuarios;
