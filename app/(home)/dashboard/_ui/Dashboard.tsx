'use client';

import { cn } from '@heroui/react';
import React, { useState } from 'react';
import Image from 'next/image';
import { signOut, useSession } from 'next-auth/react';
import SidebarAuxiliar from './SidebarAuxiliar';
import {
    Bars3Icon,
    ArrowRightCircleIcon,
} from '@heroicons/react/24/outline';

const Dashboard = ({
    children,
    theme = 'dark',
}: {
    children: React.ReactNode;
    theme?: 'dark' | 'light';
}) => {
    const [isHidden, setIsHidden] = useState(false);
    const { data } = useSession();
    const user = data?.user;
    const isLight = theme === 'light';

    return (
        <div
            className={cn(
                'flex h-screen min-h-screen w-full overflow-hidden',
                isLight ? 'bg-white text-zinc-900' : 'dark bg-zinc-950 text-zinc-100'
            )}
        >
            {/* Sidebar Shell */}
            <aside
                className={cn(
                    'relative flex h-full w-64 max-w-[256px] shrink-0 flex-col border-r transition-[transform,margin] duration-200 ease-in-out z-30 select-none',
                    isLight ? 'border-zinc-200 bg-white' : 'border-zinc-800 bg-zinc-950',
                    {
                        '-ml-64': isHidden,
                    }
                )}
            >
                {/* 1. Brand Header */}
                <div
                    className={cn(
                        'flex h-14 items-center justify-between px-4 border-b shrink-0',
                        isLight ? 'border-zinc-200' : 'border-zinc-800'
                    )}
                >
                    <div className="flex items-center gap-2.5 min-w-0">
                        <div
                            className={cn(
                                'size-8 rounded-lg border flex items-center justify-center shrink-0',
                                isLight ? 'bg-zinc-50 border-zinc-200' : 'bg-zinc-900 border-zinc-800'
                            )}
                        >
                            <Image
                                className="size-4.5 object-contain"
                                src="/img/logo.svg"
                                alt="Logo Sol del Oriente"
                                width={18}
                                height={18}
                            />
                        </div>
                        <div className="flex flex-col min-w-0">
                            <span
                                className={cn(
                                    'text-xs font-semibold tracking-tight truncate',
                                    isLight ? 'text-zinc-900' : 'text-zinc-100'
                                )}
                            >
                                Sol del Oriente
                            </span>
                            <span className="text-[11px] text-zinc-500 truncate">
                                Gestión Hotelera
                            </span>
                        </div>
                    </div>
                </div>

                {/* 2. Navigation Container */}
                <div className="flex-1 min-h-0 flex flex-col">
                    <SidebarAuxiliar theme={theme} />
                </div>

                {/* 3. Pinned User & Session Footer */}
                <div
                    className={cn(
                        'mt-auto border-t p-3 shrink-0',
                        isLight ? 'border-zinc-200' : 'border-zinc-800'
                    )}
                >
                    <div
                        className={cn(
                            'flex items-center justify-between gap-2.5 rounded-lg p-2 border',
                            isLight
                                ? 'bg-zinc-50 border-zinc-200'
                                : 'bg-zinc-900/40 border-zinc-800/80'
                        )}
                    >
                        <div className="flex items-center gap-2.5 min-w-0">
                            {user?.image ? (
                                <img
                                    src={user.image}
                                    alt={user?.name || 'Usuario'}
                                    className={cn(
                                        'size-8 rounded-md object-cover border',
                                        isLight ? 'border-zinc-200' : 'border-zinc-800'
                                    )}
                                />
                            ) : (
                                <div
                                    className={cn(
                                        'size-8 rounded-md border flex items-center justify-center text-xs font-semibold shrink-0',
                                        isLight
                                            ? 'bg-zinc-200/80 border-zinc-300 text-zinc-800'
                                            : 'bg-zinc-800 border-zinc-700/60 text-zinc-200'
                                    )}
                                >
                                    {user?.name ? user.name.slice(0, 2).toUpperCase() : 'SO'}
                                </div>
                            )}
                            <div className="flex flex-col min-w-0">
                                <p
                                    className={cn(
                                        'text-xs font-medium truncate',
                                        isLight ? 'text-zinc-900' : 'text-zinc-200'
                                    )}
                                >
                                    {user?.name || 'Personal'}
                                </p>
                                <p className="text-[11px] text-zinc-500 capitalize truncate">
                                    {user?.role || 'Recepcionista'}
                                </p>
                            </div>
                        </div>

                        <button
                            type="button"
                            onClick={() => signOut()}
                            title="Cerrar sesión"
                            aria-label="Cerrar sesión"
                            className={cn(
                                'size-7 rounded-md transition-colors flex items-center justify-center shrink-0 cursor-pointer',
                                isLight
                                    ? 'text-zinc-500 hover:text-rose-600 hover:bg-zinc-200/70'
                                    : 'text-zinc-400 hover:text-rose-400 hover:bg-zinc-800'
                            )}
                        >
                            <ArrowRightCircleIcon className="size-4" />
                        </button>
                    </div>
                </div>
            </aside>

            {/* Main Content Area */}
            <div
                className={cn(
                    'flex-1 flex flex-col min-w-0 h-full overflow-hidden',
                    isLight ? 'bg-white' : 'bg-zinc-900'
                )}
            >
                <header
                    className={cn(
                        'h-14 px-4 sm:px-6 border-b flex items-center justify-between shrink-0',
                        isLight ? 'border-zinc-200 bg-white' : 'border-zinc-800 bg-zinc-950'
                    )}
                >
                    <div className="flex items-center gap-3">
                        <button
                            type="button"
                            onClick={() => setIsHidden(!isHidden)}
                            className={cn(
                                'size-8 rounded-lg border flex items-center justify-center transition-colors cursor-pointer',
                                isLight
                                    ? 'border-zinc-200 bg-white hover:bg-zinc-100 text-zinc-600 hover:text-zinc-900'
                                    : 'border-zinc-800 bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-white'
                            )}
                            title={isHidden ? 'Mostrar menú lateral' : 'Ocultar menú lateral'}
                            aria-label={isHidden ? 'Mostrar menú lateral' : 'Ocultar menú lateral'}
                        >
                            <Bars3Icon className="size-4" />
                        </button>
                        <span
                            className={cn(
                                'text-xs font-medium',
                                isLight ? 'text-zinc-500' : 'text-zinc-400'
                            )}
                        >
                            Panel de Recepción y Control
                        </span>
                    </div>
                </header>

                <main className="flex-1 min-w-0 overflow-y-auto p-4 sm:p-6 overscroll-contain">
                    {children}
                </main>
            </div>
        </div>
    );
};

export default Dashboard;
